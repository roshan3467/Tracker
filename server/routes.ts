import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Tasks Routes
  app.get(api.tasks.list.path, async (req, res) => {
    // Basic filter extraction
    const filters = {
      search: req.query.search as string,
      category: req.query.category as string,
      status: req.query.status as string,
      assignedToId: req.query.assignedToId as string,
    };
    const tasks = await storage.getTasks(filters);
    res.json(tasks);
  });

  app.get(api.tasks.get.path, async (req, res) => {
    const task = await storage.getTask(Number(req.params.id));
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  });

  app.post(api.tasks.create.path, async (req, res) => {
    try {
      // Auto-assign 'assignedBy' to current user if logged in
      const user = req.user as any;
      const body = { ...req.body };
      
      if (user && user.claims && user.claims.sub) {
        body.assignedById = user.claims.sub;
      }

      // Handle date coercion
      const schema = api.tasks.create.input.extend({
        dueDate: z.preprocess((val) => (typeof val === "string" ? new Date(val) : val), z.date().optional().nullable()),
      });

      const input = schema.parse(body);
      const task = await storage.createTask(input);
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.tasks.update.path, async (req, res) => {
    try {
      // Handle date coercion
      const schema = api.tasks.update.input.extend({
        dueDate: z.preprocess((val) => (typeof val === "string" ? new Date(val) : val), z.date().optional().nullable()),
      });

      const input = schema.parse(req.body);
      const task = await storage.updateTask(Number(req.params.id), input);
      if (!task) return res.status(404).json({ message: "Task not found" });
      res.json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.tasks.delete.path, async (req, res) => {
    await storage.deleteTask(Number(req.params.id));
    res.status(204).send();
  });

  app.post(api.tasks.import.path, async (req, res) => {
    try {
      // Handle date coercion for bulk import
      const itemSchema = api.tasks.create.input.extend({
        dueDate: z.preprocess((val) => (typeof val === "string" ? new Date(val) : val), z.date().optional().nullable()),
      });
      const schema = z.array(itemSchema);

      const input = schema.parse(req.body);
      
      // Auto-assign creator for bulk import too
      const user = req.user as any;
      const tasksWithCreator = input.map(t => {
        if (user && user.claims && user.claims.sub) {
          return { ...t, assignedById: user.claims.sub };
        }
        return t;
      });

      const tasks = await storage.createTasksBulk(tasksWithCreator);
      res.status(201).json(tasks);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Users List Route
  app.get(api.users.list.path, async (req, res) => {
    const users = await storage.getAllUsers();
    res.json(users);
  });

  app.delete(api.users.delete.path, async (req, res) => {
    await storage.deleteUser(req.params.id);
    res.status(204).send();
  });

  app.get(api.categories.list.path, async (req, res) => {
    const cats = await storage.getCategories();
    res.json(cats);
  });

  app.post(api.categories.create.path, async (req, res) => {
    const cat = await storage.createCategory(req.body.name);
    res.status(201).json(cat);
  });

  return httpServer;
}

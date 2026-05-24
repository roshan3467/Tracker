import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { sendTaskAssignmentEmail } from "./email";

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
      teamId: req.query.teamId ? Number(req.query.teamId) : undefined,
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
      
      if (user && user.id) {
        body.assignedById = user.id;
      }

      // Handle date coercion and unassigned fields
      const schema = api.tasks.create.input.extend({
        dueDate: z.preprocess((val) => (typeof val === "string" ? new Date(val) : val), z.date().optional().nullable()),
        assignedToId: z.preprocess(
          (val) => {
            if (val === undefined) return undefined;
            if (val === "" || val === "none" || val === null) return null;
            return val;
          },
          z.string().optional().nullable()
        ),
        teamId: z.preprocess(
          (val) => {
            if (val === undefined) return undefined;
            if (val === "" || val === "none" || val === null) return null;
            const parsed = Number(val);
            return isNaN(parsed) ? null : parsed;
          },
          z.number().optional().nullable()
        ),
      });

      const input = schema.parse(body);
      const { sendEmail, ...taskData } = input as any;
      const task = await storage.createTask(taskData);

      // Email Notification
      if (sendEmail) {
        const users = await storage.getAllUsers();
        const assignedByUser = task.assignedById ? users.find(u => u.id === task.assignedById) : undefined;
        const assignedByName = assignedByUser ? `${assignedByUser.firstName || ''} ${assignedByUser.lastName || ''}`.trim() || assignedByUser.email : undefined;

        if (task.assignedToId) {
          const assignedToUser = users.find(u => u.id === task.assignedToId);
          if (assignedToUser && assignedToUser.email) {
            sendTaskAssignmentEmail(task, assignedToUser.email, assignedByName).catch(console.error);
          }
        } else if (task.teamId) {
          const teamMembers = await storage.getTeamMembers(task.teamId);
          const memberUserIds = teamMembers.map(m => m.userId);
          const assignedToUsers = users.filter(u => memberUserIds.includes(u.id));
          assignedToUsers.forEach(u => {
            if (u.email) {
              sendTaskAssignmentEmail(task, u.email, assignedByName).catch(console.error);
            }
          });
        }
      }

      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: (err as Error).message });
    }
  });

  app.patch(api.tasks.update.path, async (req, res) => {
    try {
      // Handle date coercion and unassigned fields
      const schema = api.tasks.update.input.extend({
        dueDate: z.preprocess((val) => (typeof val === "string" ? new Date(val) : val), z.date().optional().nullable()),
        assignedToId: z.preprocess(
          (val) => {
            if (val === undefined) return undefined;
            if (val === "" || val === "none" || val === null) return null;
            return val;
          },
          z.string().optional().nullable()
        ),
        teamId: z.preprocess(
          (val) => {
            if (val === undefined) return undefined;
            if (val === "" || val === "none" || val === null) return null;
            const parsed = Number(val);
            return isNaN(parsed) ? null : parsed;
          },
          z.number().optional().nullable()
        ),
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
      res.status(500).json({ message: (err as Error).message });
    }
  });

  app.delete(api.tasks.delete.path, async (req, res) => {
    await storage.deleteTask(Number(req.params.id));
    res.status(204).send();
  });

  app.post(api.tasks.import.path, async (req, res) => {
    try {
      // Handle date coercion and unassigned fields for bulk import
      const itemSchema = api.tasks.create.input.extend({
        dueDate: z.preprocess((val) => (typeof val === "string" ? new Date(val) : val), z.date().optional().nullable()),
        assignedToId: z.preprocess(
          (val) => {
            if (val === undefined) return undefined;
            if (val === "" || val === "none" || val === null) return null;
            return val;
          },
          z.string().optional().nullable()
        ),
        teamId: z.preprocess(
          (val) => {
            if (val === undefined) return undefined;
            if (val === "" || val === "none" || val === null) return null;
            const parsed = Number(val);
            return isNaN(parsed) ? null : parsed;
          },
          z.number().optional().nullable()
        ),
      });
      const schema = z.array(itemSchema);

      const input = schema.parse(req.body);
      
      // Auto-assign creator for bulk import too
      const user = req.user as any;
      const tasksWithCreator = input.map(t => {
        if (user && user.id) {
          return { ...t, assignedById: user.id };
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

  // Teams Routes
  app.get(api.teams.list.path, async (req, res) => {
    const teamsList = await storage.getTeams();
    res.json(teamsList);
  });

  app.get(api.teams.get.path, async (req, res) => {
    const teamId = Number(req.params.id);
    const team = await storage.getTeam(teamId);
    if (!team) return res.status(404).json({ message: "Team not found" });
    const members = await storage.getTeamMembers(teamId);
    res.json({ team, members });
  });

  app.post(api.teams.create.path, async (req, res) => {
    try {
      const input = api.teams.create.input.parse(req.body);
      const team = await storage.createTeam(input);
      res.status(201).json(team);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: (err as Error).message });
    }
  });

  app.post(api.teams.addMember.path, async (req, res) => {
    try {
      const teamId = Number(req.params.id);
      const input = api.teams.addMember.input.parse(req.body);
      const member = await storage.addTeamMember(teamId, input.userId, input.role);
      res.status(201).json(member);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: (err as Error).message });
    }
  });

  app.delete(api.teams.removeMember.path, async (req, res) => {
    const teamId = Number(req.params.id);
    await storage.removeTeamMember(teamId, req.params.userId);
    res.status(204).send();
  });

  app.get(api.users.tasks.path, async (req, res) => {
    const userTasks = await storage.getTasks({ assignedToId: req.params.id });
    res.json(userTasks);
  });

  return httpServer;
}

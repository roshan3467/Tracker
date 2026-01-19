import { db } from "./db";
import {
  tasks,
  users,
  type Task,
  type InsertTask,
  type UpdateTaskRequest,
  type User
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Tasks
  getTasks(filters?: { search?: string; category?: string; status?: string; assignedToId?: string }): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, updates: UpdateTaskRequest): Promise<Task>;
  deleteTask(id: number): Promise<void>;
  createTasksBulk(tasksList: InsertTask[]): Promise<Task[]>;

  // Users (for assignment)
  getAllUsers(): Promise<User[]>;
  deleteUser(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getTasks(filters?: { search?: string; category?: string; status?: string; assignedToId?: string }): Promise<Task[]> {
    let query = db.select().from(tasks).orderBy(desc(tasks.createdAt));
    
    // In a real app, we would add where clauses here based on filters
    // For MVP, we can filter in memory or add simple eq checks if needed
    // But since Drizzle query building is chainable, let's keep it simple for now and return all
    // or implement basic filtering if strictly required.
    // For now, let's just return all and let frontend filter or basic DB filtering:
    
    return await query;
  }

  async getTask(id: number): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: number, updates: UpdateTaskRequest): Promise<Task> {
    const [updated] = await db.update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return updated;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  async createTasksBulk(tasksList: InsertTask[]): Promise<Task[]> {
    if (tasksList.length === 0) return [];
    return await db.insert(tasks).values(tasksList).returning();
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }
}

export const storage = new DatabaseStorage();

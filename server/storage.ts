import { db } from "./db";
import {
  tasks,
  categories,
  users,
  teams,
  teamMembers,
  type Task,
  type InsertTask,
  type UpdateTaskRequest,
  type User,
  type Category,
  type Team,
  type InsertTeam,
  type TeamMember
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Tasks
  getTasks(filters?: { search?: string; category?: string; status?: string; assignedToId?: string; teamId?: number }): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, updates: UpdateTaskRequest): Promise<Task>;
  deleteTask(id: number): Promise<void>;
  createTasksBulk(tasksList: InsertTask[]): Promise<Task[]>;

  // Users (for assignment)
  getAllUsers(): Promise<User[]>;
  deleteUser(id: string): Promise<void>;

  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(name: string): Promise<Category>;

  // Teams
  getTeams(): Promise<Team[]>;
  getTeam(id: number): Promise<Team | undefined>;
  createTeam(team: InsertTeam): Promise<Team>;
  
  // Team Members
  getTeamMembers(teamId: number): Promise<TeamMember[]>;
  addTeamMember(teamId: number, userId: string, role?: string): Promise<TeamMember>;
  removeTeamMember(teamId: number, userId: string): Promise<void>;
  getUserTeams(userId: string): Promise<Team[]>;
}

export class DatabaseStorage implements IStorage {
  async getTasks(filters?: { search?: string; category?: string; status?: string; assignedToId?: string; teamId?: number }): Promise<Task[]> {
    const conditions = [];
    if (filters?.assignedToId) conditions.push(eq(tasks.assignedToId, filters.assignedToId));
    if (filters?.teamId) conditions.push(eq(tasks.teamId, filters.teamId));
    if (filters?.category) conditions.push(eq(tasks.category, filters.category));
    if (filters?.status) conditions.push(eq(tasks.status, filters.status));
    
    if (conditions.length > 0) {
      return await db.select().from(tasks).where(and(...conditions)).orderBy(desc(tasks.createdAt));
    }
    
    return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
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

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async createCategory(name: string): Promise<Category> {
    const [newCategory] = await db.insert(categories).values({ name }).onConflictDoNothing().returning();
    if (!newCategory) {
      const [existing] = await db.select().from(categories).where(eq(categories.name, name));
      return existing;
    }
    return newCategory;
  }

  async getTeams(): Promise<Team[]> {
    return await db.select().from(teams);
  }

  async getTeam(id: number): Promise<Team | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    return team;
  }

  async createTeam(team: InsertTeam): Promise<Team> {
    const [newTeam] = await db.insert(teams).values(team).returning();
    return newTeam;
  }

  async getTeamMembers(teamId: number): Promise<TeamMember[]> {
    return await db.select().from(teamMembers).where(eq(teamMembers.teamId, teamId));
  }

  async addTeamMember(teamId: number, userId: string, role: string = "member"): Promise<TeamMember> {
    const [member] = await db.insert(teamMembers).values({ teamId, userId, role }).returning();
    return member;
  }

  async removeTeamMember(teamId: number, userId: string): Promise<void> {
    await db.delete(teamMembers).where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)));
  }

  async getUserTeams(userId: string): Promise<Team[]> {
    const userTeams = await db.select({
      id: teams.id,
      name: teams.name,
      description: teams.description,
      createdAt: teams.createdAt
    })
    .from(teamMembers)
    .innerJoin(teams, eq(teamMembers.teamId, teams.id))
    .where(eq(teamMembers.userId, userId));
    return userTeams as Team[];
  }
}

export const storage = new DatabaseStorage();

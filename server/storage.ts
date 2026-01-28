import { IStorage } from "./storage";
import { User, InsertUser, Ticket, InsertTicket, users, tickets } from "@shared/schema";
import { db, pool } from "./db";
import { eq } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getTickets(): Promise<(Ticket & { user: User })[]>;
  getTicketsByUserId(userId: number): Promise<(Ticket & { user: User })[]>;
  getTicket(id: number): Promise<(Ticket & { user: User }) | undefined>;
  createTicket(ticket: InsertTicket & { userId: number }): Promise<Ticket>;
  updateTicket(id: number, updates: Partial<Ticket>): Promise<Ticket>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getTickets(): Promise<(Ticket & { user: User })[]> {
    return await db.select({
      id: tickets.id,
      title: tickets.title,
      description: tickets.description,
      priority: tickets.priority,
      status: tickets.status,
      resolutionNotes: tickets.resolutionNotes,
      createdAt: tickets.createdAt,
      userId: tickets.userId,
      user: users,
    })
    .from(tickets)
    .innerJoin(users, eq(tickets.userId, users.id));
  }

  async getTicketsByUserId(userId: number): Promise<(Ticket & { user: User })[]> {
    return await db.select({
      id: tickets.id,
      title: tickets.title,
      description: tickets.description,
      priority: tickets.priority,
      status: tickets.status,
      resolutionNotes: tickets.resolutionNotes,
      createdAt: tickets.createdAt,
      userId: tickets.userId,
      user: users,
    })
    .from(tickets)
    .innerJoin(users, eq(tickets.userId, users.id))
    .where(eq(tickets.userId, userId));
  }

  async getTicket(id: number): Promise<(Ticket & { user: User }) | undefined> {
    const [ticket] = await db.select({
      id: tickets.id,
      title: tickets.title,
      description: tickets.description,
      priority: tickets.priority,
      status: tickets.status,
      resolutionNotes: tickets.resolutionNotes,
      createdAt: tickets.createdAt,
      userId: tickets.userId,
      user: users,
    })
    .from(tickets)
    .innerJoin(users, eq(tickets.userId, users.id))
    .where(eq(tickets.id, id));
    return ticket;
  }

  async createTicket(ticket: InsertTicket & { userId: number }): Promise<Ticket> {
    const [newTicket] = await db.insert(tickets).values(ticket).returning();
    return newTicket;
  }

  async updateTicket(id: number, updates: Partial<Ticket>): Promise<Ticket> {
    const [updatedTicket] = await db.update(tickets)
      .set(updates)
      .where(eq(tickets.id, id))
      .returning();
    return updatedTicket;
  }
}

export const storage = new DatabaseStorage();

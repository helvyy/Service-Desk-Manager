import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth, seed } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);
  await seed();

  app.get(api.tickets.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    if (req.user!.role === "admin") {
      const tickets = await storage.getTickets();
      return res.json(tickets);
    } else {
      const tickets = await storage.getTicketsByUserId(req.user!.id);
      return res.json(tickets);
    }
  });

  app.get(api.tickets.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    const ticket = await storage.getTicket(Number(req.params.id));
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    if (req.user!.role !== "admin" && ticket.userId !== req.user!.id) {
      return res.sendStatus(403);
    }

    res.json(ticket);
  });

  app.post(api.tickets.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const input = api.tickets.create.input.parse(req.body);
      const ticket = await storage.createTicket({
        ...input,
        userId: req.user!.id,
      });
      res.status(201).json(ticket);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  app.patch(api.tickets.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (req.user!.role !== "admin") return res.sendStatus(403);

    const ticketId = Number(req.params.id);
    const existingTicket = await storage.getTicket(ticketId);
    if (!existingTicket) return res.status(404).json({ message: "Ticket not found" });

    try {
      const input = api.tickets.update.input.parse(req.body);
      const updatedTicket = await storage.updateTicket(ticketId, input);
      res.json(updatedTicket);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  // Basic stats for admin dashboard
  app.get("/api/stats", async (req, res) => {
    if (!req.isAuthenticated() || req.user!.role !== "admin") return res.sendStatus(401);

    const tickets = await storage.getTickets();
    const stats = {
      total: tickets.length,
      open: tickets.filter(t => t.status === "Open").length,
      inProgress: tickets.filter(t => t.status === "In Progress").length,
      resolved: tickets.filter(t => t.status === "Resolved").length,
    };
    res.json(stats);
  });

  return httpServer;
}

import { jest, describe, it, expect, beforeAll, beforeEach } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import env from "../src/config/env.js";

const mockUserFindOne = jest.fn();
const mockUserFindById = jest.fn();
const mockUserCreate = jest.fn();

const mockTaskFind = jest.fn();
const mockTaskCountDocuments = jest.fn();

const mockActivityFind = jest.fn();

jest.unstable_mockModule("../src/models/User.js", () => ({
  default: {
    findOne: mockUserFindOne,
    findById: mockUserFindById,
    create: mockUserCreate
  }
}));

jest.unstable_mockModule("../src/models/Task.js", () => ({
  default: {
    find: mockTaskFind,
    countDocuments: mockTaskCountDocuments
  }
}));

jest.unstable_mockModule("../src/models/ActivityLog.js", () => ({
  default: {
    find: mockActivityFind,
    create: jest.fn().mockResolvedValue({})
  }
}));

const { default: app } = await import("../src/app.js");

const validUserId = "507f1f77bcf86cd799439011";
let authToken;

beforeAll(() => {
  authToken = jwt.sign({ id: validUserId }, env.jwtSecret, { expiresIn: "1h" });
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe("PulseWorks API Tests", () => {
  describe("Register API (POST /api/auth/register)", () => {
    it("should register a new user with valid data", async () => {
      mockUserFindOne.mockResolvedValue(null);
      mockUserCreate.mockResolvedValue({
        _id: validUserId,
        name: "Test User",
        email: "test@pulseworks.ai",
        role: "member",
        isActive: true,
        department: "",
        jobTitle: ""
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Test User",
        email: "test@pulseworks.ai",
        password: "Password123!"
      });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty("user");
      expect(res.body.user.email).toBe("test@pulseworks.ai");
    });

    it("should return 400 for invalid registration payload", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "A",
        email: "not-an-email",
        password: "123"
      });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty("message");
    });
  });

  describe("Login API (POST /api/auth/login)", () => {
    it("should login successfully with valid credentials", async () => {
      const hashedPassword = await bcrypt.hash("Password123!", 10);
      mockUserFindOne.mockResolvedValue({
        _id: validUserId,
        name: "Test User",
        email: "test@pulseworks.ai",
        password: hashedPassword,
        role: "member",
        isActive: true,
        save: jest.fn().mockResolvedValue(true),
        matchPassword: async (entered) => bcrypt.compare(entered, hashedPassword)
      });

      const res = await request(app).post("/api/auth/login").send({
        email: "test@pulseworks.ai",
        password: "Password123!"
      });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty("user");
      expect(res.body.user.email).toBe("test@pulseworks.ai");
    });

    it("should return 400 for invalid login payload", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "invalid-email",
        password: ""
      });

      expect(res.statusCode).toBe(400);
    });
  });

  describe("Dashboard API (GET /api/tasks)", () => {
    it("should return dashboard tasks for authenticated user", async () => {
      mockUserFindById.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          _id: validUserId,
          name: "Test User",
          email: "test@pulseworks.ai",
          role: "member",
          isActive: true
        })
      });

      const sampleTasks = [
        { _id: "t1", title: "Setup CI", status: "To do", priority: "High" },
        { _id: "t2", title: "Write Tests", status: "Doing", priority: "Medium" }
      ];

      mockTaskFind
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue(sampleTasks)
        })
        .mockReturnValueOnce({
          populate: jest.fn().mockReturnThis(),
          sort: jest.fn().mockReturnThis(),
          skip: jest.fn().mockReturnThis(),
          limit: jest.fn().mockResolvedValue(sampleTasks)
        });
      mockTaskCountDocuments.mockResolvedValue(2);

      const res = await request(app)
        .get("/api/tasks")
        .set("Authorization", `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty("tasks");
      expect(res.body.tasks).toBeDefined();
    });

    it("should return 401 when accessing dashboard without token", async () => {
      const res = await request(app).get("/api/tasks");
      expect(res.statusCode).toBe(401);
    });
  });

  describe("Analytics API (GET /api/activity)", () => {
    it("should return activity analytics for authenticated user", async () => {
      mockUserFindById.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          _id: validUserId,
          name: "Test User",
          email: "test@pulseworks.ai",
          role: "member",
          isActive: true
        })
      });

      const sampleLogs = [
        { _id: "a1", action: "task_created", details: "Created Setup CI" }
      ];

      mockActivityFind.mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(sampleLogs)
      });

      const res = await request(app)
        .get("/api/activity")
        .set("Authorization", `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty("activities");
      expect(Array.isArray(res.body.activities)).toBe(true);
    });

    it("should return 401 when accessing analytics without token", async () => {
      const res = await request(app).get("/api/activity");
      expect(res.statusCode).toBe(401);
    });
  });
});

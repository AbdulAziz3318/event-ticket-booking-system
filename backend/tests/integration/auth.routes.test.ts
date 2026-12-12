
import request from "supertest";
import app from "../../src/app";
import {
  loginUser,
  registerUser
} from "../../src/services/auth.service";

jest.mock("../../src/services/auth.service", () => ({
  loginUser: jest.fn(),
  registerUser: jest.fn()
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe("POST /api/auth/register", () => {
  it("should register a user and return status 201", async () => {
    (registerUser as jest.Mock).mockResolvedValue({
      user: {
        id: "user123",
        name: "Abdul Aziz",
        email: "abdul@example.com",
        role: "USER"
      },
      token: "test.jwt.token"
    });

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Abdul Aziz",
        email: "abdul@example.com",
        password: "Password123"
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe("abdul@example.com");
    expect(response.body.data.token).toBeDefined();
    expect(response.body.data.user).not.toHaveProperty("password");
    expect(response.body).not.toHaveProperty("data.password");
  });

  it("should reject invalid email addresses", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Abdul Aziz",
        email: "invalid-email",
        password: "Password123"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(registerUser).not.toHaveBeenCalled();
  });

  it("should reject passwords shorter than 8 characters", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Abdul Aziz",
        email: "abdul@example.com",
        password: "123"
      });

    expect(response.status).toBe(400);
    expect(registerUser).not.toHaveBeenCalled();
  });

  it("should reject missing required fields", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        email: "abdul@example.com"
      });

    expect(response.status).toBe(400);
    expect(registerUser).not.toHaveBeenCalled();
  });

  it("should reject duplicate email registration", async () => {
    (registerUser as jest.Mock).mockRejectedValue(
      new Error("Email is already registered")
    );

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Abdul Aziz",
        email: "abdul@example.com",
        password: "Password123"
      });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Email is already registered");
  });
});

describe("POST /api/auth/login", () => {
  it("logs in a user without returning the password", async () => {
    (loginUser as jest.Mock).mockResolvedValue({
      user: {
        id: "user123",
        name: "Abdul Aziz",
        email: "abdul@example.com",
        role: "USER"
      },
      token: "test.jwt.token"
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "abdul@example.com",
        password: "Password123"
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe("abdul@example.com");
    expect(response.body.data.user).not.toHaveProperty("password");
    expect(response.body).not.toHaveProperty("data.password");
  });

  it("returns a generic error for invalid credentials", async () => {
    (loginUser as jest.Mock).mockRejectedValue(
      new Error("Invalid email or password")
    );

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "unknown@example.com",
        password: "WrongPassword"
      });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid email or password"
    });
  });

  it("rejects an invalid email before calling the login service", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "invalid-email",
        password: "Password123"
      });

    expect(response.status).toBe(400);
    expect(loginUser).not.toHaveBeenCalled();
  });
});

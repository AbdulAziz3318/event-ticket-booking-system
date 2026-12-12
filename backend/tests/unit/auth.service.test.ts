
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../../src/models/User";
import {
  registerUser,
  loginUser
} from "../../src/services/auth.service";

jest.mock("../../src/models/User", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    create: jest.fn()
  }
}));

describe("Authentication Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = "test_secret_for_auth";
  });

  // USER REGISTRATION TESTS

  it("should register a user with valid details", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(null);

    (User.create as jest.Mock).mockImplementation(async (userData) => ({
      ...userData,
      _id: "user123"
    }));

    const result = await registerUser({
      name: "Abdul Aziz",
      email: "abdul@example.com",
      password: "Password123"
    });

    expect(User.findOne).toHaveBeenCalledWith({
      email: "abdul@example.com"
    });

    expect(User.create).toHaveBeenCalledTimes(1);

    const savedUser = (User.create as jest.Mock).mock.calls[0][0];
    expect(savedUser.password).not.toBe("Password123");
    await expect(
      bcrypt.compare("Password123", savedUser.password)
    ).resolves.toBe(true);

    expect(result.user.email).toBe("abdul@example.com");
    expect(result.user).not.toHaveProperty("password");
    expect(result.token).toBeDefined();

    const decoded = jwt.verify(
      result.token,
      process.env.JWT_SECRET!
    ) as jwt.JwtPayload;

    expect(decoded.userId).toBe("user123");
    expect(decoded.role).toBe("USER");
  });

  it("should reject an already registered email", async () => {
    (User.findOne as jest.Mock).mockResolvedValue({
      _id: "user123",
      email: "abdul@example.com"
    });

    await expect(
      registerUser({
        name: "Abdul Aziz",
        email: "abdul@example.com",
        password: "Password123"
      })
    ).rejects.toThrow("Email is already registered");

    expect(User.create).not.toHaveBeenCalled();
  });

  // USER LOGIN TESTS

  it("should login a user with valid credentials", async () => {
    const hashedPassword = await bcrypt.hash("Password123", 10);

    (User.findOne as jest.Mock).mockResolvedValue({
      _id: "user123",
      name: "Abdul Aziz",
      email: "abdul@example.com",
      password: hashedPassword,
      role: "USER"
    });

    const result = await loginUser({
      email: "abdul@example.com",
      password: "Password123"
    });

    expect(User.findOne).toHaveBeenCalledWith({
      email: "abdul@example.com"
    });

    expect(result.user.email).toBe("abdul@example.com");
    expect(result.user.name).toBe("Abdul Aziz");
    expect(result.user).not.toHaveProperty("password");
    expect(result.token).toBeDefined();

    const decoded = jwt.verify(
      result.token,
      process.env.JWT_SECRET!
    ) as jwt.JwtPayload;

    expect(decoded.userId).toBe("user123");
    expect(decoded.role).toBe("USER");
  });

  it("should reject an incorrect password", async () => {
    const hashedPassword = await bcrypt.hash("Password123", 10);

    (User.findOne as jest.Mock).mockResolvedValue({
      _id: "user123",
      name: "Abdul Aziz",
      email: "abdul@example.com",
      password: hashedPassword,
      role: "USER"
    });

    await expect(
      loginUser({
        email: "abdul@example.com",
        password: "WrongPassword"
      })
    ).rejects.toThrow("Invalid email or password");
  });

  it("should reject an unregistered email", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(null);

    await expect(
      loginUser({
        email: "unknown@example.com",
        password: "Password123"
      })
    ).rejects.toThrow("Invalid email or password");
  });
});


import bcrypt from "bcrypt";
import User from "../../src/models/User";
import { registerUser } from "../../src/services/auth.service";

jest.mock("../../src/models/User", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    create: jest.fn()
  }
}));

describe("User Registration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = "test_secret_for_auth";
  });

  it("should register a new user with a hashed password", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(null);

    (User.create as jest.Mock).mockImplementation(async (data) => ({
      _id: "user123",
      name: data.name,
      email: data.email,
      role: data.role,
      password: data.password
    }));

    const result = await registerUser({
      name: "Abdul Aziz",
      email: "abdul@example.com",
      password: "Password123"
    });

    expect(User.create).toHaveBeenCalledTimes(1);

    const savedUser = (User.create as jest.Mock).mock.calls[0][0];

    expect(savedUser.password).not.toBe("Password123");

    expect(
      await bcrypt.compare("Password123", savedUser.password)
    ).toBe(true);

    expect(result.user.email).toBe("abdul@example.com");
    expect(result.user.name).toBe("Abdul Aziz");
    expect(result.user).not.toHaveProperty("password");
    expect(result.token).toBeDefined();
  });

  it("should reject registration if the email already exists", async () => {
    (User.findOne as jest.Mock).mockResolvedValue({
      _id: "existing123",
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
});

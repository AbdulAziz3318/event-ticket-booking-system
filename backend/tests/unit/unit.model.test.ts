import User from "../../src/models/User";

describe("User Model", () => {
  it("should create a valid user", () => {
    const user = new User({
      name: "Abdul Aziz",
      email: "abdul@example.com",
      password: "password123",
    });

    const error = user.validateSync();

    expect(error).toBeUndefined();
    expect(user.name).toBe("Abdul Aziz");
    expect(user.email).toBe("abdul@example.com");
    expect(user.role).toBe("USER");
  });

  it("should reject a user without a name", () => {
    const user = new User({
      email: "abdul@example.com",
      password: "password123",
    });

    const error = user.validateSync();

    expect(error?.errors.name).toBeDefined();
  });

  it("should reject an invalid email", () => {
    const user = new User({
      name: "Abdul Aziz",
      email: "invalid-email",
      password: "password123",
    });

    const error = user.validateSync();

    expect(error?.errors.email).toBeDefined();
  });

  it("should reject a password shorter than 8 characters", () => {
    const user = new User({
      name: "Abdul Aziz",
      email: "abdul@example.com",
      password: "123",
    });

    const error = user.validateSync();

    expect(error?.errors.password).toBeDefined();
  });
});
import User from "../../src/models/User";

describe("User Model", () => {
  it("should create a user with valid details", async () => {
    const user = new User({
      name: "Abdul Aziz",
      email: "abdul@example.com",
      password: "hashedpassword123"
    });

    await expect(user.validate()).resolves.toBeUndefined();
  });

  it("should require a name", async () => {
    const user = new User({
      email: "abdul@example.com",
      password: "hashedpassword123"
    });

    await expect(user.validate()).rejects.toThrow();
  });

  it("should require an email", async () => {
    const user = new User({
      name: "Abdul Aziz",
      password: "hashedpassword123"
    });

    await expect(user.validate()).rejects.toThrow();
  });

  it("should reject an invalid email", async () => {
    const user = new User({
      name: "Abdul Aziz",
      email: "invalid-email",
      password: "hashedpassword123"
    });

    await expect(user.validate()).rejects.toThrow();
  });

  it("should assign USER as the default role", () => {
    const user = new User({
      name: "Abdul Aziz",
      email: "abdul@example.com",
      password: "hashedpassword123"
    });

    expect(user.role).toBe("USER");
  });

  it("should not accept an unsupported role", async () => {
    const user = new User({
      name: "Abdul Aziz",
      email: "abdul@example.com",
      password: "hashedpassword123",
      role: "SUPERADMIN"
    });

    await expect(user.validate()).rejects.toThrow();
  });
});

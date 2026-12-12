
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export const registerUser = async (input: RegisterInput) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  // Check for an existing account
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error("Email is already registered");
  }

  // Hash the password before saving
  const hashedPassword = await bcrypt.hash(input.password, 12);
  try {
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "USER"
    });

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        role: user.role
      },
      secret,
      { expiresIn: "1d" }
    );

    return {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    };
  } catch (error: any) {
    // Handle duplicate email requests that happen concurrently
    if (error.code === 11000) {
      throw new Error("Email is already registered");
    }

    throw error;
  }
};


interface LoginInput {
  email: string;
  password: string;
}

export const loginUser = async (input: LoginInput) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const email = input.email.trim().toLowerCase();

  // Find the registered user
  const user = await User.findOne({ email });

  // Use the same error for unknown email and wrong password
  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Verify the password
  const isPasswordValid = await bcrypt.compare(
    input.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  // Generate JWT
  const token = jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role
    },
    secret,
    { expiresIn: "1d" }
  );

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  };
};

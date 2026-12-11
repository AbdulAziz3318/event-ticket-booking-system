
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export const registerUser = async (input: RegisterInput) => {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  // Check for an existing account
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error("Email is already registered");
  }

  // Hash the password before saving
  const hashedPassword = await bcrypt.hash(input.password, 12);
const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error("JWT_SECRET is not configured");
}
  try {
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "USER"
    });

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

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

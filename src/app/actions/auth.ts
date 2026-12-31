"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

export type ActionResult = { error?: string; success?: boolean };

const INVALID_CREDENTIALS = "Invalid email or password";

export async function loginAction(data: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  if (typeof data?.email !== "string" || typeof data?.password !== "string") {
    return { error: INVALID_CREDENTIALS };
  }

  try {
    await signIn("credentials", {
      email: data.email.trim(),
      password: data.password,
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) return { error: INVALID_CREDENTIALS };
    throw error;
  }
  return {};
}

export async function signupAction(data: {
  name: string;
  surname: string;
  email: string;
  password: string;
}): Promise<ActionResult> {
  const { name, surname, email, password } = data ?? {};

  if (
    typeof name !== "string" ||
    typeof surname !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !surname.trim() ||
    !/^\S+@\S+\.\S+$/.test(email.trim())
  ) {
    return { error: "Please fill in all fields with valid values" };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters long" };
  }

  await connectToDatabase();

  const cleanEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: cleanEmail })) {
    return { error: "Email already exists" };
  }

  try {
    await User.create({
      name: name.trim(),
      surname: surname.trim(),
      email: cleanEmail,
      password: await bcrypt.hash(password, 10),
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return { error: "Email already exists" };
    }
    throw error;
  }

  return { success: true };
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}

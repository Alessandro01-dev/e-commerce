"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import type { ActionResult } from "./auth";

export async function becomeSellerAction(): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { error: "You must be logged in" };

  await connectToDatabase();
  await User.updateOne({ _id: session.user.id }, { isSeller: true });

  revalidatePath("/", "layout");
  return { success: true };
}

"use server";

import User from "@/models/user.model";
import connectDB from "../connectDB";
import { revalidatePath } from "next/cache";
import { CreateUserParams, UpdateUserParams } from "@/types";

export async function createUser(user: CreateUserParams) {
  try {
    await connectDB();
    const newUser = await User.create(user);
    return JSON.parse(JSON.stringify(newUser));
  } catch (e: any) {
    // Corrected Error Handling
    throw new Error(`Failed to create user: ${e.message}`);
  }
}

export async function getUserById(userId: string) {
  try {
    await connectDB();
    const user = await User.findOne({ clerkId: userId });
    if (!user) throw new Error("User not found");

    return JSON.parse(JSON.stringify(user));
  } catch (e: any) {
    // Corrected Error Handling
    throw new Error(`Failed to fetch user: ${e.message}`);
  }
}

export async function UpdateUser(clerkId: string, user: UpdateUserParams) {
  try {
    await connectDB();
    const updatedUser = await User.findOneAndUpdate({ clerkId }, user, {
      new: true,
    });
    if (!updatedUser) throw new Error("User update failed");
    return JSON.parse(JSON.stringify(updatedUser));
  } catch (e: any) {
    // Corrected Error Handling
    throw new Error(`Failed to update user: ${e.message}`);
  }
}

export async function deleteUser(clerkId: string) {
  try {
    await connectDB();

    // Optimized to a single database call
    const deletedUser = await User.findOneAndDelete({ clerkId });

    if (!deletedUser) {
      throw new Error("User not found");
    }

    revalidatePath("/");

    return JSON.parse(JSON.stringify(deletedUser));
  } catch (e: any) {
    // Corrected Error Handling
    throw new Error(`Failed to delete user: ${e.message}`);
  }
}

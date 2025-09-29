"use server";

import connectDB from "../connectDB";
import User from "@/models/user.model";

export async function GetRoomsByUserId(userId: string) {
  try {
    await connectDB();
    const fetchedData = await User.findOne({ clerkId: userId }).lean();
    const data = JSON.parse(JSON.stringify(fetchedData));
    return data;
  } catch (e) {
    throw new Error("Error fetching rooms");
  }
}

import connectDB from "@/lib/connectDB";
import Room from "@/models/room.model";
import User from "@/models/user.model";
import { auth } from "@clerk/nextjs/server";

import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  try {
    const body = await req.json();

    const newRoom = new Room({
      name: body.name,
      subject: body.subject,
      code: body.code,
      description: body.description,
      maxParticipants: body.maxParticipants,
      tags: body.tags,
      imageUrl: body.imageUrl,
      ownerId: userId,
      members: [userId],
    });

    const savedRoom = await newRoom.save();

    // Fix: Use savedRoom._id instead of userId for room id
    const savedRoomData = {
      id: savedRoom._id.toString(),
      name: savedRoom.name,
      code: savedRoom.code,
    };

    const updatedUserCreatedRoom = await User.findOneAndUpdate(
      { clerkId: userId },
      { $addToSet: { createdrooms: savedRoomData } },
      { new: true }
    );

    if (updatedUserCreatedRoom) {
      return NextResponse.json(savedRoom, { status: 201 });
    }

    return NextResponse.json(
      { message: "Failed to add room to user" },
      { status: 400 }
    );
  } catch (e: any) {
    console.error("Room creation error:", e);

    if (e.code === 11000 && e.keyPattern?.code) {
      return NextResponse.json(
        { message: "This room code is already in use." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message: "An error occurred while creating the room.",
        error: e.message,
      },
      { status: 500 }
    );
  }
}

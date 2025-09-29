import { Webhook } from "svix";
import { headers } from "next/headers";
import { auth, clerkClient, WebhookEvent } from "@clerk/nextjs/server";
import { createUser, deleteUser, UpdateUser } from "@/lib/actions/user.action";
import { NextResponse } from "next/server";
import connectDB from "@/lib/connectDB";
import User from "@/models/user.model";
import Room from "@/models/room.model";
import { GetRoomsByUserId } from "@/lib/actions/general.action";

export async function POST(req: Request) {
  const SIGNING_SECRET = process.env.SIGNING_SECRET;
  if (!SIGNING_SECRET) {
    throw new Error(`Error: Please add Signing secret`);
  }
  //creating svix instance
  const wh = new Webhook(SIGNING_SECRET);

  //get headers
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Error: Missing Svix headers", {
      status: 400,
    });
  }

  //get body
  const payload = await req.json();
  const body = JSON.stringify(payload);
  let evt: WebhookEvent | null = null;

  //verifying payload with headers

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (e) {
    console.log(`Error : could not verify webhook :`, e);
  }

  if (!evt) {
    return new Response("Error: Invalid webhook event", {
      status: 400,
    });
  }

  //Do something with payload
  // for this guide,log payload to console
  const { id } = evt.data;
  const eventType = evt.type;

  if (evt?.type === "user.created") {
    console.log("Webhook received data:", req.body);
    const userInfo = evt.data;

    const user = {
      clerkId: userInfo.id,
      email: userInfo.email_addresses[0].email_address,
      username: userInfo.username || "",
      firstName: userInfo.first_name || "",
      lastName: userInfo.last_name || "",
      photo: userInfo.image_url,
      joinedrooms: [],
      createdrooms: [],
    };
    const newUser = await createUser(user);
    if (newUser) {
      const client = await clerkClient();
      await client.users.updateUserMetadata(userInfo.id, {
        publicMetadata: {
          userId: newUser._id,
        },
      });
    }
    return NextResponse.json({ message: "OK", user: newUser });
  }

  if (evt?.type === "user.updated") {
    const { id, image_url, first_name, last_name, username } = evt.data;

    const user = {
      firstName: first_name || "",
      lastName: last_name || "",
      username: username!,
      photo: image_url,
    };
    const updatedUser = await UpdateUser(id, user);
    return NextResponse.json({ message: "OK", user: updatedUser });
  }

  if (evt?.type === "user.deleted") {
    const { id } = evt.data;
    const deletedUser = await deleteUser(id!);
    return NextResponse.json({ message: "OK", user: deletedUser });
  }
  console.log(`Webhook with and ID of ${id} and type of ${eventType}`);
  console.log("Webhook body:", body);
  return new Response("Webhook received", { status: 200 });
}

export async function PATCH(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { joinedCode, userId } = body;
    if (!joinedCode || !userId) {
      return NextResponse.json(
        { message: "Room code and user ID are required." },
        { status: 400 }
      );
    }
    const updatedRoom = await Room.findOneAndUpdate(
      { code: joinedCode },
      {
        $addToSet: { members: userId },
      },
      { new: true }
    ).lean();

    const roomObj = Array.isArray(updatedRoom) ? updatedRoom[0] : updatedRoom;
    // Type guard to ensure roomObj has _id, name, and code
    if (!roomObj || typeof roomObj !== "object" || !("_id" in roomObj)) {
      return NextResponse.json(
        { message: "Room not found or invalid room object." },
        { status: 404 }
      );
    }
    const dataToUpdate = {
      id: (roomObj as { _id: { toString: () => string } })._id.toString(),
      name: (roomObj as { name?: string }).name,
      code: (roomObj as { code?: string }).code,
    };

    const updatedUser = await User.updateOne(
      { clerkId: userId },
      {
        $addToSet: { joinedrooms: dataToUpdate },
      }
    );
    return NextResponse.json(
      { message: "user joined the room", roomId: dataToUpdate.id },
      { status: 200 }
    );
  } catch (e) {
    console.error("Error updating user:", e);
    return NextResponse.json(
      { message: "An error occurred." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ clerkId: userId }).lean();

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user, { status: 200 });
  } catch (e) {
    console.error("Error fetching user data:", e);
    return NextResponse.json(
      { message: "An error occurred while fetching user data." },
      { status: 500 }
    );
  }
}

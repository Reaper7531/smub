import connectDB from "@/lib/connectDB";
import Room from "@/models/room.model";
import { RouteParams } from "@/types";
import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: RouteParams) {
  await connectDB();
  const { id } = await params;
  console.log(id);

  try {
    // Validate if id is a valid MongoDB ObjectId format
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return NextResponse.json(
        { error: "Invalid room ID format" },
        { status: 400 }
      );
    }

    const fetchedRoom = await Room.findOne({ _id: id }).lean();

    if (!fetchedRoom) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    return NextResponse.json(fetchedRoom, { status: 200 });
  } catch (error) {
    console.error("Error fetching room:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

"use server";

import { revalidatePath } from "next/cache";
import connectDB from "../connectDB";
import Room from "@/models/room.model";
import { auth } from "@clerk/nextjs/server";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary with your credentials from your .env.local file
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

interface AddMaterialParams {
  roomId: string;
  name: string;
  url: string;
  publicId: string;
}

export async function addStudyMaterial(params: AddMaterialParams) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("User not authenticated");

    await connectDB();

    const { roomId, name, url, publicId } = params;

    const room = await Room.findById(roomId);
    if (!room) throw new Error("Room not found");

    if (room.ownerId !== userId) {
      throw new Error("Only the room owner can add materials.");
    }

    if (!Array.isArray(room.studyMaterials)) {
      room.studyMaterials = [];
    }

    const newMaterial = { name, url, publicId };
    room.studyMaterials.push(newMaterial);

    await room.save();

    revalidatePath(`/rooms/${roomId}`);
    return JSON.parse(JSON.stringify(room.studyMaterials.slice(-1)[0]));
  } catch (error: any) {
    console.error("Error adding study material:", error);
    throw new Error(`Failed to add material: ${error.message}`);
  }
}

export async function deleteStudyMaterial(roomId: string, materialId: string) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("User not authenticated");

    await connectDB();

    // 1. Find the room to get the material's publicId for Cloudinary deletion
    const room = await Room.findById(roomId);
    if (!room) throw new Error("Room not found");

    if (room.ownerId !== userId) {
      throw new Error("Only the room owner can delete materials.");
    }

    const materialToDelete = room.studyMaterials.id(materialId);
    if (!materialToDelete) throw new Error("Material not found");

    // 2. Delete the file from Cloudinary first
    await cloudinary.uploader.destroy(materialToDelete.publicId);

    // --- FIX IS HERE ---
    // 3. Use the $pull operator to remove the sub-document from the array atomically.
    // This is more reliable than using the .remove() method in memory.
    await Room.findByIdAndUpdate(roomId, {
      $pull: {
        studyMaterials: { _id: materialId },
      },
    });

    revalidatePath(`/rooms/${roomId}`);
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting study material:", error);
    throw new Error(`Failed to delete material: ${error.message}`);
  }
}

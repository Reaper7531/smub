import { IRoom } from "@/types/mongoose";
import mongoose, { Schema, Document, models } from "mongoose";

// A new sub-schema for storing study material details
const StudyMaterialSchema = new Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
  publicId: { type: String, required: true }, // From Cloudinary, for deletion
});

const RoomSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Room name is required."],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, "Subject is required."],
      trim: true,
    },
    code: {
      type: String,
      required: [true, "A unique room code is required."],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    maxParticipants: {
      type: Number,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    imageUrl: {
      type: String,
      default: null,
    },
    ownerId: {
      type: String,
      required: [true, "Each room must have an owner."],
    },
    members: {
      type: [String],
      default: [],
    },
    quizzes: [
      {
        type: Schema.Types.ObjectId,
        ref: "Quiz",
      },
    ],
    // --- NEW FIELD ---
    // An array to store all study materials for this room
    studyMaterials: {
      type: [StudyMaterialSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Room = models.Room || mongoose.model<IRoom>("Room", RoomSchema);

export default Room;

import mongoose from "mongoose";

export type MongooseConnectionCache = {
  connectionDB: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseConnectionCache | undefined;
}

export interface IRoom extends Document {
  _id: string;
  name: string;
  subject: string;
  code: string;
  description?: string;
  maxParticipants?: number | null;
  tags: string[];
  imageUrl?: string | null;
  ownerId: string; // Clerk User ID of the creator
  members: string[]; // Array of Clerk User IDs for participants
}

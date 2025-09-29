import React from "react";
import { notFound } from "next/navigation";
import connectDB from "@/lib/connectDB";
import Room from "@/models/room.model";
import RoomQuizCard from "@/components/shared/RoomQuizCard";
import StudyMaterials from "@/components/shared/StudyMaterials"; // Import the new component
import { auth } from "@clerk/nextjs/server"; // Import auth

async function Page({ params }: { params: { id: string } }) {
  const { userId } = await auth(); // Get the current user's ID
  const { id } = await params;
  let room;

  try {
    await connectDB();
    const fetchedRoom = await Room.findById(id).lean();
    if (!fetchedRoom) {
      notFound();
    }
    room = JSON.parse(JSON.stringify(fetchedRoom));
  } catch (error) {
    console.error("Error fetching room:", error);
    notFound();
  }

  // Determine if the current user is the owner of the room
  const isOwner = userId === room.ownerId;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Room Header */}
        <div className="bg-card rounded-lg shadow-lg overflow-hidden border border-border">
          {room.imageUrl ? (
            <div className="h-48 bg-gradient-to-r from-primary/80 to-primary">
              <img
                src={room.imageUrl}
                alt={room.name}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="h-48 bg-gradient-to-r from-primary/80 to-primary flex items-center justify-center">
              <div className="text-primary-foreground text-6xl font-bold opacity-20">
                {room.name.charAt(0).toUpperCase()}
              </div>
            </div>
          )}
          <div className="p-6">
            <div className="flex flex-col sm:flex-row items-start justify-between">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {room.name}
                </h1>
                <p className="text-xl text-muted-foreground mb-4">
                  {room.subject}
                </p>
                {room.description && (
                  <p className="text-foreground/80 mb-4">{room.description}</p>
                )}
                {room.tags && room.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {room.tags.map((tag: string, index: number) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-secondary text-secondary-foreground text-sm rounded-full border border-border"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="ml-0 mt-4 sm:mt-0 sm:ml-6 text-left sm:text-right">
                <div className="bg-muted px-4 py-2 rounded-lg border border-border">
                  <p className="text-sm text-muted-foreground">Room Code</p>
                  <p className="text-lg font-mono font-bold text-foreground">
                    {room.code}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- NEW STUDY MATERIALS SECTION --- */}
        <StudyMaterials
          roomId={room._id}
          initialMaterials={room.studyMaterials || []}
          isOwner={isOwner}
        />

        {/* Quizzes Section */}
        <RoomQuizCard idx={room._id} />
      </div>
    </div>
  );
}

export default Page;

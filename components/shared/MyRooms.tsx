// components/shared/MyRooms.tsx

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import RoomList from "../ui/RoomList";
import { GetRoomsByUserId } from "@/lib/actions/general.action";
import { auth } from "@clerk/nextjs/server";

export default async function MyRooms() {
  const { userId } = await auth();
  if (!userId) {
    return null;
  }

  const userData = await GetRoomsByUserId(userId);

  // If no user is found in the DB, show the "no rooms" message
  if (!userData) {
    return (
      <Card className="bg-card text-card-foreground border-border shadow-lg">
        <CardHeader>
          <CardTitle className="text-primary">My Rooms</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            You haven't created or joined any rooms yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Now you can safely destructure from the user object
  const { createdrooms = [], joinedrooms = [] } = userData;
  const hasNoRooms = createdrooms.length === 0 && joinedrooms.length === 0;

  return (
    <Card className="bg-card text-card-foreground border-border shadow-lg">
      <CardHeader>
        <CardTitle className="text-primary">My Rooms</CardTitle>
      </CardHeader>
      <CardContent>
        {hasNoRooms ? (
          <p className="text-muted-foreground">
            You haven't created or joined any rooms yet.
          </p>
        ) : (
          <div className="flex flex-col gap-8">
            {/* Created Rooms Section */}
            {createdrooms.length > 0 && (
              <section className="rounded-lg border bg-muted/25 p-4 sm:p-6">
                <h3 className="text-lg font-semibold mb-4 text-foreground">
                  Created by You
                </h3>
                <RoomList
                  rooms={createdrooms}
                  emptyMessage="You haven't created any rooms yet."
                />
              </section>
            )}

            {/* Joined Rooms Section */}
            {joinedrooms.length > 0 && (
              <section className="rounded-lg border bg-muted/25 p-4 sm:p-6">
                <h3 className="text-lg font-semibold mb-4 text-foreground">
                  Joined Rooms
                </h3>
                <RoomList
                  rooms={joinedrooms}
                  emptyMessage="You haven't joined any rooms yet."
                />
              </section>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

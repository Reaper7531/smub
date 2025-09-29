"use client";

import type React from "react";

import { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DoorOpenIcon } from "lucide-react"; // Added DoorOpenIcon import
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function JoinRoomForm() {
  const [roomCode, setRoomCode] = useState("");
  const router = useRouter();
  const { user } = useUser();
  const dataToUpdate = {
    joinedCode: roomCode,
    userId: user?.id,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await fetch(`/api/clerkuser`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataToUpdate),
    });
    if (!response.ok) {
      toast("Error joining room");
      return;
    }
    if (response) {
      const responseData = await response.json();
      toast("Joined room successfully!");
      const roomId = responseData.roomId;
      console.log(roomId);
      router.push(`/rooms/${roomId}`);
    }
    setRoomCode("");
  };

  return (
    <Card className="bg-card text-card-foreground border-border shadow-lg">
      <CardHeader>
        <CardTitle className="text-primary flex items-center gap-2">
          <DoorOpenIcon className="h-6 w-6" /> {/* Added icon */}
          Join Room by Code
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Enter a room code to join an existing room.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="room-code" className="text-foreground">
              Room Code
            </Label>
            <Input
              id="room-code"
              placeholder="e.g., XYZ789"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
              required
              className="bg-input text-foreground border-border" // Input styling
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Join Room
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

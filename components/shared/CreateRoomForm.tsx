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
import { PlusCircleIcon } from "lucide-react"; // Added PlusCircleIcon import
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function CreateRoomForm() {
  const [roomName, setRoomName] = useState("");
  const router = useRouter();
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) {
      toast("Enter a valid room name");
      return;
    }

    router.push(`/rooms/create?name=${encodeURIComponent(roomName)}`);
  };

  return (
    <Card className="bg-card text-card-foreground border-border shadow-lg">
      <CardHeader>
        <CardTitle className="text-primary flex items-center gap-2">
          <PlusCircleIcon className="h-6 w-6" /> {/* Added icon */}
          Create New Room
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Give your new room a name.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="room-name" className="text-foreground">
              Room Name
            </Label>
            <Input
              id="room-name"
              placeholder="e.g., My Study Group"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              required
              className="bg-input text-foreground border-border" // Input styling
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Create Room
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

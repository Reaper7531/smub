"use client";

import type React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type RoomCreateFormProps = {
  defaultName?: string;
};

export function RoomCreateForm({ defaultName = "" }: RoomCreateFormProps) {
  const { user } = useUser();
  const router = useRouter();

  const [name, setName] = useState(defaultName);
  const [subject, setSubject] = useState("");
  const [code, setCode] = useState("");
  const [maxParticipants, setMaxParticipants] = useState<number | "">("");
  const [description, setDescription] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Generates a random 6-character alphanumeric code.
   */
  const generateCode = () => {
    const randomCode = Array.from({ length: 6 }, () =>
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".charAt(
        Math.floor(Math.random() * 36)
      )
    ).join("");
    setCode(randomCode);
  };

  /**
   * Handles the form submission logic.
   */
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) {
      toast.error("You must be signed in to create a room.");
      return;
    }
    setIsSubmitting(true);

    const roomData = {
      name,
      subject,
      code,
      maxParticipants:
        typeof maxParticipants === "number" ? maxParticipants : null,
      description,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      imageUrl: imageUrl || null,
    };

    // The promise that handles the API request.
    const createRoomPromise = async () => {
      const response = await fetch("/api/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(roomData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to create the room.");
      }
      return data;
    };

    // Use `toast.promise` for clean handling of async states.
    toast.promise(createRoomPromise(), {
      loading: "Creating your room...",
      success: (data) => {
        router.push(`/rooms/${data._id}`);
        return "Room created successfully!";
      },
      error: (err) => err.message, // Displays the specific error message from the server.
      finally: () => {
        setIsSubmitting(false);
      },
    });
  };

  return (
    <Card className="border-border bg-card text-card-foreground">
      <CardHeader>
        <CardTitle className="text-xl">Room details</CardTitle>
        <CardDescription className="text-muted-foreground">
          Provide a clear name and context for your room.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={onSubmit}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {/* Name */}
          <div className="md:col-span-1">
            <Label htmlFor="name">Room name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Algebra Study Group"
              className="mt-2"
              required
            />
          </div>

          {/* Subject */}
          <div className="md:col-span-1">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Mathematics"
              className="mt-2"
              required
            />
          </div>

          {/* Room Code */}
          <div className="md:col-span-1">
            <Label htmlFor="code">Room code</Label>
            <div className="mt-2 flex items-center gap-2">
              <Input
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g., 9F3KQZ"
                className="flex-1"
                maxLength={6}
                required
              />
              <Button type="button" variant="secondary" onClick={generateCode}>
                Generate
              </Button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Share this code for others to join.
            </p>
          </div>

          {/* Max Participants */}
          <div className="md:col-span-1">
            <Label htmlFor="maxParticipants">Max participants (Optional)</Label>
            <Input
              id="maxParticipants"
              type="number"
              min={1}
              max={100}
              value={maxParticipants}
              onChange={(e) => {
                const val = e.target.value;
                setMaxParticipants(val === "" ? "" : Number(val));
              }}
              placeholder="e.g., 50"
              className="mt-2"
            />
          </div>

          {/* Cover Image URL */}
          <div className="md:col-span-1">
            <Label htmlFor="imageUrl">Cover image URL (Optional)</Label>
            <Input
              id="imageUrl"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/cover.jpg"
              className="mt-2"
            />
          </div>

          {/* Tags */}
          <div className="md:col-span-1">
            <Label htmlFor="tags">Tags (Optional)</Label>
            <Input
              id="tags"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="algebra, exam-prep, grade-10"
              className="mt-2"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Comma-separated keywords.
            </p>
          </div>

          {/* Empty div for layout spacing */}
          <div className="hidden md:block"></div>

          {/* Description */}
          <div className="md:col-span-2 lg:col-span-3">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the room purpose, guidelines, and any resources..."
              className="mt-2 min-h-[160px]"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 md:col-span-2 lg:col-span-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Room"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

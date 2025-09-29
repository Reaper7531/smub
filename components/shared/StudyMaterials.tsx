"use client";

import React, { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { File, UploadCloud, Trash2, Loader2 } from "lucide-react";
import { CldUploadButton } from "next-cloudinary";
import {
  addStudyMaterial,
  deleteStudyMaterial,
} from "@/lib/actions/material.action";
import { toast } from "sonner";
import Link from "next/link";

// Define the type for a single study material
interface StudyMaterial {
  _id: string;
  name: string;
  url: string;
  publicId: string;
}

interface StudyMaterialsProps {
  roomId: string;
  initialMaterials: StudyMaterial[];
  isOwner: boolean;
}

export default function StudyMaterials({
  roomId,
  initialMaterials,
  isOwner,
}: StudyMaterialsProps) {
  const [materials, setMaterials] = useState(initialMaterials);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleUploadSuccess = async (result: any) => {
    try {
      const newMaterial = await addStudyMaterial({
        roomId: roomId,
        name: result.info.original_filename,
        url: result.info.secure_url,
        publicId: result.info.public_id,
      });
      setMaterials((prev) => [...prev, newMaterial]);
      toast.success("File uploaded successfully!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDelete = async (materialId: string) => {
    setDeletingId(materialId);
    try {
      await deleteStudyMaterial(roomId, materialId);
      setMaterials((prev) => prev.filter((m) => m._id !== materialId));
      toast.success("File deleted successfully!");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Study Materials</CardTitle>
          <CardDescription>
            Files and resources shared for this room.
          </CardDescription>
        </div>
        {isOwner && (
          // FIX: The <CldUploadButton> is now styled directly as a button,
          // and the nested <Button> component is removed to prevent hydration errors.
          <CldUploadButton
            className={cn(buttonVariants({ size: "sm" }))}
            options={{ maxFiles: 5 }}
            onSuccess={handleUploadSuccess}
            uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
          >
            <UploadCloud className="mr-2 h-4 w-4" />
            <span>Upload Files</span>
          </CldUploadButton>
        )}
      </CardHeader>
      <CardContent>
        {materials.length > 0 ? (
          <div className="space-y-3">
            {materials.map((material) => (
              <div
                key={material._id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
              >
                <Link
                  href={material.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 group"
                >
                  <File className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium group-hover:underline">
                    {material.name}
                  </span>
                </Link>
                {isOwner && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(material._id)}
                    disabled={deletingId === material._id}
                    className="h-8 w-8 text-destructive"
                  >
                    {deletingId === material._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-muted-foreground">
            <File className="mx-auto h-10 w-10 mb-2" />
            <p>No study materials have been uploaded yet.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

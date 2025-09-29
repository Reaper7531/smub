"use client";
import Link from "next/link";
import { Plus, BookOpen, Clock, BarChart3 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IconRobot } from "@tabler/icons-react";

export default function CreateQuizCard() {
  return (
    <Card className="w-full md:max-w-screen">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Plus className="h-6 w-6" />
          </div>
          Create a New Quiz
        </CardTitle>
        <CardDescription className="text-sm">
          create quiz to assess participants
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="flex items-center">
          {/* Step 1: Questions */}
          <div className="flex flex-col items-center space-y-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border bg-muted">
              <BookOpen className="h-5 w-5 text-muted-foreground" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              Questions
            </span>
          </div>

          {/* Connector Line */}
          <div className="flex-1 h-px bg-border mx-2"></div>

          {/* Step 2: Timer */}
          <div className="flex flex-col items-center space-y-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border bg-muted">
              <IconRobot className="h-5 w-5 text-muted-foreground" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              Process
            </span>
          </div>

          {/* Connector Line */}
          <div className="flex-1 h-px bg-border mx-2"></div>

          {/* Step 3: Results */}
          <div className="flex flex-col items-center space-y-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border bg-muted">
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              Results
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Button asChild size="lg" className="w-full">
          <Link href="/quiz/create">
            <Plus className="mr-2 h-5 w-5" />
            Create Quiz
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

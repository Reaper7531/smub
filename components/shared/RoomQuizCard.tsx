"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { File, HelpCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

// --- TYPE DEFINITIONS ---
// This interface now matches the data structure returned by your API
interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: number; // The API sends the count of questions
  difficulty: "Easy" | "Medium" | "Hard";
}

// --- HELPER ---
const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case "Easy":
      return "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300";
    case "Medium":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300";
    case "Hard":
      return "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
  }
};

// --- SKELETON LOADER for a single card ---
const QuizCardSkeleton = () => (
  <div className="border border-border rounded-lg p-6 space-y-4">
    <div className="flex items-start justify-between">
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-6 w-16 rounded-md" />
    </div>
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-5/6" />
    <div className="pt-4 space-y-3">
      <Skeleton className="h-5 w-1/2" />
    </div>
    <Skeleton className="h-10 w-full rounded-lg mt-4" />
  </div>
);

// --- MAIN COMPONENT ---
// Corrected prop typing
export default function RoomQuizCard({ idx }: { idx: string }) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Prevent fetching if roomId is not yet available
    if (!idx) return;

    const fetchQuizzes = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/quiz/quizbyroom/${idx}`, {
          method: "GET",
        });
        if (!response.ok) {
          throw new Error("Failed to fetch quizzes");
        }
        const data = await response.json();
        setQuizzes(data);
      } catch (error) {
        console.error("Error fetching quizzes:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuizzes();
  }, [idx]); // Re-fetch if the roomId changes

  const handleStartQuiz = (quizId: string) => {
    router.push(`/quiz/${quizId}`);
  };

  if (isLoading) {
    return (
      <div className="bg-card rounded-lg shadow-lg p-6 border border-border">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">
            Available Quizzes
          </h2>
          <Skeleton className="h-5 w-24" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <QuizCardSkeleton />
          <QuizCardSkeleton />
          <QuizCardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg shadow-lg p-6 border border-border">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">
          Available Quizzes
        </h2>
        <div className="text-sm text-muted-foreground">
          {quizzes.length} quiz{quizzes.length !== 1 ? "zes" : ""} available
        </div>
      </div>

      {quizzes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="border border-border rounded-lg p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-card flex flex-col"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-foreground">
                  {quiz.title}
                </h3>
                <span
                  className={`px-2 py-1 text-xs font-bold rounded-md ${getDifficultyColor(
                    quiz.difficulty
                  )}`}
                >
                  {quiz.difficulty}
                </span>
              </div>

              <p className="text-muted-foreground text-sm mb-4 flex-grow">
                {quiz.description}
              </p>

              <div className="space-y-2 mb-4 border-t pt-4">
                <div className="flex justify-between text-sm items-center">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <HelpCircle size={14} /> Questions:
                  </span>
                  <span className="font-medium text-foreground">
                    {quiz.questions}
                  </span>
                </div>
              </div>

              <Button
                onClick={() => handleStartQuiz(quiz.id)}
                className="w-full mt-auto"
              >
                Start Quiz
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-muted-foreground flex w-full justify-center mb-2">
            <File size={32} />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-1">
            No Quizzes Available
          </h3>
          <p className="text-muted-foreground">
            The owner has not added any quizzes to this room yet.
          </p>
        </div>
      )}
    </div>
  );
}

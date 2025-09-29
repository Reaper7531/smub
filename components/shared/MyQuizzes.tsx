"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Eye, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

// --- TYPE DEFINITIONS ---
interface QuizResult {
  id: string;
  quizTitle: string;
  score: string; // e.g., "85%"
  dateAttempted: string;
}

// --- HELPER FUNCTIONS ---
type ScoreVariant = "default" | "secondary" | "destructive";

const getScoreVariant = (score: string): ScoreVariant => {
  const numericScore = parseInt(score.replace("%", ""), 10);
  if (isNaN(numericScore)) return "default";
  if (numericScore >= 80) return "default"; // Will typically be the primary/accent color (like green)
  if (numericScore >= 50) return "secondary"; // Will be a neutral/warning color
  return "destructive"; // Will be the error/danger color (like red)
};

// --- SKELETON LOADER COMPONENT ---
const ResultRowSkeleton = () => (
  <div className="flex items-center justify-between p-4 border-b last:border-b-0">
    <div className="space-y-2">
      <Skeleton className="h-5 w-40 md:w-56" />
      <Skeleton className="h-4 w-32 md:w-40" />
    </div>
    <div className="flex items-center gap-4">
      <Skeleton className="h-7 w-16 rounded-md" />
      <Skeleton className="h-9 w-28 rounded-md" />
    </div>
  </div>
);

// --- MAIN COMPONENT ---
export default function AttemptedQuizResults() {
  const [results, setResults] = useState<QuizResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await fetch("/api/results");
        if (!response.ok) {
          throw new Error("Failed to fetch results");
        }
        const data = await response.json();
        setResults(data);
      } catch (error) {
        console.error("Error fetching quiz results:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchResults();
  }, []);

  const handleViewDetails = (resultId: string) => {
    router.push(`/quiz/results/${resultId}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        <h3 className="text-xl font-bold tracking-tight">My Quiz Attempts</h3>
        <div className="border rounded-lg bg-card">
          {Array.from({ length: 3 }).map((_, index) => (
            <ResultRowSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {results.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-12 px-6 text-muted-foreground border-2 border-dashed rounded-lg bg-card">
          <FileText className="h-10 w-10 mb-4 text-muted-foreground/50" />
          <p className="font-semibold text-foreground">
            No Quizzes Attempted Yet
          </p>
          <p className="text-sm max-w-xs">
            Your scores will appear here after you complete a quiz.
          </p>
        </div>
      ) : (
        <div className="max-h-[400px] overflow-y-auto rounded-lg border bg-card">
          <div className="divide-y">
            {results.map((result) => (
              <div
                key={result.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 gap-3 hover:bg-muted/50 transition-colors"
              >
                <div className="flex-grow">
                  <p className="font-semibold text-foreground leading-tight truncate">
                    {result.quizTitle}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {result.dateAttempted}
                  </p>
                </div>
                <div className="flex items-center gap-4 w-full sm:w-auto flex-shrink-0">
                  <Badge
                    variant={getScoreVariant(result.score)}
                    className="font-bold px-3 py-1 text-sm w-20 justify-center"
                  >
                    {result.score}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewDetails(result.id)}
                    className="w-full sm:w-auto"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

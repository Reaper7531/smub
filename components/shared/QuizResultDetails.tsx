"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, XCircle, ArrowLeft, Info } from "lucide-react";
import { DetailedResult } from "@/lib/actions/result.action"; // Import the type from the action file

// Helper to determine styling for each answer option
const getOptionClassName = (
  optionId: string,
  selectedId: string,
  correctId: string
) => {
  const isSelected = optionId === selectedId;
  const isCorrect = optionId === correctId;

  if (isCorrect) {
    return "border-green-500 bg-green-500/10 text-green-700 font-semibold";
  }
  if (isSelected && !isCorrect) {
    return "border-red-500 bg-red-500/10 text-red-700 font-semibold";
  }
  return "border-border bg-transparent text-muted-foreground";
};

export default function QuizResultDetails({
  result,
}: {
  result: DetailedResult;
}) {
  const router = useRouter();
  const percentageScore = Math.round(
    (result.score / result.totalQuestions) * 100
  );

  return (
    <div className="w-full mx-auto py-8 px-4">
      {/* Header and Summary Card */}
      <Card className="mb-8 shadow-sm">
        <CardHeader>
          <Button
            variant="ghost"
            size="sm"
            className="mb-4 -ml-4 w-fit text-muted-foreground"
            onClick={() => router.back()}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to My Attempts
          </Button>
          <CardTitle className="text-3xl font-bold">
            {result.quizTitle}
          </CardTitle>
          <CardDescription>Attempted on {result.createdAt}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-muted rounded-lg">
            <span className="text-lg font-semibold">Final Score</span>
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <Progress
                value={percentageScore}
                className="w-full sm:w-48 h-3"
              />
              <span className="text-2xl font-bold text-primary">
                {percentageScore}%
              </span>
            </div>
          </div>
          <p className="text-center text-muted-foreground">
            You answered{" "}
            <span className="font-bold text-foreground">{result.score}</span>{" "}
            out of{" "}
            <span className="font-bold text-foreground">
              {result.totalQuestions}
            </span>{" "}
            questions correctly.
          </p>
        </CardContent>
      </Card>

      {/* Detailed Question Breakdown */}
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold border-b pb-2">
          Question Breakdown
        </h2>
        {result.results.map((item, index) => (
          <Card key={item.questionId} className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between bg-muted/50 p-4">
              <p className="font-semibold text-base leading-tight">
                Question {index + 1}: {item.questionText}
              </p>
              {item.isCorrect ? (
                <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0" />
              ) : (
                <XCircle className="h-6 w-6 text-red-500 flex-shrink-0" />
              )}
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <div className="space-y-2">
                {item.options.map((option) => (
                  <div
                    key={option._id}
                    className={`flex items-center gap-3 p-3 border-2 rounded-md text-sm ${getOptionClassName(
                      option._id,
                      item.selectedOptionId,
                      item.correctOptionId
                    )}`}
                  >
                    {option._id === item.correctOptionId ? (
                      <CheckCircle className="h-5 w-5 flex-shrink-0" />
                    ) : option._id === item.selectedOptionId ? (
                      <XCircle className="h-5 w-5 flex-shrink-0" />
                    ) : (
                      <div className="h-5 w-5 rounded-full border bg-muted" />
                    )}
                    <span>{option.text}</span>
                  </div>
                ))}
              </div>

              {item.explanation && (
                <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg text-sm text-blue-800 dark:text-blue-300">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Explanation</p>
                      <p className=" opacity-90">{item.explanation}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

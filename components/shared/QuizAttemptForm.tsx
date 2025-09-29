"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

// --- TYPE DEFINITIONS ---
interface Option {
  _id: string;
  text: string;
}

interface Question {
  _id: string;
  questionText: string;
  options: Option[];
}

interface Quiz {
  _id: string;
  title: string;
  questions: Question[];
}

export default function QuizAttemptForm({ quiz }: { quiz: Quiz }) {
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, string>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter(); // Initialize router for navigation

  const handleAnswerChange = (questionId: string, optionId: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (Object.keys(selectedAnswers).length !== quiz.questions.length) {
      toast.warning("Please answer all questions before submitting.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        quizId: quiz._id,
        answers: selectedAnswers,
      };
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
      const response = await fetch(`${baseUrl}/api/quiz/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to submit quiz.");
      }

      toast.success("Quiz submitted! Redirecting to your results...");

      // Redirect the user to the dedicated result page using the ID from the API
      router.push(`/quiz/results/${data.resultId}`);
    } catch (error: any) {
      console.error("Submission error:", error);
      toast.error(error.message);
      setIsSubmitting(false); // Re-enable button only on error
    }
  };

  // The component now only renders the quiz form.
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {quiz.questions.map((q, index) => (
        <Card
          key={q._id}
          className="bg-card text-card-foreground border-border shadow-lg"
        >
          <CardHeader>
            <CardTitle>Question {index + 1}</CardTitle>
            <p className="text-lg pt-2 text-foreground/90">{q.questionText}</p>
          </CardHeader>
          <CardContent>
            <RadioGroup
              onValueChange={(value) => handleAnswerChange(q._id, value)}
              value={selectedAnswers[q._id]}
              className="mt-2"
            >
              <div className="space-y-3">
                {q.options.map((opt) => (
                  <Label
                    key={opt._id}
                    htmlFor={`${q._id}-${opt._id}`}
                    className="flex items-center space-x-3 p-4 border rounded-md hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <RadioGroupItem
                      value={opt._id}
                      id={`${q._id}-${opt._id}`}
                    />
                    <span className="text-base font-normal">{opt.text}</span>
                  </Label>
                ))}
              </div>
            </RadioGroup>
          </CardContent>
        </Card>
      ))}
      <div className="flex justify-end pt-4">
        <Button
          type="submit"
          size="lg"
          className="min-w-48"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Submit Quiz"}
        </Button>
      </div>
    </form>
  );
}

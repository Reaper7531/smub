"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlusCircle, Trash2, X, Home, Loader2 } from "lucide-react";

// Define types for clarity
interface Room {
  id: string;
  name: string;
  code: string;
}

interface Option {
  id: string;
  text: string;
}

interface Question {
  id: string;
  question: string;
  options: Option[];
  correctAnswer: string;
  explanation: string;
}

export function QuizCreateForm() {
  const router = useRouter();
  const { user } = useUser();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userRooms, setUserRooms] = useState<Room[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchUserRooms = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
        const response = await fetch(`${baseUrl}/api/clerkuser`);
        if (!response.ok) throw new Error("Failed to fetch rooms");
        const data = await response.json();
        setUserRooms(data.createdrooms || []);
      } catch (error) {
        console.error("Error fetching rooms:", error);
        toast.error("Could not load your rooms.");
      } finally {
        setIsLoadingRooms(false);
      }
    };
    fetchUserRooms();
  }, []);

  const addQuestion = () => {
    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      question: "",
      options: [
        { id: `opt-${Date.now()}-1`, text: "" },
        { id: `opt-${Date.now()}-2`, text: "" },
      ],
      correctAnswer: "",
      explanation: "",
    };
    setQuestions([...questions, newQuestion]);
  };

  const removeQuestion = (questionId: string) =>
    setQuestions(questions.filter((q) => q.id !== questionId));
  const updateQuestion = (questionId: string, field: string, value: string) =>
    setQuestions(
      questions.map((q) => (q.id === questionId ? { ...q, [field]: value } : q))
    );
  const addOption = (questionId: string) =>
    setQuestions(
      questions.map((q) =>
        q.id === questionId
          ? {
              ...q,
              options: [...q.options, { id: `opt-${Date.now()}`, text: "" }],
            }
          : q
      )
    );
  const removeOption = (questionId: string, optionId: string) =>
    setQuestions(
      questions.map((q) =>
        q.id === questionId
          ? { ...q, options: q.options.filter((o) => o.id !== optionId) }
          : q
      )
    );
  const updateOption = (questionId: string, optionId: string, value: string) =>
    setQuestions(
      questions.map((q) =>
        q.id === questionId
          ? {
              ...q,
              options: q.options.map((o) =>
                o.id === optionId ? { ...o, text: value } : o
              ),
            }
          : q
      )
    );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const payload = {
      ...Object.fromEntries(formData.entries()),
      questions: questions,
      ownerId: user?.id,
    };

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
      const response = await fetch(`${baseUrl}/api/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Failed to create quiz.");
      toast.success("Quiz created successfully!");
      router.push(`/quiz/${result._id}`);
    } catch (error: any) {
      console.error("Failed to create quiz:", error);
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingRooms) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-lg">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-muted-foreground mt-4">Loading your rooms...</p>
      </div>
    );
  }

  if (userRooms.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-8 bg-muted rounded-lg border-2 border-dashed">
        <h3 className="text-xl font-semibold mb-2">No Rooms Found</h3>
        <p className="text-muted-foreground mb-6 max-w-md">
          You need to create a room before you can add a quiz.
        </p>
        <Button onClick={() => router.push("/rooms")}>
          <Home className="mr-2 h-4 w-4" /> Go to Rooms Page
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Form Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Quiz Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g., Introduction to JavaScript"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              name="subject"
              placeholder="e.g., Programming"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="roomId">Room</Label>
            <Select name="roomId" required>
              <SelectTrigger id="roomId">
                <SelectValue placeholder="Select a room" />
              </SelectTrigger>
              <SelectContent>
                {userRooms.map((room) => (
                  <SelectItem key={room.id} value={room.id}>
                    {room.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="difficulty">Difficulty</Label>
            <Select name="difficulty" defaultValue="medium">
              <SelectTrigger id="difficulty">
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="A brief description of the quiz..."
              rows={6}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              name="tags"
              placeholder="e.g., js, arrays, basics"
            />
          </div>
        </div>
      </div>

      {/* Questions Section */}
      <div className="space-y-4 border-t pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Questions</h3>
            <p className="text-sm text-muted-foreground">
              Add at least one question to create the quiz.
            </p>
          </div>
          <Button
            type="button"
            onClick={addQuestion}
            variant="outline"
            size="sm"
          >
            <PlusCircle className="mr-2 h-4 w-4" /> Add Question
          </Button>
        </div>
        {questions.length === 0 ? (
          <div className="text-center py-12 bg-muted rounded-lg border-2 border-dashed border-border">
            <p className="text-muted-foreground mb-4">No questions added yet</p>
            <Button type="button" onClick={addQuestion} variant="outline">
              <PlusCircle className="mr-2 h-4 w-4" /> Add Your First Question
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {questions.map((q, qIndex) => (
              <div
                key={q.id}
                className="border border-border rounded-lg p-6 space-y-4 bg-card shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <Label className="text-base font-semibold">
                    Question {qIndex + 1}
                  </Label>
                  <Button
                    type="button"
                    onClick={() => removeQuestion(q.id)}
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`question-${q.id}`}>Question Text</Label>
                  <Textarea
                    id={`question-${q.id}`}
                    value={q.question}
                    onChange={(e) =>
                      updateQuestion(q.id, "question", e.target.value)
                    }
                    placeholder="Enter your question here..."
                    rows={3}
                    required
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Answer Options</Label>
                    <Button
                      type="button"
                      onClick={() => addOption(q.id)}
                      variant="outline"
                      size="sm"
                    >
                      <PlusCircle className="mr-2 h-3 w-3" /> Add Option
                    </Button>
                  </div>
                  {q.options.map((opt, optIndex) => (
                    <div key={opt.id} className="flex items-start gap-2">
                      <div className="flex items-center h-10">
                        <span className="text-sm font-medium text-muted-foreground w-6">
                          {String.fromCharCode(65 + optIndex)}.
                        </span>
                      </div>
                      <Input
                        value={opt.text}
                        onChange={(e) =>
                          updateOption(q.id, opt.id, e.target.value)
                        }
                        placeholder={`Option ${String.fromCharCode(
                          65 + optIndex
                        )}`}
                        required
                      />
                      {q.options.length > 2 && (
                        <Button
                          type="button"
                          onClick={() => removeOption(q.id, opt.id)}
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`correct-${q.id}`}>Correct Answer</Label>
                  <Select
                    value={q.correctAnswer}
                    onValueChange={(value) =>
                      updateQuestion(q.id, "correctAnswer", value)
                    }
                    required
                  >
                    <SelectTrigger id={`correct-${q.id}`}>
                      <SelectValue placeholder="Select the correct answer" />
                    </SelectTrigger>
                    <SelectContent>
                      {q.options.map(
                        (opt, idx) =>
                          opt.text && (
                            <SelectItem key={opt.id} value={opt.id}>
                              {String.fromCharCode(65 + idx)}. {opt.text}
                            </SelectItem>
                          )
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`explanation-${q.id}`}>
                    Explanation (Optional)
                  </Label>
                  <Textarea
                    id={`explanation-${q.id}`}
                    value={q.explanation}
                    onChange={(e) =>
                      updateQuestion(q.id, "explanation", e.target.value)
                    }
                    placeholder="Explain why this is the correct answer..."
                    rows={2}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="flex justify-end border-t pt-6">
        <Button
          type="submit"
          className="min-w-40"
          disabled={isSubmitting || questions.length === 0}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...
            </>
          ) : (
            <>
              <PlusCircle className="mr-2 h-4 w-4" /> Create Quiz
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

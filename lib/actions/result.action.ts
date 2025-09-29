"use server";

import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import connectDB from "@/lib/connectDB";
import Result, { IResult, IResultItem } from "@/models/result.model";
import User from "@/models/user.model";
import Quiz from "@/models/quiz.model";
import { Types } from "mongoose";

// --- TYPE DEFINITIONS for Lean Objects ---

// This type represents the plain object returned by the user query.
type LeanUser = {
  _id: Types.ObjectId;
};

// This type represents the result object after populating the quiz title.
type LeanResult = Omit<
  IResult,
  "quizId" | "_id" | "createdAt" | "updatedAt"
> & {
  _id: Types.ObjectId;
  createdAt: Date;
  quizId: { title: string } | null;
};

// This type represents the original quiz object with just the questions and options.
type LeanQuizWithOptions = {
  questions: Array<{
    _id: Types.ObjectId;
    options: Array<{
      _id: Types.ObjectId;
      text: string;
    }>;
  }>;
};

// The shape of the final data returned to the client.
export type DetailedResult = {
  _id: string;
  quizTitle: string;
  score: number;
  totalQuestions: number;
  createdAt: string;
  results: Array<{
    questionId: string;
    questionText: string;
    selectedOptionId: string;
    correctOptionId: string;
    isCorrect: boolean;
    explanation?: string;
    options: Array<{ _id: string; text: string }>;
  }>;
};

// --- SERVER ACTION ---
export async function getResultDetailsById(
  resultId: string
): Promise<DetailedResult | null> {
  const { userId: clerkId } = await auth();
  if (!clerkId) return null;

  if (!Types.ObjectId.isValid(resultId)) {
    return null;
  }

  await connectDB();

  // Use the LeanUser type
  const user = (await User.findOne({ clerkId })
    .select("_id")
    .lean()) as LeanUser | null;
  if (!user) return null;

  // Use the LeanResult type with a double assertion
  const result = (await Result.findOne({ _id: resultId, userId: user._id })
    .populate<{ quizId: { title: string } }>({
      path: "quizId",
      model: Quiz,
      select: "title",
    })
    .lean()) as unknown as LeanResult | null;

  if (!result) return null;

  // Use the LeanQuizWithOptions type with a double assertion
  const originalQuiz = (await Quiz.findById(result.quizId)
    .select("questions")
    .lean()) as LeanQuizWithOptions | null;
  if (!originalQuiz) return null;

  const questionOptionsMap = new Map<
    string,
    Array<{ _id: string; text: string }>
  >();

  originalQuiz.questions.forEach((q) => {
    questionOptionsMap.set(
      q._id.toString(),
      q.options.map((opt) => ({
        _id: opt._id.toString(),
        text: opt.text,
      }))
    );
  });

  const formattedResult: DetailedResult = {
    _id: result._id.toString(),
    quizTitle: result.quizId?.title || "Deleted Quiz",
    score: result.score,
    totalQuestions: result.totalQuestions,
    createdAt: new Date(result.createdAt).toLocaleString("en-US", {
      dateStyle: "long",
      timeStyle: "short",
    }),
    results: result.results.map((res: IResultItem) => ({
      questionId: res.questionId.toString(),
      questionText: res.questionText,
      selectedOptionId: res.selectedOptionId.toString(),
      correctOptionId: res.correctOptionId.toString(),
      isCorrect: res.isCorrect,
      explanation: res.explanation,
      options: questionOptionsMap.get(res.questionId.toString()) || [],
    })),
  };

  return formattedResult;
}

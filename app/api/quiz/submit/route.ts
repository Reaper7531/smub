import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectDB from "@/lib/connectDB";
import Quiz from "@/models/quiz.model";
import Result from "@/models/result.model";
import User from "@/models/user.model";
import mongoose, { Types } from "mongoose";
import { IQuiz } from "@/types/quiz";

// (Type definitions remain the same)
interface SubmitRequestBody {
  quizId: string;
  answers: Record<string, string>;
}
type LeanQuiz = Omit<IQuiz, "_id" | "questions"> & {
  _id: Types.ObjectId;
  questions: Array<{
    _id: Types.ObjectId;
    questionText: string;
    options: Array<{ _id: Types.ObjectId; text: string }>;
    correctAnswer: Types.ObjectId;
    explanation?: string;
  }>;
};

export async function POST(req: Request) {
  try {
    await connectDB();
    // FIX: The auth() helper is synchronous and does not need 'await'
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ clerkId }).select("_id");
    if (!user) {
      return NextResponse.json(
        { message: "User not found in database." },
        { status: 404 }
      );
    }

    const body: SubmitRequestBody = await req.json();
    const { quizId, answers } = body;

    if (!quizId || !answers || typeof answers !== "object") {
      return NextResponse.json(
        { message: "Missing quiz ID or answers." },
        { status: 400 }
      );
    }

    const quiz = (await Quiz.findById(quizId).lean()) as LeanQuiz | null;
    if (!quiz) {
      return NextResponse.json({ message: "Quiz not found." }, { status: 404 });
    }

    let score = 0;
    const resultsForDb = [];

    for (const question of quiz.questions) {
      const questionIdStr = question._id.toString();
      const correctOptionIdStr = question.correctAnswer.toString();
      const selectedOptionId = answers[questionIdStr] || null;
      const isCorrect = selectedOptionId === correctOptionIdStr;

      if (isCorrect) {
        score++;
      }

      if (selectedOptionId) {
        resultsForDb.push({
          questionId: question._id,
          questionText: question.questionText,
          selectedOptionId: new mongoose.Types.ObjectId(selectedOptionId),
          correctOptionId: question.correctAnswer,
          isCorrect: isCorrect,
          explanation: question.explanation,
        });
      }
    }

    const newResult = new Result({
      quizId: quiz._id,
      userId: user._id,
      score: score,
      totalQuestions: quiz.questions.length,
      results: resultsForDb,
    });

    await newResult.save();

    // This correctly returns only the ID needed for redirection
    return NextResponse.json(
      { resultId: newResult._id.toString() },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error submitting quiz:", error);
    return NextResponse.json(
      { message: "An internal server error occurred." },
      { status: 500 }
    );
  }
}

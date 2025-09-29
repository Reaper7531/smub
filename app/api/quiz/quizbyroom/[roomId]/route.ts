import { NextResponse } from "next/server";
import connectDB from "@/lib/connectDB";
import Quiz from "@/models/quiz.model";
import { auth } from "@clerk/nextjs/server";

export async function GET(
  request: Request,
  { params }: { params: { roomId: string } }
) {
  try {
    // FIX: The auth() helper is synchronous and should not be awaited.
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { roomId } = await params;

    if (!roomId) {
      return NextResponse.json(
        { message: "Room ID is required." },
        { status: 400 }
      );
    }

    // Fetch quizzes that are part of the specified room
    const quizzes = await Quiz.find({ roomId })
      .select("title description difficulty questions")
      .lean();

    // Format the data for the client
    const formattedQuizzes = quizzes.map((quiz) => ({
      id: quiz._id.toString(),
      title: quiz.title,
      description: quiz.description,
      questions: quiz.questions.length,
      difficulty:
        quiz.difficulty.charAt(0).toUpperCase() + quiz.difficulty.slice(1),
    }));

    return NextResponse.json(formattedQuizzes, { status: 200 });
  } catch (error) {
    console.error("Error fetching quizzes for room:", error);
    return NextResponse.json(
      { message: "An internal server error occurred." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectDB from "@/lib/connectDB";
import Quiz from "@/models/quiz.model";
import User from "@/models/user.model";
import Room from "@/models/room.model";
import mongoose from "mongoose";

export async function POST(req: Request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth(); // Clerk's user ID
    const body = await req.json();

    // 1. Authenticate the user
    if (!clerkId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ clerkId: clerkId }).select("_id");
    if (!user) {
      return NextResponse.json(
        { message: "Authenticated user not found in database." },
        { status: 404 }
      );
    }

    // 2. Validate incoming data
    const { title, subject, roomId, difficulty, questions, tags } = body;
    if (
      !title ||
      !subject ||
      !roomId ||
      !difficulty ||
      !questions ||
      !Array.isArray(questions) ||
      questions.length === 0
    ) {
      return NextResponse.json(
        { message: "Missing required fields." },
        { status: 400 }
      );
    }

    // 3. Transform front-end question state into a schema-compliant structure
    const transformedQuestions = questions.map((q: any) => {
      const optionsWithIds = q.options.map((opt: any) => ({
        _id: new mongoose.Types.ObjectId(),
        text: opt.text,
      }));

      const correctOptionObject = q.options.find(
        (opt: any) => opt.id === q.correctAnswer
      );
      if (!correctOptionObject) {
        throw new Error(
          `Correct answer for question "${q.question}" could not be resolved.`
        );
      }

      const correctMongoOption = optionsWithIds.find(
        (opt: { _id: mongoose.Types.ObjectId; text: string }) =>
          opt.text === correctOptionObject.text
      );
      if (!correctMongoOption) {
        throw new Error(
          `A mismatch occurred while processing answers for question "${q.question}".`
        );
      }

      return {
        questionText: q.question,
        options: optionsWithIds,
        correctAnswer: correctMongoOption._id,
        explanation: q.explanation,
      };
    });

    // 4. Create the new quiz document
    const newQuiz = new Quiz({
      ...body,
      ownerId: user._id,
      questions: transformedQuestions,
      tags: tags ? tags.split(",").map((tag: string) => tag.trim()) : [],
    });

    await newQuiz.save();

    // 5. Find the room and add the quiz to it
    const roomToUpdate = await Room.findById(roomId);
    if (!roomToUpdate) {
      console.error(
        `Quiz ${newQuiz._id} created, but room ${roomId} not found.`
      );
      return NextResponse.json(
        {
          message: `Quiz created, but failed to add to room as room was not found.`,
        },
        { status: 404 }
      );
    }

    // --- FIX IS HERE ---
    // Check if the quizzes array exists. If not, initialize it.
    if (!Array.isArray(roomToUpdate.quizzes)) {
      roomToUpdate.quizzes = [];
    }

    // Now it is safe to push to the array.
    roomToUpdate.quizzes.push(newQuiz._id);
    await roomToUpdate.save();

    // 6. Return a success response
    return NextResponse.json(newQuiz, { status: 201 });
  } catch (error: any) {
    console.error("Error creating quiz:", error);
    if (error.name === "ValidationError") {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { message: error.message || "An internal server error occurred." },
      { status: 500 }
    );
  }
}

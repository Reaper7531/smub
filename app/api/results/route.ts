import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectDB from "@/lib/connectDB";
import Result, { IResult } from "@/models/result.model";
import User from "@/models/user.model";
import Quiz from "@/models/quiz.model";
import { Types } from "mongoose";

// Define a more specific type for the result of the lean query with population
type LeanResult = Omit<IResult, "quizId" | "_id"> & {
  _id: Types.ObjectId;
  quizId: {
    _id: Types.ObjectId;
    title: string;
  } | null; // quizId can be null if the quiz was deleted
};

export async function GET() {
  try {
    await connectDB();
    // The auth() helper from @clerk/nextjs/server is synchronous
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Find the user in your database to get their MongoDB _id
    const user = await User.findOne({ clerkId }).select("_id");
    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    // Find all results and use a double type assertion to handle the complex Mongoose type
    const results = (await Result.find({ userId: user._id })
      .populate({
        path: "quizId",
        model: Quiz,
        select: "title",
      })
      .sort({ createdAt: -1 })
      .lean()) as unknown as LeanResult[];

    // Format the data into the structure your component expects
    const formattedResults = results.map((result) => {
      // Handle case where a quiz might have been deleted
      const quizTitle = result.quizId?.title || "Deleted Quiz";

      return {
        id: result._id.toString(),
        quizTitle: quizTitle,
        score: `${Math.round((result.score / result.totalQuestions) * 100)}%`,
        dateAttempted: new Date(result.createdAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      };
    });

    return NextResponse.json(formattedResults, { status: 200 });
  } catch (error) {
    console.error("Error fetching results:", error);
    return NextResponse.json(
      { message: "An internal server error occurred." },
      { status: 500 }
    );
  }
}

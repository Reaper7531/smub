import React from "react";
import { notFound } from "next/navigation";
import connectDB from "@/lib/connectDB";
import Quiz from "@/models/quiz.model";
import QuizAttemptForm from "@/components/shared/QuizAttemptForm";
import { IQuiz } from "@/types/quiz";

// Helper function to serialize the quiz data
const serializeQuizData = (
  quizDoc: any
): Omit<IQuiz, "questions"> & { questions: any[]; _id: string } => {
  const quiz = JSON.parse(JSON.stringify(quizDoc));

  // Important: Remove correct answers before sending to the client
  const questionsForClient = quiz.questions.map((q: any) => {
    const { correctAnswer, ...questionData } = q;
    return {
      ...questionData,
      options: q.options.map((opt: any) => ({
        _id: opt._id,
        text: opt.text,
      })),
    };
  });

  // Ensure _id is present and is a string
  return { ...quiz, _id: String(quiz._id), questions: questionsForClient };
};

async function Page({ params }: { params: { id: string } }) {
  let quizData;

  try {
    await connectDB();

    // Validate the ID format to prevent database errors
    if (!params.id.match(/^[0-9a-fA-F]{24}$/)) {
      notFound();
    }

    const quiz = await Quiz.findById(params.id).lean();
    if (!quiz) {
      notFound();
    }

    // Serialize the data and remove sensitive information
    quizData = serializeQuizData(quiz);
  } catch (error) {
    console.error("Error fetching quiz:", error);
    notFound();
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-card rounded-lg shadow-lg overflow-hidden mb-8 border border-border p-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {quizData.title}
          </h1>
          <p className="text-lg text-muted-foreground mb-4">
            {quizData.subject}
          </p>
          <p className="text-foreground/80">{quizData.description}</p>
        </div>

        {/* Render the interactive client component with the quiz data */}
        <QuizAttemptForm quiz={quizData} />
      </div>
    </div>
  );
}

export default Page;

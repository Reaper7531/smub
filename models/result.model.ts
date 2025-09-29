import { Schema, model, models, Document, Types } from "mongoose";

// Interface for a single answer's result within the detailed breakdown
export interface IResultItem extends Document {
  questionId: Types.ObjectId;
  questionText: string;
  selectedOptionId: Types.ObjectId;
  correctOptionId: Types.ObjectId;
  isCorrect: boolean;
  explanation?: string;
}

// Interface for the main Result document
export interface IResult extends Document {
  quizId: Types.ObjectId; // Reference to the Quiz
  userId: Types.ObjectId; // Reference to the User who took the quiz
  score: number;
  totalQuestions: number;
  results: IResultItem[];
  createdAt: Date;
  updatedAt: Date;
}

// Schema for the detailed result of a single question
const ResultItemSchema = new Schema<IResultItem>(
  {
    questionId: {
      type: Schema.Types.ObjectId,
      ref: "Question", // Although it's a sub-doc, this clarifies intent
      required: true,
    },
    questionText: {
      type: String,
      required: true,
    },
    selectedOptionId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    correctOptionId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    },
    explanation: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
); // No need for separate _id on each result item

// Main schema for the entire quiz result
const ResultSchema = new Schema<IResult>(
  {
    quizId: {
      type: Schema.Types.ObjectId,
      ref: "Quiz",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    score: {
      type: Number,
      required: true,
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    results: {
      type: [ResultItemSchema],
      required: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

const Result = models.Result || model<IResult>("Result", ResultSchema);

export default Result;

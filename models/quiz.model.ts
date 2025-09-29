import { IOption, IQuestion, IQuiz } from "@/types/quiz";
import { Schema, model, models, Document } from "mongoose";

const OptionSchema = new Schema<IOption>({
  text: {
    type: String,
    required: [true, "Option text is required."],
    trim: true,
  },
});

const QuestionSchema = new Schema<IQuestion>({
  questionText: {
    type: String,
    required: [true, "Question text is required."],
    trim: true,
  },
  options: {
    type: [OptionSchema],
    required: true,
    validate: [
      (val: IOption[]) => val.length >= 2,
      "Each question must have at least two options.",
    ],
  },
  correctAnswer: {
    type: Schema.Types.ObjectId,
    ref: "Option",
    required: [true, "A correct answer must be specified."],
  },
  explanation: {
    type: String,
    trim: true,
  },
});

const QuizSchema = new Schema<IQuiz>(
  {
    title: {
      type: String,
      required: [true, "Quiz title is required."],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, "Quiz subject is required."],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: [true, "Difficulty level is required."],
      default: "medium",
    },
    tags: {
      type: [String],

      set: (tags: string[]) => tags.map((tag) => tag.trim().toLowerCase()),
    },
    roomId: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: [true, "A room ID must be associated with the quiz."],
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "An owner ID must be associated with the quiz."],
    },
    questions: {
      type: [QuestionSchema],
      required: true,
      validate: [
        (val: IQuestion[]) => val.length >= 1,
        "A quiz must have at least one question.",
      ],
    },
  },
  {
    timestamps: true,
  }
);

const Quiz = models.Quiz || model<IQuiz>("Quiz", QuizSchema);

export default Quiz;

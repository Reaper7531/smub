export interface IOption extends Document {
  text: string;
}

// Interface for a single Question document
export interface IQuestion extends Document {
  questionText: string;
  options: IOption[];
  correctAnswer: Schema.Types.ObjectId;
  explanation?: string;
}

// Interface for the main Quiz document
export interface IQuiz extends Document {
  title: string;
  subject: string;
  description?: string;
  difficulty: "easy" | "medium" | "hard";
  tags?: string[];
  roomId: Schema.Types.ObjectId;
  ownerId: Schema.Types.ObjectId;
  questions: IQuestion[];
  createdAt: Date;
  updatedAt: Date;
}

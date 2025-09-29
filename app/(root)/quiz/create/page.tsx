import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { QuizCreateForm } from "@/components/shared/QuizCreateForm";

export default function QuizCreatePage() {
  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <header className="max-w-5xl mx-auto mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-primary text-balance">
          Create a New Quiz
        </h1>
        <p className="text-muted-foreground mt-2 text-pretty">
          Define quiz details, choose its room, and set availability, timing,
          and visibility options.
        </p>
      </header>

      <main className="max-w-5xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Quiz Details</CardTitle>
            <CardDescription>
              Fill in the quiz information and settings below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <QuizCreateForm />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

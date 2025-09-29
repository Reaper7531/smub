import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MyQuizzes from "@/components/shared/MyQuizzes";
import CreateQuizCard from "@/components/shared/CreateQuizCard";

export default function QuizPage() {
  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <header className="mb-8 pb-4 border-b">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-primary">
            Quiz Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage your quizzes, create new ones, and track your progress.
          </p>
        </header>

        {/* Main Content Grid */}
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: My Quizzes Section */}
          <section className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Quizzes You've Created</CardTitle>
                <CardDescription>
                  Here are the quizzes you have authored. You can edit them or
                  view their stats.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <MyQuizzes />
              </CardContent>
            </Card>
          </section>

          {/* Right Column: Actions */}
          <aside className="space-y-6">
            <CreateQuizCard />
            {/* You can add more cards here in the future, like "Overall Stats" or "Recent Activity" */}
          </aside>
        </main>
      </div>
    </div>
  );
}

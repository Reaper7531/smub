import Link from "next/link";
import { RoomCreateForm } from "@/components/shared/RoomCreateForm";

type PageProps = {
  searchParams?: {
    name?: string;
  };
};

export default async function Page(props: {
  searchParams?: Promise<{
    name?: string;
    page?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const defaultName = searchParams?.name || "";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-12">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
              Create a Room
            </h1>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">
              Fill in the details below to create a new room.
            </p>
          </div>

          <Link
            href="/rooms"
            className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
            aria-label="Back to rooms"
          >
            Back to Rooms
          </Link>
        </div>

        <RoomCreateForm defaultName={defaultName} />
      </div>
    </main>
  );
}

import { Hero } from "@/components/shared/Hero";
import { SignedIn } from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="flex flex-col">
      <Hero />
    </div>
  );
}

import Navbar from "@/components/shared/Navbar";
import { Toaster } from "@/components/ui/sonner";
import { ReactNode } from "react";

function layout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />

      <div className="w-full flex flex-col min-h-screen ">
        {children}
        <Toaster richColors position="top-center" />
      </div>
    </>
  );
}

export default layout;

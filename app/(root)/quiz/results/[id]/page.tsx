import React from "react";
import { notFound } from "next/navigation";
import QuizResultDetails from "@/components/shared/QuizResultDetails";
import { getResultDetailsById } from "@/lib/actions/result.action";

export default async function Page({ params }: { params: { id: string } }) {
  const { id } = await params;
  const resultDetails = await getResultDetailsById(id);

  if (!resultDetails) {
    notFound();
  }

  return (
    <div className="w-full flex justify-center">
      <div className="w-[80%]">
        <QuizResultDetails result={resultDetails} />
      </div>
    </div>
  );
}

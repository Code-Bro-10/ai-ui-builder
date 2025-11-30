"use client";
import { useState } from "react";
import ChatBox from "@/components/ChatBox";
import Preview from "@/components/Preview";

export default function Home() {
  const [ui, setUI] = useState(null);

  return (
    <main className="flex h-screen">
      <div className="w-1/3 border-r p-4">
        <ChatBox onGenerate={setUI} />
      </div>

      <div className="w-2/3 bg-black text-white">
        <Preview ui={ui} />
      </div>
    </main>
  );
}

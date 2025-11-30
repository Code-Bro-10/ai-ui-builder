"use client";

import { useState } from "react";

export default function ChatBox({ onGenerate }: any) {
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    if (!msg.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });

      if (!res.ok) {
        const err = await res.json();
        setError(err.error || "Something went wrong.");
        setLoading(false);
        return;
      }

      const data = await res.json();
      onGenerate(data);
    } catch (e: any) {
      console.log("Client Fetch Error:", e);
      setError("Failed to connect to AI server.");
    }

    setLoading(false);
  }

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-xl font-bold mb-4">Talk to your Website</h2>

      <textarea
        value={msg}
        onChange={(e) => setMsg(e.target.value)}
        className="border p-2 flex-grow"
        placeholder="Describe your website..."
      />

      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

      <button
        onClick={handleGenerate}
        disabled={loading}
        className="bg-black text-white p-2 mt-2 disabled:bg-gray-600"
      >
        {loading ? "Generating..." : "Generate UI"}
      </button>
    </div>
  );
}

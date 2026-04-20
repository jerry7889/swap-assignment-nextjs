"use client";

import { useState } from "react";
import CreateSwapForm from "@/components/CreateSwapForm";
import SwapList from "@/components/SwapList";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Token Swap Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          TKNA ↔ TKNB swap service frontend
        </p>
      </div>
      <div className="space-y-6">
        <CreateSwapForm onCreated={() => setRefreshKey((k) => k + 1)} />
        <SwapList refreshKey={refreshKey} />
      </div>
    </main>
  );
}

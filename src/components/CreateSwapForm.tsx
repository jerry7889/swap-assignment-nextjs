"use client";

import { useState } from "react";
import { createSwap } from "@/lib/api";
import type { Swap } from "@/lib/types";

export default function CreateSwapForm({
  onCreated,
}: {
  onCreated?: (swap: Swap) => void;
}) {
  const [form, setForm] = useState({
    senderAddress: "",
    receiverAddress: "",
    fromToken: "TKNA" as "TKNA" | "TKNB",
    toToken: "TKNB" as "TKNA" | "TKNB",
    fromAmount: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Swap | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const swap = await createSwap(form);
      setResult(swap);
      onCreated?.(swap);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create swap");
    } finally {
      setLoading(false);
    }
  };

  const handleFromTokenChange = (token: "TKNA" | "TKNB") => {
    setForm((prev) => ({
      ...prev,
      fromToken: token,
      toToken: token === "TKNA" ? "TKNB" : "TKNA",
    }));
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <h2 className="mb-4 text-lg font-semibold">Create Swap</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-400">
              Sender Address
            </label>
            <input
              type="text"
              placeholder="0x..."
              value={form.senderAddress}
              onChange={(e) =>
                setForm((p) => ({ ...p, senderAddress: e.target.value }))
              }
              required
              pattern="^0x[a-fA-F0-9]{40}$"
              className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm font-mono focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-400">
              Receiver Address
            </label>
            <input
              type="text"
              placeholder="0x..."
              value={form.receiverAddress}
              onChange={(e) =>
                setForm((p) => ({ ...p, receiverAddress: e.target.value }))
              }
              required
              pattern="^0x[a-fA-F0-9]{40}$"
              className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm font-mono focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-400">
              From Token
            </label>
            <select
              value={form.fromToken}
              onChange={(e) =>
                handleFromTokenChange(e.target.value as "TKNA" | "TKNB")
              }
              className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800"
            >
              <option value="TKNA">TKNA</option>
              <option value="TKNB">TKNB</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-400">
              To Token
            </label>
            <select
              value={form.toToken}
              disabled
              className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
            >
              <option value="TKNA">TKNA</option>
              <option value="TKNB">TKNB</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-400">
              Amount (wei)
            </label>
            <input
              type="text"
              placeholder="1000000000000000000"
              value={form.fromAmount}
              onChange={(e) =>
                setForm((p) => ({ ...p, fromAmount: e.target.value }))
              }
              required
              pattern="^[1-9]\d*$"
              className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm font-mono focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Swap"}
        </button>
      </form>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-4 rounded-lg bg-green-50 p-3 text-sm dark:bg-green-900/20">
          <p className="font-medium text-green-700 dark:text-green-400">
            Swap created!
          </p>
          <p className="mt-1 font-mono text-xs text-green-600 dark:text-green-500">
            ID: {result.id}
          </p>
          <p className="text-xs text-green-600 dark:text-green-500">
            Status: {result.status} | Expires:{" "}
            {new Date(result.expiresAt).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { getSwap } from "@/lib/api";
import type { Swap } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";

export default function SwapDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [swap, setSwap] = useState<Swap | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchSwap = async () => {
      try {
        const data = await getSwap(id);
        if (active) setSwap(data);
      } catch (err) {
        if (active)
          setError(err instanceof Error ? err.message : "Failed to load swap");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchSwap();
    const interval = setInterval(fetchSwap, 3000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [id]);

  const formatAmount = (wei: string) => {
    const num = BigInt(wei);
    const eth = Number(num) / 1e18;
    return `${eth.toFixed(4)} (${wei} wei)`;
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-gray-500">Loading...</p>
      </main>
    );
  }

  if (error || !swap) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-red-500">{error || "Swap not found"}</p>
        <Link href="/" className="mt-4 inline-block text-blue-600 hover:underline">
          Back to dashboard
        </Link>
      </main>
    );
  }

  const rows: [string, React.ReactNode][] = [
    ["ID", <span key="id" className="font-mono text-xs">{swap.id}</span>],
    ["Status", <StatusBadge key="status" status={swap.status} />],
    ["From", `${formatAmount(swap.fromAmount)} ${swap.fromToken}`],
    [
      "To",
      swap.toAmount
        ? `${formatAmount(swap.toAmount)} ${swap.toToken}`
        : `${swap.toToken} (pending)`,
    ],
    ["Exchange Rate", swap.exchangeRate?.toString() ?? "-"],
    ["Sender", <span key="sender" className="font-mono text-xs break-all">{swap.senderAddress}</span>],
    ["Receiver", <span key="receiver" className="font-mono text-xs break-all">{swap.receiverAddress}</span>],
    [
      "Deposit Tx",
      swap.depositTxHash ? (
        <span key="dtx" className="font-mono text-xs break-all">{swap.depositTxHash}</span>
      ) : (
        "-"
      ),
    ],
    [
      "Withdraw Tx",
      swap.withdrawTxHash ? (
        <span key="wtx" className="font-mono text-xs break-all">{swap.withdrawTxHash}</span>
      ) : (
        "-"
      ),
    ],
    ["Deposit Block", swap.depositBlock?.toString() ?? "-"],
    ["Retry Count", swap.retryCount.toString()],
    ["Error", swap.errorMessage ?? "-"],
    ["Expires", new Date(swap.expiresAt).toLocaleString()],
    ["Created", new Date(swap.createdAt).toLocaleString()],
    ["Updated", new Date(swap.updatedAt).toLocaleString()],
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/"
        className="mb-4 inline-block text-sm text-blue-600 hover:underline dark:text-blue-400"
      >
        ← Back to dashboard
      </Link>
      <h1 className="mb-6 text-xl font-bold">Swap Detail</h1>
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <table className="w-full text-sm">
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {rows.map(([label, value]) => (
              <tr key={label}>
                <td className="px-4 py-3 font-medium text-gray-500 dark:text-gray-400 w-40">
                  {label}
                </td>
                <td className="px-4 py-3">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-gray-400">Auto-refreshing every 3s</p>
    </main>
  );
}

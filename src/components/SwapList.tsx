"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { listSwaps } from "@/lib/api";
import type { Swap, SwapListResponse, SwapStatus } from "@/lib/types";
import StatusBadge from "./StatusBadge";

export default function SwapList({ refreshKey }: { refreshKey?: number }) {
  const [data, setData] = useState<SwapListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [tokenFilter, setTokenFilter] = useState<string>("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listSwaps({
        page,
        limit: 10,
        status: statusFilter || undefined,
        fromToken: tokenFilter || undefined,
      });
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, tokenFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshKey]);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const statuses: SwapStatus[] = [
    "PENDING",
    "DEPOSIT_DETECTED",
    "WITHDRAWING",
    "COMPLETED",
    "FAILED",
    "EXPIRED",
  ];

  const formatAmount = (wei: string) => {
    const num = BigInt(wei);
    const eth = Number(num) / 1e18;
    return eth.toFixed(4);
  };

  const shortenAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4 dark:border-gray-700">
        <h2 className="text-lg font-semibold">Swaps</h2>
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 bg-gray-50 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800"
          >
            <option value="">All Status</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={tokenFilter}
            onChange={(e) => {
              setTokenFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 bg-gray-50 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800"
          >
            <option value="">All Tokens</option>
            <option value="TKNA">TKNA</option>
            <option value="TKNB">TKNB</option>
          </select>
          <button
            onClick={fetchData}
            className="rounded-lg border border-gray-300 px-2 py-1 text-sm hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading && !data ? (
        <div className="p-8 text-center text-sm text-gray-500">Loading...</div>
      ) : !data || data.data.length === 0 ? (
        <div className="p-8 text-center text-sm text-gray-500">
          No swaps found
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500 dark:border-gray-700 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Pair</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Sender</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {data.data.map((swap: Swap) => (
                  <tr
                    key={swap.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/swap/${swap.id}`}
                        className="font-mono text-xs text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {swap.id.slice(0, 8)}...
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={swap.status} />
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {swap.fromToken} → {swap.toToken}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {formatAmount(swap.fromAmount)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {shortenAddress(swap.senderAddress)}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(swap.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 dark:border-gray-700">
              <span className="text-xs text-gray-500">
                Page {data.page} of {data.totalPages} ({data.total} total)
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-lg border border-gray-300 px-3 py-1 text-sm disabled:opacity-50 dark:border-gray-600"
                >
                  Prev
                </button>
                <button
                  onClick={() =>
                    setPage((p) => Math.min(data.totalPages, p + 1))
                  }
                  disabled={page >= data.totalPages}
                  className="rounded-lg border border-gray-300 px-3 py-1 text-sm disabled:opacity-50 dark:border-gray-600"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

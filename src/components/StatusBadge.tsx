import type { SwapStatus } from "@/lib/types";

const statusStyles: Record<SwapStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  DEPOSIT_DETECTED: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  WITHDRAWING: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  COMPLETED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  FAILED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  EXPIRED: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400",
};

export default function StatusBadge({ status }: { status: SwapStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[status] || ""}`}
    >
      {status}
    </span>
  );
}

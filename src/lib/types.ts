export type SwapStatus =
  | "PENDING"
  | "EXPIRED"
  | "DEPOSIT_DETECTED"
  | "WITHDRAWING"
  | "COMPLETED"
  | "FAILED";

export interface Swap {
  id: string;
  status: SwapStatus;
  fromToken: string;
  toToken: string;
  fromAmount: string;
  toAmount: string | null;
  exchangeRate: number | null;
  senderAddress: string;
  receiverAddress: string;
  depositTxHash: string | null;
  withdrawTxHash: string | null;
  depositBlock: number | null;
  errorMessage: string | null;
  retryCount: number;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface SwapListResponse {
  data: Swap[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateSwapRequest {
  senderAddress: string;
  receiverAddress: string;
  fromToken: "TKNA" | "TKNB";
  toToken: "TKNA" | "TKNB";
  fromAmount: string;
}

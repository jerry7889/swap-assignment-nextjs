import { Swap, SwapListResponse, CreateSwapRequest } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `API error: ${res.status}`);
  }
  return res.json();
}

export function createSwap(data: CreateSwapRequest) {
  return request<Swap>("/swap", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getSwap(id: string) {
  return request<Swap>(`/swap/${id}`, { cache: "no-store" });
}

export function listSwaps(params?: {
  page?: number;
  limit?: number;
  status?: string;
  fromToken?: string;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.status) searchParams.set("status", params.status);
  if (params?.fromToken) searchParams.set("fromToken", params.fromToken);
  const qs = searchParams.toString();
  return request<SwapListResponse>(`/swap${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
}

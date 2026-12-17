"use client";

import { getProKey } from "@/lib/storage";

export class ClientError extends Error {
  status: number;
  resetsAt?: string;

  constructor(message: string, status: number, resetsAt?: string) {
    super(message);
    this.name = "ClientError";
    this.status = status;
    this.resetsAt = resetsAt;
  }
}

async function send(path: string, init: RequestInit): Promise<unknown> {
  const headers = new Headers(init.headers);
  const key = getProKey();
  if (key) headers.set("x-barta-key", key);
  const response = await fetch(path, { ...init, headers, cache: "no-store" });
  const data = (await response.json().catch(() => null)) as { error?: string; resetsAt?: string } | null;
  if (!response.ok) {
    throw new ClientError(data?.error || "Something went wrong. Try again.", response.status, data?.resetsAt);
  }
  return data;
}

export function postJson<T>(path: string, body: unknown): Promise<T> {
  return send(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }) as Promise<T>;
}

export function getJson<T>(path: string): Promise<T> {
  return send(path, { method: "GET" }) as Promise<T>;
}

export function postForm<T>(path: string, body: FormData): Promise<T> {
  return send(path, { method: "POST", body }) as Promise<T>;
}

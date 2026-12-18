import { Redis } from "@upstash/redis";

export type CounterStore = {
  incr(key: string, ttlSec: number): Promise<number>;
  decr(key: string): Promise<number>;
  get(key: string): Promise<number>;
};

type Bucket = { n: number; exp: number };

export function createMemoryCounterStore(now: () => number = Date.now): CounterStore {
  const buckets = new Map<string, Bucket>();
  return {
    async incr(key, ttlSec) {
      const time = now();
      const current = buckets.get(key);
      if (!current || current.exp <= time) {
        buckets.set(key, { n: 1, exp: time + ttlSec * 1000 });
        return 1;
      }
      current.n += 1;
      return current.n;
    },
    async decr(key) {
      const current = buckets.get(key);
      if (!current || current.exp <= now()) return 0;
      current.n = Math.max(0, current.n - 1);
      return current.n;
    },
    async get(key) {
      const current = buckets.get(key);
      if (!current || current.exp <= now()) return 0;
      return current.n;
    },
  };
}

let memorySingleton: CounterStore | null = null;
let redisWarned = false;

export function resetLimitStateForTests(): void {
  memorySingleton = null;
  redisWarned = false;
}

function upstashStore(): CounterStore | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  const redis = new Redis({ url, token });
  return {
    async incr(key, ttlSec) {
      const count = Number(await redis.incr(key));
      if (count === 1) await redis.expire(key, ttlSec);
      return count;
    },
    async decr(key) {
      return Number(await redis.decr(key));
    },
    async get(key) {
      const value = await redis.get<number | string | null>(key);
      return Number(value ?? 0);
    },
  };
}

export function getCounterStore(): CounterStore {
  const remote = upstashStore();
  if (remote) return remote;
  if (!redisWarned) {
    redisWarned = true;
    console.warn("Rate limits are in-memory because Redis is not configured. Limits are best effort.");
  }
  memorySingleton ??= createMemoryCounterStore();
  return memorySingleton;
}

export function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function nextUtcMidnight(date: Date): string {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1)).toISOString();
}

function envInt(name: string, fallback: number): number {
  const parsed = Number(process.env[name] ?? fallback);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const DAY_TTL = 36 * 60 * 60;

export type Charge =
  | {
      ok: true;
      remaining: number;
      limit: number;
      resetsAt: string;
      refund: () => Promise<void>;
    }
  | { ok: false; error: string; resetsAt: string };

export async function consumeGeneration(
  store: CounterStore,
  options: {
    plan: "free" | "pro";
    visitorId: string;
    now?: Date;
    freeLimit?: number;
    proLimit?: number;
    globalCap?: number;
  },
): Promise<Charge> {
  const now = options.now ?? new Date();
  const day = utcDay(now);
  const resetsAt = nextUtcMidnight(now);
  const limit =
    options.plan === "pro"
      ? (options.proLimit ?? envInt("PRO_DAILY_LIMIT", 100))
      : (options.freeLimit ?? envInt("FREE_DAILY_LIMIT", 5));
  const globalCap = options.globalCap ?? envInt("GLOBAL_DAILY_CAP", 500);
  const idKey = options.plan === "pro" ? `rl:key:${options.visitorId}:${day}` : `rl:ip:${options.visitorId}:${day}`;
  const globalKey = `rl:global:${day}`;
  const personal = await store.incr(idKey, DAY_TTL);
  if (personal > limit) {
    await store.decr(idKey);
    return { ok: false, error: "Daily limit reached.", resetsAt };
  }
  const global = await store.incr(globalKey, DAY_TTL);
  if (global > globalCap) {
    await store.decr(globalKey);
    await store.decr(idKey);
    return {
      ok: false,
      error: "BartaFlow is resting for today. Please come back tomorrow",
      resetsAt,
    };
  }
  return {
    ok: true,
    remaining: Math.max(0, limit - personal),
    limit,
    resetsAt,
    refund: async () => {
      await store.decr(idKey);
      await store.decr(globalKey);
    },
  };
}

export async function peekUsage(
  store: CounterStore,
  options: { plan: "free" | "pro"; visitorId: string; now?: Date },
): Promise<{ remaining: number; limit: number; resetsAt: string }> {
  const now = options.now ?? new Date();
  const day = utcDay(now);
  const limit = options.plan === "pro" ? envInt("PRO_DAILY_LIMIT", 100) : envInt("FREE_DAILY_LIMIT", 5);
  const idKey = options.plan === "pro" ? `rl:key:${options.visitorId}:${day}` : `rl:ip:${options.visitorId}:${day}`;
  const used = await store.get(idKey);
  return { remaining: Math.max(0, limit - used), limit, resetsAt: nextUtcMidnight(now) };
}

export async function consumeBurst(
  store: CounterStore,
  visitorId: string,
  now = new Date(),
  limit = 10,
): Promise<{ ok: true } | { ok: false }> {
  const bucket = now.toISOString().slice(0, 16);
  const count = await store.incr(`rl:burst:${visitorId}:${bucket}`, 120);
  return count > limit ? { ok: false } : { ok: true };
}

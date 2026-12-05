interface BurstBucket {
  timestamps: number[];
  lastAllowedAt: number;
}

export interface BurstGuardResult {
  allowed: boolean;
  retryAfterSeconds: number;
  message?: string;
}

const MAX_BUCKETS_IN_MEMORY = 2000;

const aiUserBuckets = new Map<string, BurstBucket>();
const aiOrgBuckets = new Map<string, BurstBucket>();
const publicPhoneSubmissionMap = new Map<string, number>();
const publicSlugBuckets = new Map<string, BurstBucket>();

const AI_USER_COOLDOWN_MS = 2_500;
const AI_WINDOW_MS = 60_000;
const AI_USER_MAX_PER_WINDOW = 6;
const AI_ORG_MAX_PER_WINDOW = 12;

const PUBLIC_DUPLICATE_PHONE_COOLDOWN_MS = 45_000;
const PUBLIC_SLUG_WINDOW_MS = 60_000;
const PUBLIC_SLUG_MAX_PER_WINDOW = 30;

function pruneBucketMap(
  buckets: Map<string, BurstBucket>,
  now: number,
  windowMs: number
): void {
  if (buckets.size <= MAX_BUCKETS_IN_MEMORY) {
    return;
  }

  for (const [key, bucket] of buckets.entries()) {
    const active = bucket.timestamps.filter((ts) => now - ts < windowMs);
    if (active.length === 0 && now - bucket.lastAllowedAt >= windowMs) {
      buckets.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
}

function pruneTimestampMap(
  entries: Map<string, number>,
  now: number,
  ttlMs: number
): void {
  if (entries.size <= MAX_BUCKETS_IN_MEMORY) {
    return;
  }

  for (const [key, ts] of entries.entries()) {
    if (now - ts >= ttlMs) {
      entries.delete(key);
    }
  }
}

function consumeSlidingWindow(
  buckets: Map<string, BurstBucket>,
  key: string,
  now: number,
  options: {
    windowMs: number;
    maxRequests: number;
    cooldownMs?: number;
  }
): { allowed: boolean; reason: "cooldown" | "window" | null; retryAfterSeconds: number } {
  pruneBucketMap(buckets, now, options.windowMs);

  const existing = buckets.get(key);
  const recentTimestamps = existing
    ? existing.timestamps.filter((ts) => now - ts < options.windowMs)
    : [];

  if (options.cooldownMs && existing && now - existing.lastAllowedAt < options.cooldownMs) {
    const waitMs = options.cooldownMs - (now - existing.lastAllowedAt);
    return {
      allowed: false,
      reason: "cooldown",
      retryAfterSeconds: Math.max(1, Math.ceil(waitMs / 1000)),
    };
  }

  if (recentTimestamps.length >= options.maxRequests) {
    const oldest = recentTimestamps[0] ?? now;
    const waitMs = Math.max(1000, options.windowMs - (now - oldest));
    buckets.set(key, {
      timestamps: recentTimestamps,
      lastAllowedAt: existing?.lastAllowedAt ?? 0,
    });
    return {
      allowed: false,
      reason: "window",
      retryAfterSeconds: Math.max(1, Math.ceil(waitMs / 1000)),
    };
  }

  recentTimestamps.push(now);
  buckets.set(key, {
    timestamps: recentTimestamps,
    lastAllowedAt: now,
  });

  return { allowed: true, reason: null, retryAfterSeconds: 0 };
}

/**
 * Enforces a short server-side burst guard on AI follow-up generation attempts
 * per user and per organization without affecting normal pacing.
 */
export function checkAiBurstRateLimit(
  userId: string,
  orgId: string,
  now: number = Date.now()
): BurstGuardResult {
  const userCheck = consumeSlidingWindow(aiUserBuckets, userId, now, {
    windowMs: AI_WINDOW_MS,
    maxRequests: AI_USER_MAX_PER_WINDOW,
    cooldownMs: AI_USER_COOLDOWN_MS,
  });

  if (!userCheck.allowed) {
    return {
      allowed: false,
      retryAfterSeconds: userCheck.retryAfterSeconds,
      message:
        userCheck.reason === "cooldown"
          ? "Please wait a couple of seconds before generating another draft."
          : `You are generating drafts too quickly. Please wait about ${userCheck.retryAfterSeconds} seconds and try again.`,
    };
  }

  const orgCheck = consumeSlidingWindow(aiOrgBuckets, orgId, now, {
    windowMs: AI_WINDOW_MS,
    maxRequests: AI_ORG_MAX_PER_WINDOW,
  });

  if (!orgCheck.allowed) {
    return {
      allowed: false,
      retryAfterSeconds: orgCheck.retryAfterSeconds,
      message: `Your workspace is generating drafts too quickly. Please wait about ${orgCheck.retryAfterSeconds} seconds and try again.`,
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Deduplicates rapid identical phone retries on public /join/[slug] submissions
 * and shields a slug from automated bursts while allowing normal consecutive walk-ins.
 */
export function checkPublicLeadBurstLimit(
  slug: string,
  phoneDigits: string,
  now: number = Date.now()
): BurstGuardResult {
  pruneTimestampMap(
    publicPhoneSubmissionMap,
    now,
    PUBLIC_DUPLICATE_PHONE_COOLDOWN_MS
  );

  const phoneKey = `${slug.toLowerCase()}::${phoneDigits}`;
  const lastSubmittedAt = publicPhoneSubmissionMap.get(phoneKey);
  if (
    typeof lastSubmittedAt === "number" &&
    now - lastSubmittedAt < PUBLIC_DUPLICATE_PHONE_COOLDOWN_MS
  ) {
    const waitSeconds = Math.max(
      1,
      Math.ceil((PUBLIC_DUPLICATE_PHONE_COOLDOWN_MS - (now - lastSubmittedAt)) / 1000)
    );
    return {
      allowed: false,
      retryAfterSeconds: waitSeconds,
      message:
        "We just received an enquiry for this phone number. The gym team will reach out shortly.",
    };
  }

  const slugCheck = consumeSlidingWindow(
    publicSlugBuckets,
    slug.toLowerCase(),
    now,
    {
      windowMs: PUBLIC_SLUG_WINDOW_MS,
      maxRequests: PUBLIC_SLUG_MAX_PER_WINDOW,
    }
  );

  if (!slugCheck.allowed) {
    return {
      allowed: false,
      retryAfterSeconds: slugCheck.retryAfterSeconds,
      message: `Too many enquiries are being submitted right now. Please wait about ${slugCheck.retryAfterSeconds} seconds and try again.`,
    };
  }

  publicPhoneSubmissionMap.set(phoneKey, now);
  return { allowed: true, retryAfterSeconds: 0 };
}

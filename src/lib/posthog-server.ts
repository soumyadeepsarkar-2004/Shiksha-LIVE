/**
 * @module src/lib/posthog-server.ts
 * @description Server-side PostHog telemetry & exception capture helper for API routes.
 */
import { PostHog } from "posthog-node";

let serverClient: PostHog | null = null;

function resolvePostHogKey(): string {
  return (
    process.env.POSTHOG_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() ||
    ""
  );
}

function resolvePostHogHost(): string {
  const raw =
    process.env.POSTHOG_HOST?.trim() ||
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() ||
    "https://us.i.posthog.com";
  return raw.replace(/\/$/, "");
}

export function isPostHogConfigured(): boolean {
  return Boolean(resolvePostHogKey());
}

export function getPostHogServerClient(): PostHog | null {
  const key = resolvePostHogKey();
  if (!key) return null;

  if (!serverClient) {
    serverClient = new PostHog(key, {
      host: resolvePostHogHost(),
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return serverClient;
}

/**
 * Best-effort immediate server exception capture with short timeout so API
 * responses are never blocked by telemetry network issues.
 */
export async function captureServerException(
  error: unknown,
  properties?: Record<string, unknown>,
  distinctId?: string
): Promise<void> {
  const client = getPostHogServerClient();
  if (!client) return;

  try {
    await Promise.race([
      client.captureExceptionImmediate(error, {
        ...(distinctId ? { distinctId } : {}),
        properties: {
          environment: process.env.VERCEL_ENV || process.env.NODE_ENV || "production",
          ...properties,
        },
      }),
      new Promise<void>((resolve) => setTimeout(resolve, 1200)),
    ]);
  } catch {
    // Telemetry must never crash application error handling
  }
}

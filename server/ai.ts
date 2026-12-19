import Anthropic, { CredentialsError } from "@anthropic-ai/sdk";

/** The model every AI step in Orchard uses. */
export const MODEL = "claude-opus-5-5";

/**
 * The refusal fallback: when Claude declines a request, the API runs it again on the model it
 * recommends, inside the same call.
 */
export const FALLBACK = {
  betas: ["server-side-fallback-2026-07-01"] as Anthropic.Beta.AnthropicBeta[],
  fallbacks: "default" as const,
};

let client: Anthropic | null = null;

/**
 * Built on first use. The SDK finds the credential itself, in this order: ANTHROPIC_API_KEY,
 * ANTHROPIC_AUTH_TOKEN, workload identity federation (on a host that issues identity tokens),
 * then the `ant auth login` sign-in on a developer's machine. With none, the first request
 * throws a CredentialsError and each AI step falls back.
 */
export function ai(): Anthropic {
  client ??= new Anthropic();
  return client;
}

/** The answer's text, or "" when Claude declined. Thinking blocks come first, so never read content[0]. */
export function textOf(message: Anthropic.Beta.BetaMessage): string {
  if (message.stop_reason === "refusal") return "";
  return message.content
    .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");
}

let status: { connected: boolean; at: number } | null = null;

/** Whether Claude answers here. Checked with a free call, kept 10 minutes when yes and 30 seconds when no. */
export async function aiConnected(): Promise<boolean> {
  const now = Date.now();
  if (status && now - status.at < (status.connected ? 10 * 60_000 : 30_000)) return status.connected;
  try {
    await ai().models.retrieve(MODEL);
    status = { connected: true, at: now };
  } catch (error) {
    status = { connected: false, at: now };
    if (!(error instanceof CredentialsError)) {
      console.error("[AI] Claude isn't reachable:", error instanceof Error ? error.message : error);
    }
  }
  return status.connected;
}

/** A credential that stopped working (signed out, key revoked) marks Claude as not connected until the next check. */
export function markDisconnected(): void {
  status = { connected: false, at: Date.now() };
}

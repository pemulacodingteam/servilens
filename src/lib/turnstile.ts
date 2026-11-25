const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048;
const TIMEOUT_MS = 5000;

type Fetcher = typeof fetch;

// Gagal tertutup: galat jaringan, timeout, atau respons aneh dianggap gagal.
export async function verifyTurnstileToken(
  token: string,
  secret: string,
  fetcher: Fetcher = fetch,
): Promise<boolean> {
  if (token.length === 0 || token.length > MAX_TOKEN_LENGTH) return false;

  try {
    const body = new FormData();
    body.set("secret", secret);
    body.set("response", token);

    const response = await fetcher(VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return false;

    const result: unknown = await response.json();
    return (
      typeof result === "object" &&
      result !== null &&
      "success" in result &&
      result.success === true
    );
  } catch {
    return false;
  }
}

type CheckHumanInput = {
  token: string;
  secret: string | undefined;
  nodeEnv: string | undefined;
  fetcher?: Fetcher;
};

// Tanpa kunci rahasia, verifikasi hanya dilewati di luar produksi. Di produksi
// kunci yang hilang berarti semua pengiriman ditolak.
export async function checkHuman({
  token,
  secret,
  nodeEnv,
  fetcher,
}: CheckHumanInput): Promise<boolean> {
  if (secret === undefined) return nodeEnv !== "production";
  return verifyTurnstileToken(token, secret, fetcher);
}

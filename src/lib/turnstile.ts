export async function verifyTurnstileToken(
  token: string | undefined | null,
  remoteIp?: string | null
): Promise<{ success: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // Local development / test bypass when Turnstile secret is not configured
    return { success: true };
  }

  if (!token) {
    return { success: false, error: "Please complete the captcha verification." };
  }

  try {
    const body = new URLSearchParams();
    body.set("secret", secret);
    body.set("response", token);
    if (remoteIp) {
      body.set("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      }
    );

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { success: false, error: "Captcha verification failed. Please retry." };
    }
    return { success: true };
  } catch {
    return { success: false, error: "Unable to verify captcha. Please retry." };
  }
}

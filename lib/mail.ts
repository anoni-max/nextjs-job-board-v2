// No nodemailer. If RESEND_API_KEY is set we send via Resend's HTTP API.
// Otherwise we log and report "not configured" — never pretend an email sent.

export async function sendMail(opts: {
  to: string;
  subject: string;
  text: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || "KaziSpot <no-reply@kazispot.com>";
  if (!apiKey) {
    console.log(`[mail:not-configured] "${opts.subject}" -> ${opts.to}`);
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [opts.to], subject: opts.subject, text: opts.text }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error("[mail:error]", body);
      return { sent: false, reason: `HTTP ${res.status}` };
    }
    return { sent: true };
  } catch (e: any) {
    console.error("[mail:error]", e?.message);
    return { sent: false, reason: e?.message };
  }
}

export function notifyAdmin(subject: string, text: string) {
  const admin = process.env.ADMIN_EMAIL;
  if (!admin) {
    console.log(`[mail:no-admin-email] "${subject}"`);
    return Promise.resolve({ sent: false, reason: "ADMIN_EMAIL not set" } as const);
  }
  return sendMail({ to: admin, subject, text });
}

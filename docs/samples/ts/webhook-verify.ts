import { ownsend } from "./client";
// docs:start
// A Worker, or any fetch-style handler. Verify against the raw body, before parsing.
export async function handleWebhook(request: Request): Promise<Response> {
  try {
    const event = await ownsend.webhooks.verify({
      payload: await request.text(),
      signature: request.headers.get("Ownsend-Signature"),
      secret: process.env.OWNSEND_WEBHOOK_SECRET!, // whsec_…
    });
    if (event.type === "email.bounced") {
      // event.data.recipient.address …
    }
    return new Response(null, { status: 204 });
  } catch {
    return new Response("bad signature", { status: 400 });
  }
}
// docs:end

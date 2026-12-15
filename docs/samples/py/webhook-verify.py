# docs:start
import os

from ownsend import WebhookVerificationError, webhooks


# Call this from your route with the raw body, before parsing it, and the Ownsend-Signature header.
# Flask: request.get_data() and request.headers.get("Ownsend-Signature"). FastAPI: await request.body(). Django: request.body.
def handle_webhook(body: bytes, signature: str | None) -> int:
    try:
        event = webhooks.verify(body, signature, os.environ["OWNSEND_WEBHOOK_SECRET"])  # whsec_…
    except WebhookVerificationError:
        return 400
    if event["type"] == "email.bounced":
        recipient = event["data"].get("recipient")  # absent when the event was too large to deliver whole
        if recipient:
            print(recipient["address"], "bounced:", recipient["reason"])
    return 204  # any 2xx within 10 seconds
# docs:end

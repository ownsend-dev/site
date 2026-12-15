from client import client

# docs:start
sent = client.emails.send(
    {
        "from": "Shop <noreply@mail.example.com>",
        "to": ["ann@example.org"],
        "reply_to": "support@example.com",
        "subject": "Your receipt",
        "html": "<p>Thanks for your order.</p>",
        "text": "Thanks for your order.",
        "tags": [{"name": "order", "value": "4821"}],
    },
    idempotency_key="order-4821-receipt",
)
print(sent["id"], sent.get("message_id"))
# docs:end

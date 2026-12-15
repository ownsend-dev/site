from client import client

# docs:start
sent = client.emails.send(
    {
        "from": "Shop <noreply@mail.example.com>",
        "to": "ann@example.org",
        "subject": "Your trial ends tomorrow",
        "text": "…",
        "scheduled_at": "tomorrow at 9am ET",  # or ISO 8601, or a datetime with a timezone
    }
)
# docs:end

from client import client

# docs:start
sent = client.emails.send(
    {
        "to": ["ann@example.org"],
        "template": {
            "id": "order-confirmation",
            "variables": {"PRODUCT": "Desk lamp", "PRICE": 49},
        },
    }
)
# docs:end

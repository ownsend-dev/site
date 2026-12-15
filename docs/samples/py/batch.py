from client import client

# docs:start
result = client.batch.send(
    [
        {"from": "Shop <noreply@mail.example.com>", "to": "ann@example.org", "subject": "Your receipt", "text": "Thanks"},
        {"from": "Shop <noreply@mail.example.com>", "to": "bo@example.org", "subject": "Your receipt", "text": "Thanks"},
    ]
)
for email in result["data"]:
    print(email["id"])
# docs:end

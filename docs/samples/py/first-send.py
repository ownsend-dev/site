# docs:start
import os

from ownsend import Ownsend

client = Ownsend(os.environ["OWNSEND_API_KEY"], base_url="https://ownsend.example.com")

sent = client.emails.send(
    {
        "from": "Shop <noreply@mail.example.com>",
        "to": "ann@example.org",
        "subject": "Your receipt",
        "text": "Thanks for your order.",
    }
)
print(sent["id"])
# docs:end

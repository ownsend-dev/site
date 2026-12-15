from client import client

# docs:start
email = client.emails.get("em_01M976F6YNPKKBE4TGS9VW0RTG")
print(email["last_event"], email["ownsend"]["status"])
for r in email["ownsend"]["recipients"]:
    print(r["address"], r["status"], r["terminal"])
# docs:end

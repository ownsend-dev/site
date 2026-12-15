from client import client

# docs:start
message = client.inbound.get("in_01M97…")
print(message["from"], message["subject"], message["text"])

# The original message, and an attachment by its position.
eml = client.inbound.raw(message["id"])  # eml.content: bytes
file = client.inbound.attachment(message["id"], 0)  # file.content, file.content_type, file.filename
# docs:end

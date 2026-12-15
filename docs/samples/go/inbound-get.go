package samples

import (
	"fmt"
	"log"
)

func inboundGet() {
	// docs:start
	msg, err := client.Inbound.Get(ctx, "in_01M97…")
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(msg.From, msg.Subject)
	if msg.Text != nil { // nil when the message has no text part
		fmt.Println(*msg.Text)
	}

	// The original message, and an attachment by its position.
	eml, err := client.Inbound.Raw(ctx, msg.ID)
	if err != nil {
		log.Fatal(err)
	}
	att, err := client.Inbound.Attachment(ctx, msg.ID, 0)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(len(eml), att.Filename, att.ContentType)
	// docs:end
}

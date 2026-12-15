package samples

import (
	"fmt"
	"log"

	ownsend "github.com/ownsend-dev/ownsend-go"
)

func send() {
	// docs:start
	res, err := client.Emails.Send(ctx, &ownsend.SendEmailRequest{
		From:    "Shop <noreply@mail.example.com>",
		To:      []string{"ann@example.org"},
		ReplyTo: "support@example.com",
		Subject: "Your receipt",
		HTML:    "<p>Thanks for your order.</p>",
		Text:    "Thanks for your order.",
		Tags:    []ownsend.Tag{{Name: "order", Value: "4821"}},
	}, &ownsend.SendOptions{IdempotencyKey: "order-4821-receipt"})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(res.ID, res.MessageID)
	// docs:end
}

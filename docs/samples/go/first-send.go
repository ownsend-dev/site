package samples

import (
	"fmt"
	"log"
	"os"

	ownsend "github.com/ownsend-dev/ownsend-go"
)

func firstSend() {
	// docs:start
	client, err := ownsend.NewClient(os.Getenv("OWNSEND_API_KEY"), "https://ownsend.example.com")
	if err != nil {
		log.Fatal(err)
	}

	res, err := client.Emails.Send(ctx, &ownsend.SendEmailRequest{
		From:    "Shop <noreply@mail.example.com>",
		To:      []string{"ann@example.org"},
		Subject: "Your receipt",
		Text:    "Thanks for your order.",
	}, nil)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(res.ID)
	// docs:end
}

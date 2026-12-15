package samples

import (
	"fmt"
	"log"

	ownsend "github.com/ownsend-dev/ownsend-go"
)

func schedule() {
	// docs:start
	res, err := client.Emails.Send(ctx, &ownsend.SendEmailRequest{
		From:        "Shop <noreply@mail.example.com>",
		To:          []string{"ann@example.org"},
		Subject:     "Your trial ends tomorrow",
		Text:        "…",
		ScheduledAt: "tomorrow at 9am ET", // or ISO 8601
	}, nil)
	// docs:end
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(res.ID)
}

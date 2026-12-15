package samples

import (
	"fmt"
	"log"

	ownsend "github.com/ownsend-dev/ownsend-go"
)

func batch() {
	// docs:start
	res, err := client.Batch.Send(ctx, []ownsend.SendEmailRequest{
		{From: "Shop <noreply@mail.example.com>", To: []string{"ann@example.org"}, Subject: "Your receipt", Text: "Thanks"},
		{From: "Shop <noreply@mail.example.com>", To: []string{"bo@example.org"}, Subject: "Your receipt", Text: "Thanks"},
	}, nil)
	if err != nil {
		log.Fatal(err)
	}
	for _, email := range res.Data {
		fmt.Println(email.ID)
	}
	// docs:end
}

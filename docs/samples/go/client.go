package samples

import (
	"log"
	"os"

	ownsend "github.com/ownsend-dev/ownsend-go"
)

func newClient() {
	// docs:start
	// import ownsend "github.com/ownsend-dev/ownsend-go"

	// With empty arguments NewClient reads OWNSEND_API_KEY and OWNSEND_BASE_URL.
	client, err := ownsend.NewClient(os.Getenv("OWNSEND_API_KEY"), "https://ownsend.example.com")
	if err != nil {
		log.Fatal(err)
	}
	// docs:end
	_ = client
}

// Package samples holds the Go code the docs show (docs/ in the site's repository). Each file is one sample: the docs print what is between
// its "docs:start" and "docs:end" lines, and scripts/check-samples.mjs compiles the package against the released SDK
// before every docs build, so a sample that stops compiling stops the build.
package samples

import (
	"context"

	ownsend "github.com/ownsend-dev/ownsend-go"
)

// What the samples take as given.
var (
	ctx    = context.Background()
	client *ownsend.Client
)

func loadCursor() string                   { return "" }
func saveCursor(string)                    {}
func handle(*ownsend.InboundMessage) error { return nil }

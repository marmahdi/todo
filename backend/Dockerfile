# ── Stage 1: Build ────────────────────────────────────────────────────────────
# Use the full Go image to compile the binary
FROM golang:1.25-alpine AS builder

WORKDIR /app

# Copy dependency files first — Docker caches this layer
# so `go mod download` only re-runs when go.mod/go.sum change
COPY go.mod go.sum ./
RUN go mod download

# Copy the rest of the source and build
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o server ./main.go

# ── Stage 2: Run ──────────────────────────────────────────────────────────────
# Scratch-based alpine has no shell, no package manager — minimal attack surface
FROM alpine:3.20

WORKDIR /app

# Copy only the compiled binary from the builder stage
COPY --from=builder /app/server .

EXPOSE 8080

CMD ["./server"]
# ── Stage 1: Build the React app ──────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install                          # ci is faster and stricter than npm install

COPY . .
RUN npm run build                   # outputs to /app/build

# ── Stage 2: Serve with nginx ─────────────────────────────────────────────────
# nginx serves static files much more efficiently than `npm start`
FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html

# Custom nginx config to support React Router (client-side routing)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

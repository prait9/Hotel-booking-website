# Hotel Booking Website

Node.js (Express) API + Vue 3 (Vite) frontend.

## Structure

```
server/   Express API (port 3000)
client/   Vue 3 app (port 5173, proxies /api to the server)
```

## Requirements

- Node.js 20 or newer

## Getting started

```bash
npm install     # installs root, server and client dependencies
npm run dev     # starts the API and the Vue app together
```

Then open http://localhost:5173.

## API

| Method | Path             | Description        |
| ------ | ---------------- | ------------------ |
| GET    | /api/health      | Health check       |
| GET    | /api/rooms       | List all rooms     |
| GET    | /api/rooms/:id   | Get a single room  |

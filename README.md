# Assignment 9 — Blog Application (CRUD)

React Blog Application using **Axios** and **JSON Server** (`db.json` with a `blogs` collection).

## Features
- Create, View, Edit, and Delete blog posts
- Supports text, image URL / image upload, and YouTube or MP4 video embedding
- Enforces a **1000-word maximum** limit with a live word counter
- Keyword search across title, content, author, and category
- Explicit loading spinner, API error banner with retry, and empty-state messaging

## Run Locally
Run both JSON Server (port `3001`) and Vite dev server together:
```bash
npm install
npm run dev:all
```
Or run them in two terminals:
```bash
npm run server
npm run dev
```

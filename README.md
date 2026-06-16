# 📸 Live Event Photo Wall

A real-time, full-stack photo-sharing web application designed for live events, parties, and weddings. Guests can easily scan a table QR code to instantly upload photos from their phone's native camera or gallery directly to a real-time live gallery wall running on a projector or TV screen.

## ✨ Features

- **📱 Zero-App Guest Uploads:** Guests scan a QR code and instantly upload media using their native mobile browser—no app downloads or accounts required.
- **📺 Real-time Slideshow Wall:** An automated, self-updating masonry grid interface designed specifically for large displays and projectors.
- **🛡️ Host Moderation Panel:** A dedicated dashboard for the event host to instantly hide or delete unwanted images from the screen in real-time.
- **⚡ Built-in QR Code Generator:** Dynamically creates a downloadable QR code directly linking to the guest upload page.

## 🛠️ Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons, React Router
- **Backend & Database:** Supabase (PostgreSQL with Realtime subscriptions)
- **Cloud Storage:** Supabase Storage (Asset Bucket Management)
- **Hosting:** Netlify / Vercel

## 🚀 Local Development Setup

To run this project locally on your machine, follow these steps:

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed on your computer.

### 2. Clone and Install Dependencies
```bash
git clone <your-github-repo-url>
cd <your-project-folder-name>
npm install
# Event Booking System - Frontend

This is the frontend client for the Event Booking System, built with Next.js 16 and React 19.

## Features
- Modern UI with Tailwind CSS 4
- Interactive Seat Visualization Map
- Real-time availability stats
- Success/Error modals for booking flow
- Responsive design

## Tech Stack & Versions
- **Next.js**: 16.1.6
- **React**: 19.2.3
- **Tailwind CSS**: ^4 (PostCSS)
- **TypeScript**: ^5

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

3. **Development Mode**
   ```bash
   npm run dev
   ```

4. **Production Build**
   ```bash
   npm run build
   npm run start
   ```

## Project Structure
- `app/`: Next.js App Router pages
- `app/events/[id]/`: Interactive booking page with seat map
- `app/events/create/`: Event creation with row/section management
- `lib/api.ts`: Centralized API service using fetch

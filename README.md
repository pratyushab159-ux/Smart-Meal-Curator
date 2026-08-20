# Weekly Meal Planner

A simple meal-planning app for busy adults.

## What it does

- Sign in with Google
- Save your own dishes (Pasta, Biryani, Idly, etc.)
- Tag each dish with meal times: Breakfast, Lunch, Dinner, Snacks
- Plan this week's meals day by day
- Auto-save everything to your account
- Reset the whole week with one button

## Before you run the app

You need two things installed once:

1. **Node.js** (lets you run the app locally)
   - Download from https://nodejs.org (choose the LTS version)
2. **A Firebase project** (stores user accounts and data)

## Firebase setup (one-time)

1. Go to https://console.firebase.google.com
2. Create a new project (name it anything, e.g. `weekly-meal-planner`)
3. In the left menu, open **Build → Authentication**
   - Click **Get started**
   - Enable **Google** as a sign-in method
4. In the left menu, open **Build → Firestore Database**
   - Click **Create database**
   - Start in **test mode** for now (fine for learning)
5. In **Project settings** (gear icon), scroll to **Your apps**
   - Click the web icon (`</>`) to add a web app
   - Copy the Firebase config values

## Connect Firebase to this project

1. Copy `.env.example` to `.env`
2. Paste your Firebase values into `.env`

## Run the app

```bash
cd ~/Projects/Weekly-Meal-Planner
npm install
npm run dev
```

Open the link shown in the terminal (usually `http://localhost:5173`).

## Main pages

| Page | What it does |
|------|----------------|
| Weekly Meals | Plan meals for Monday–Sunday |
| My Dishes | Add/edit dishes and meal-time tags |
| My Account | View account info and sign out |

## Project structure

```
src/
  pages/          # Screens users see
  components/     # Shared UI (menu, layout)
  hooks/          # Data loading and saving
  context/        # Login state
  firebase.js     # Connection to Firebase
  constants.js    # Meal times and weekdays
```

## Next steps (future versions)

- Allergens, photos, vegetarian tags on dishes
- Grocery list generated from the weekly plan
- Plan future weeks, not just this week

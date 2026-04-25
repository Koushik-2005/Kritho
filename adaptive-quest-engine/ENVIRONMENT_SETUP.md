# Environment Setup Guide

## Prerequisites
- Node.js 18+ and npm installed
- Supabase account with a PostgreSQL project
- Google Cloud project with Generative AI API enabled

## Step 1: Configure Environment Variables

1. Open `.env.local` in the project root
2. Replace placeholder values with your actual credentials:

```bash
# Your Supabase project URL (from Settings > API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# Your Supabase anonymous key (from Settings > API)
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ0eXAi...

# Your Supabase service role key (from Settings > API)
# ⚠️ Keep this secret - never commit or expose in client
SUPABASE_SERVICE_ROLE_KEY=eyJ0eXAi...

# Your Google Gemini API key
# Get from: https://console.cloud.google.com/
GEMINI_API_KEY=AIzaSy...
```

## Step 2: Set Up Supabase Database

### 2a. Create Database Tables and RLS Policies
1. Go to your Supabase project dashboard
2. Open **SQL Editor** → **New query**
3. Copy the contents of `database/01_create_tables_and_rls.sql`
4. Paste into SQL editor and click **Run**
5. Verify: Check **Database** → **Tables** to confirm all tables created

### 2b. (Optional) Seed Sample Data
1. Create another new query in SQL Editor
2. Copy the contents of `database/02_seed_data.sql`
3. Paste and run
4. This creates sample students, parents, classrooms, and assignments

## Step 3: Verify Build

```bash
npm run build
```

Expected output:
```
✓ Compiled successfully
✓ Finished TypeScript
✓ Collecting page data
✓ Generating static pages
✓ Finalizing page optimization
```

## Step 4: Start Development Server

```bash
npm run dev
```

Server starts at **http://localhost:3000**

## Step 5: Test the Application

### Test Login Flow
1. Open http://localhost:3000
2. Click **Register** tab
3. Fill in credentials:
   - **Username**: `student1` (or any name)
   - **Email**: `student1@school.edu`
   - **Password**: `password123`
   - **Role**: Student
   - **School ID**: `1`
4. Click **Register & Login**
5. You should be redirected to **Student Dashboard**

### Test Parent Linking
1. Register a new account as **Parent** role
2. Provide a **Student Username** (e.g., `student1`)
3. Click **Link Student**
4. Go to **Parent Dashboard** to see linked student's data

### Test Quest Generation
1. As student, navigate to **Quests** section
2. Click **Start Quest** on any active quest
3. Wait for Gemini to generate questions (~2 seconds)
4. Answer questions and submit
5. View your score and XP reward

### Test Insights Generation (Parent)
1. As parent, go to **Parent Dashboard**
2. Find linked student card
3. Click **Generate Insight**
4. Gemini analyzes student performance and generates suggestions

## Step 6: Deployment

### Vercel (Recommended)
```bash
git push origin main
```
Vercel auto-deploys. Set environment variables in **Settings** → **Environment Variables**

### Other Platforms
1. Build: `npm run build`
2. Deploy output folder: `.next`
3. Set all environment variables in platform settings

## Troubleshooting

### Build Fails with "Missing environment variable"
- Ensure all four variables are set in `.env.local`
- Restart dev server after updating `.env.local`

### "Supabase connection failed"
- Check SUPABASE_URL and SUPABASE_ANON_KEY are correct
- Verify project is active in Supabase dashboard

### "Gemini API error"
- Verify GEMINI_API_KEY is valid and has quota
- Check Google Cloud project has Generative AI API enabled

### Database Tables Don't Exist
- Ensure you ran the SQL from `01_create_tables_and_rls.sql`
- Check Supabase SQL Editor for any error messages

## File Structure Reference

```
├── database/
│   ├── 01_create_tables_and_rls.sql    # Run this first
│   └── 02_seed_data.sql                # Optional sample data
├── src/
│   ├── app/                            # Next.js pages & API routes
│   ├── components/                     # React components
│   ├── lib/                            # Utilities & logic
│   └── app/globals.css                 # Global styles
├── .env.local                          # Your secrets (not in git)
├── .env.example                        # Template for .env.local
└── package.json
```

## Key Files
- **API Routes**: `src/app/api/` - Quest generation, submission, AI insights
- **Game Logic**: `src/lib/game.ts` - Difficulty adaptation, XP, streaks
- **Gemini Integration**: `src/lib/gemini.ts` - Question & insight generation
- **Dashboard Data**: `src/lib/dashboard.ts` - Student/parent data aggregation

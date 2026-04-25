# Adaptive Quest Engine

Adaptive Quest Engine is a full-stack gamified learning platform with:

- Frontend: Next.js + React + TypeScript
- Backend: Supabase (PostgreSQL + Auth + RLS)
- AI: Google Gemini API for dynamic questions and parent insights

## Features

- Student flow:
	- Login/signup with Supabase Auth
	- Adaptive quests with XP, level, and streak
	- Dynamic Gemini MCQ generation (2-3 questions)
	- Focus tracking from activity and inactivity
- Parent flow:
	- Link student accounts
	- View attendance, grades, topic performance, focus metrics
	- Generate and store Gemini insights
- Security:
	- Row Level Security policies for role-based data access
	- Student can only read/write own records
	- Parent can only access linked students

## Routes

- /login
- /student-dashboard
- /parent-dashboard
- /quest/[id]

## Database Setup (Supabase)

1. Open your Supabase project SQL Editor.
2. Run [database/01_create_tables_and_rls.sql](database/01_create_tables_and_rls.sql).
3. Optionally run [database/02_seed_data.sql](database/02_seed_data.sql).

The schema includes all required tables:

- user
- parent_student_link
- classroom
- classroom_membership
- class_session
- attendance
- assignment
- assignment_submission
- subject
- topic
- topic_performance
- quest
- student_progress
- activity_log
- ai_insights

## Environment Variables

1. Copy .env.example to .env.local.
2. Fill these values:

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY
- GEMINI_API_KEY
- GEMINI_MODEL (optional, defaults to gemini-1.5-flash)

## Local Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Core Logic Implemented

- Adaptive difficulty:
	- weak -> easy
	- medium -> medium
	- strong -> hard
- Focus-based adaptation:
	- High inactivity reduces difficulty and question count
- Performance thresholds:
	- <50 -> weak
	- 50-75 -> medium
	- >75 -> strong
- Quest generation:
	- weak -> remedial
	- medium -> practice
	- strong -> boss

## Notes

- Questions are generated dynamically and not permanently stored.
- Parent AI insights are stored in ai_insights.
- Registration stores role in both app user table and auth metadata.

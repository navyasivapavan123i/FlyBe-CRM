# FlyBe CRM
1. Create a Supabase project. Run `supabase/migrations/001_init.sql` in the SQL editor, on a fresh project with no users.
2. Copy `.env.example` to `.env.local`; add the project URL and anon key.
3. `npm install && npm run dev`
4. Open /login and create the admin account straight away (the first sign-up owns the system).

Import: .xlsx or .csv, first row headers: full_name, phone, email, city, country, course, intake, source, status. Save old .xls files as .xlsx.

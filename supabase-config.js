// Supabase sync config — fill these two values to turn ON cross-device sync.
// 1) Create a free project at https://supabase.com
// 2) Run SUPABASE-SETUP.sql in the project's SQL Editor
// 3) Project Settings -> API: copy the Project URL and the "anon public" key below.
// The anon key is safe to ship in client code ONLY with Row Level Security on
// (the SQL file enables it). NEVER put the service_role key here.
// While these are empty, ResumeBuilder works exactly as before (localStorage only).
window.RB_SUPABASE_URL = "";       // e.g. "https://abcdefgh.supabase.co"
window.RB_SUPABASE_ANON_KEY = "";  // anon public key (starts with "eyJ...")

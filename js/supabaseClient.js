// Замените на свои значения из Supabase → Project Settings → API
const SUPABASE_URL = 'https://rtadfvnyxysfyfxkbhvw.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_secret_87YnFr2-Y2BEcrxVZFAh0A_X9-tyBRd';

window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

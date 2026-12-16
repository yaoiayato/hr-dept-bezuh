// Замените на свои значения из Supabase → Project Settings → API
const SUPABASE_URL = 'https://rtadfvnyxysfyfxkbhvw.supabase.co/';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ0YWRmdm55eHlzZnlmeGtiaHZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0MzUyMzEsImV4cCI6MjExMzAxMTIzMX0.zZvKY2L7ZlyHTfFNBW5rDQEYCCkCHoRleHHZWwqoFDY';

window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

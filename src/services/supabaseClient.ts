import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://aitqabxejavwjmcwjwcz.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFpdHFhYnhlamF2d2ptY3dqd2N6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQwMjM3MjMsImV4cCI6MjA1OTU5OTcyM30.2segmWpjXxi6nTe0dZmEnJH_eKxXY9t-gPXLoHic-k0';

export const supabase = createClient(supabaseUrl, supabaseKey); 
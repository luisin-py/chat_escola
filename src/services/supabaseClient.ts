import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://monkjafadbxjsivbmbxu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1vbmtqYWZhZGJ4anNpdmJtYnh1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk1ODcwMTIsImV4cCI6MjA2NTE2MzAxMn0.PJyvybID3mjcnv7g-SxWnql_0zgD-n1gnghrR9a51o8';

export const supabase = createClient(supabaseUrl, supabaseKey); 
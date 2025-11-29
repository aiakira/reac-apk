import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://xllyhkosxnudfejkmyxa.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhsbHloa29zeG51ZGZlamtteXhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwNTI4NjQsImV4cCI6MjA3OTYyODg2NH0.UKdPVAbh_u4Aby4DT8JiMfO6KEoMDNrYrwJb6QRMs1k';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

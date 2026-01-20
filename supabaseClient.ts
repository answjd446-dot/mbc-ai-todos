
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://fazfgdcanqaulgfnyxzd.supabase.co';
const supabaseAnonKey = 'sb_publishable_5Geny2hQ64C576gvYUgxjQ_HOV87Iv1';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

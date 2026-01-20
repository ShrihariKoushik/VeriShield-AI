
import { createClient } from '@supabase/supabase-js';

/**
 * STEP 1: Replace these strings with your actual Supabase project credentials.
 * You can find these in your Supabase Dashboard under:
 * Project Settings > API
 */
const supabaseUrl = 'https://xaxzomxjnqldtvomewfr.supabase.co';
const supabaseAnonKey = 'sb_publishable_InOOqHG1isZrU0Q0N6H0Dw_JjTs82S4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

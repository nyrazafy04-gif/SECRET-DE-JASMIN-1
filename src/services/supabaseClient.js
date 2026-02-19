import AsyncStorage from '@react-native-async-storage/async-storage'; // Importation cruciale
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pxhrufptxipltdeidpex.supabase.co';
const supabaseKey = 'sb_publishable_IgmvBCp7zg7qLQ0vK2zoUA_xW-Ciw3V';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage, // 🍏 C'est ici que la magie opère
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
import { supabase } from '../supabaseClient';

export const getRoomTasks = async () => {
  const { data, error } = await supabase
    .from('room_cleaning_tasks')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    console.error("Erreur tasks:", error);
    return [];
  }
  return data;
};
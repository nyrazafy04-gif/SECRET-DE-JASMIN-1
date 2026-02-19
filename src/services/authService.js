// src/services/authService.ts

export const loginUser = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      return { success: false, error: error.message }; // 🍏 Crucial : renvoyer l'erreur de Supabase
    }

    // Récupérer le profil
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      return { success: false, error: "Profil introuvable" };
    }

    return { success: true, user: profile };
  } catch (err) {
    return { success: false, error: "Erreur réseau ou serveur" };
  }
};
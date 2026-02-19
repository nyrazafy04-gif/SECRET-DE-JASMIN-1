import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { supabase } from '../src/services/supabaseClient';

export default function RootLayout() {
  const [session, setSession] = useState<any>(null);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // On récupère la session et on écoute les changements
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    // Si on n'est pas encore prêt, on ne fait rien
    if (!segments) return;

    const isPublicPage = segments[0] === 'index' || segments[0] === 'login_manual' || segments[0] === 'signup';

    // 🍏 LA LOGIQUE DE VERROUILLAGE :
    // Si l'utilisateur est connecté et essaie d'aller sur l'accueil/login
    if (session && isPublicPage) {
      router.replace('/home');
    }
  }, [session, segments]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" /> 
      <Stack.Screen name="login_manual" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="home" />
      <Stack.Screen name="admin_home" />
      <Stack.Screen name="tasks_restaurant" />
      <Stack.Screen name="tasks_compound" />
    </Stack>
  );
}
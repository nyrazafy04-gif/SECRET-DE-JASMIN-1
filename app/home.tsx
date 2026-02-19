import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../src/services/supabaseClient';

// Configuration des traductions
const translations = {
  fr: {
    welcomeBack: "Ravi de vous revoir,",
    logout: "Déconnexion",
    history: "Historique",
    logoutTitle: "Déconnexion",
    logoutMsg: "Voulez-vous retourner à la liste des comptes ?",
    stay: "Rester",
    selectZone: "SÉLECTIONNEZ VOTRE SECTEUR",
    completedSectors: "Secteurs terminés",
    sections: {
      room_cleaning: { title: 'Nettoyage Chambres', desc: 'Gestion des chambres et suites' },
      compound_cleaning: { title: 'Nettoyage Complexe', desc: 'Espaces communs et jardins' },
      restaurant_cleaning: { title: 'Zone Restaurant', desc: 'Salles de restauration et bar' },
    }
  },
  en: {
    welcomeBack: "Welcome back,",
    logout: "Logout",
    history: "History",
    logoutTitle: "Logout",
    logoutMsg: "Do you want to return to the account list?",
    stay: "Stay",
    selectZone: "SELECT YOUR SECTOR",
    completedSectors: "Completed sectors",
    sections: {
      room_cleaning: { title: 'Room Cleaning', desc: 'Manage rooms and suites' },
      compound_cleaning: { title: 'Complex Cleaning', desc: 'Common areas and gardens' },
      restaurant_cleaning: { title: 'Restaurant Area', desc: 'Dining rooms and bar' },
    }
  }
};

export default function StaffDashboard() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [userData, setUserData] = useState({
    name: params.name as string || '',
    language: (params.language as 'fr' | 'en') || 'fr',
    profileImage: null as string | null
  });
  const [loading, setLoading] = useState(true);
  const [historyCount, setHistoryCount] = useState(0);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data } = await supabase
          .from('users')
          .select('full_name, language_preference, profile_image') 
          .eq('email', user.email)
          .single();

        if (data) {
          setUserData({
            name: data.full_name,
            language: data.language_preference as 'fr' | 'en',
            profileImage: data.profile_image
          });
        }
        
        const { count } = await supabase
          .from('task_history') 
          .select('*', { count: 'exact', head: true })
          .eq('user_email', user.email);
        
        setHistoryCount(count || 0);
      }
    } catch (error) {
      console.error("Erreur profil:", error);
    } finally {
      setLoading(false);
    }
  };

  const t = translations[userData.language] || translations.fr;

  const handleLogout = async () => {
    Alert.alert(t.logoutTitle, t.logoutMsg, [
      { text: t.stay, style: "cancel" },
      { 
        text: t.logout, 
        style: "destructive", 
        onPress: async () => {
          await supabase.auth.signOut(); 
          router.replace('/'); 
        } 
      }
    ]);
  };

  // Tableau des secteurs avec les routes exactes 🍏
  const sectors = [
    { 
      id: 'hotel', 
      title: t.sections.room_cleaning.title, 
      subtitle: t.sections.room_cleaning.desc, 
      icon: "bed-outline", 
      color: '#7CB342', 
      bgColor: '#F1F8E9', 
      route: '/tasks' // app/tasks.tsx
    },
    { 
      id: 'complex', 
      title: t.sections.compound_cleaning.title, 
      subtitle: t.sections.compound_cleaning.desc, 
      icon: "business-outline", 
      color: '#7CB342', 
      bgColor: '#F1F8E9', 
      route: '/tasks_compound' // app/tasks_compound.tsx
    },
    { 
      id: 'restaurant', 
      title: t.sections.restaurant_cleaning.title, 
      subtitle: t.sections.restaurant_cleaning.desc, 
      icon: "restaurant-outline", 
      color: '#7CB342', 
      bgColor: '#F1F8E9', 
      route: '/tasks_restaurant' // app/tasks_restaurant.tsx
    },
  ];

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#7CB342" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        
        {/* Header avec profile_image */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatarWrapper}>
              {userData.profileImage ? (
                <Image source={{ uri: userData.profileImage }} style={styles.avatarImage} />
              ) : (
                <View style={styles.logoPlaceholder}>
                   <Ionicons name="person" size={22} color="#FFF" />
                </View>
              )}
              <View style={styles.onlineBadge} />
            </View>
            <View>
              <Text style={styles.greeting}>{t.welcomeBack}</Text>
              <Text style={styles.userName}>{userData.name}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={26} color="#11a803" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* Carte de Statistiques */}
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{historyCount}</Text>
              <Text style={styles.statLabel}>{t.completedSectors}</Text>
            </View>
            <Ionicons name="leaf-outline" size={60} color="rgba(255,255,255,0.2)" style={styles.statsIconOverlay} />
          </View>

          <Text style={styles.sectionTitle}>{t.selectZone}</Text>

          {/* Liste des Secteurs avec Logique de Navigation Corrigée 🍏 */}
          {sectors.map((sector) => (
            <TouchableOpacity
              key={sector.id}
              style={styles.sectorCard}
              onPress={() => {
                console.log("Navigation vers :", sector.route);
                router.push({ 
                  pathname: sector.route as any, 
                  params: { name: userData.name } 
                });
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.sectorIconWrapper, { backgroundColor: sector.bgColor }]}>
                <Ionicons name={sector.icon as any} size={28} color={sector.color} />
              </View>
              <View style={styles.sectorContent}>
                <Text style={styles.sectorCardTitle}>{sector.title}</Text>
                <Text style={styles.sectorSubtitle}>{sector.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#C5E1A5" />
            </TouchableOpacity>
          ))}

          {/* Bouton Historique */}
          <TouchableOpacity 
            style={styles.historyButton} 
            onPress={() => router.push('/history')} 
            activeOpacity={0.7}
          >
            <View style={styles.historyIconCircle}>
              <Ionicons name="time" size={24} color="#7CB342" />
            </View>
            <View style={styles.historyContent}>
              <Text style={styles.historyTitle}>{t.history}</Text>
              <Text style={styles.historySubtitle}>{historyCount} {t.completedSectors.toLowerCase()}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#7CB342" />
          </TouchableOpacity>

        </ScrollView>

        <View style={styles.bottomBrand}>
          <Text style={styles.brandText}>SECRET DE JASMIN • SIGMA Developers</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F8E9',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  avatarWrapper: { position: 'relative', marginRight: 12 },
  avatarImage: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: '#7CB342' },
  logoPlaceholder: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#7CB342', justifyContent: 'center', alignItems: 'center' },
  onlineBadge: { position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: '#4CAF50', borderWidth: 2, borderColor: '#FFF' },
  greeting: { fontSize: 12, color: '#999', fontWeight: '600' },
  userName: { fontSize: 18, fontWeight: '900', color: '#2b2828' },
  logoutButton: { padding: 8 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  statsCard: {
    backgroundColor: '#7CB342',
    borderRadius: 25,
    padding: 30,
    marginBottom: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#7CB342',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  statItem: { alignItems: 'center', zIndex: 1 },
  statNumber: { fontSize: 42, fontWeight: '900', color: '#FFFFFF' },
  statLabel: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 4, fontWeight: '700' },
  statsIconOverlay: { position: 'absolute', right: -10, bottom: -10 },
  sectionTitle: { fontSize: 11, fontWeight: '800', color: '#7CB342', marginBottom: 15, letterSpacing: 1.5, textTransform: 'uppercase' },
  sectorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBFBFB',
    borderRadius: 22,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#F1F8E9',
  },
  sectorIconWrapper: { width: 55, height: 55, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  sectorContent: { flex: 1 },
  sectorCardTitle: { fontSize: 17, fontWeight: '700', color: '#333' },
  sectorSubtitle: { fontSize: 13, color: '#888', marginTop: 2 },
  historyButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F8E9', borderRadius: 20, padding: 16, marginTop: 10 },
  historyIconCircle: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  historyContent: { flex: 1 },
  historyTitle: { fontSize: 16, fontWeight: '700', color: '#333' },
  historySubtitle: { fontSize: 13, color: '#7CB342', fontWeight: '600' },
  bottomBrand: { position: 'absolute', bottom: 20, left: 0, right: 0, alignItems: 'center' },
  brandText: { color: '#C5E1A5', fontSize: 10, fontWeight: '700', letterSpacing: 1 }
});
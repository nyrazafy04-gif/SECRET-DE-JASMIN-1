import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function AdminSettingsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* 🍏 Barre d'état transparente pour l'immersion */}
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      
      {/* HEADER 🍏 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Paramètres</Text>
        <View style={styles.emptySpace} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* SECTION GESTION 🍏 */}
        <Text style={styles.sectionTitle}>GESTION DES ACTIVITÉS</Text>

        <TouchableOpacity 
          style={styles.settingOption}
          onPress={() => router.push('/admin_add_task')}
          activeOpacity={0.6}
        >
          <View style={[styles.iconBox, { backgroundColor: '#F1F8E9' }]}>
            <Ionicons name="clipboard-outline" size={22} color="#7CB342" />
          </View>
          <Text style={styles.optionText}>Ajout de tâche</Text>
          <Ionicons name="chevron-forward" size={18} color="#CCC" />
        </TouchableOpacity>

        {/* SECTION GÉNÉRAL */}
        <Text style={[styles.sectionTitle, { marginTop: 30 }]}>GÉNÉRAL</Text>
        
        <TouchableOpacity style={styles.settingOption} activeOpacity={0.6}>
          <View style={[styles.iconBox, { backgroundColor: '#F5F5F5' }]}>
            <Ionicons name="notifications-outline" size={22} color="#666" />
          </View>
          <Text style={styles.optionText}>Notifications</Text>
          <Ionicons name="chevron-forward" size={18} color="#CCC" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingOption} activeOpacity={0.6}>
          <View style={[styles.iconBox, { backgroundColor: '#E3F2FD' }]}>
            <Ionicons name="language-outline" size={22} color="#2196F3" />
          </View>
          <Text style={styles.optionText}>Langue de l'application</Text>
          <Ionicons name="chevron-forward" size={18} color="#CCC" />
        </TouchableOpacity>

        {/* SECTION SÉCURITÉ */}
        <Text style={[styles.sectionTitle, { marginTop: 30 }]}>SÉCURITÉ</Text>

        <TouchableOpacity style={styles.settingOption} activeOpacity={0.6}>
          <View style={[styles.iconBox, { backgroundColor: '#FFF3E0' }]}>
            <Ionicons name="lock-closed-outline" size={22} color="#FB8C00" />
          </View>
          <Text style={styles.optionText}>Changer le code PIN</Text>
          <Ionicons name="chevron-forward" size={18} color="#CCC" />
        </TouchableOpacity>
      </ScrollView>

      {/* FOOTER */}
      <View style={styles.footer}>
        <Text style={styles.versionText}>Version 1.0.0 • SIGMA Developers</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    // 🍏 Ajustement pour le mode immersif (StatusBar translucide)
    paddingTop: 60, 
    paddingBottom: 20,
    backgroundColor: '#FFF',
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 14,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#1A1A1A' },
  emptySpace: { width: 44 }, // Pour équilibrer le titre au centre
  scrollContent: { paddingHorizontal: 25, paddingTop: 10, paddingBottom: 100 },
  sectionTitle: { 
    fontSize: 11, 
    fontWeight: '800', 
    color: '#BBB', 
    letterSpacing: 1.2, 
    marginBottom: 15,
    textTransform: 'uppercase'
  },
  settingOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#FDFDFD', // Très subtil
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  optionText: { flex: 1, fontSize: 16, fontWeight: '600', color: '#333' },
  footer: { 
    position: 'absolute',
    bottom: 30, 
    left: 0, 
    right: 0, 
    alignItems: 'center' 
  },
  versionText: { color: '#DDD', fontSize: 11, fontWeight: '700', letterSpacing: 1 }
});
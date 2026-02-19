import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { loginUser } from '../src/services/authService';

export default function AccountListScreen() {
  const [savedAccounts, setSavedAccounts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      loadAccounts();
    }, [])
  );

  const loadAccounts = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('saved_accounts');
      const accounts = jsonValue ? JSON.parse(jsonValue) : [];
      setSavedAccounts(accounts);

      if (accounts.length === 0) {
        setTimeout(() => router.replace('/login_manual'), 200);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  // 🍏 FONCTION DE SUPPRESSION AVEC CONFIRMATION
  const handleLongPress = (index: number, fullName: string) => {
    Alert.alert(
      "Supprimer le compte",
      `Voulez-vous retirer le profil de ${fullName} ?`,
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Supprimer", 
          style: "destructive", 
          onPress: () => deleteAccount(index) 
        }
      ]
    );
  };

  const deleteAccount = async (index: number) => {
    try {
      const newAccounts = [...savedAccounts];
      newAccounts.splice(index, 1);
      await AsyncStorage.setItem('saved_accounts', JSON.stringify(newAccounts));
      setSavedAccounts(newAccounts);

      if (newAccounts.length === 0) {
        router.replace('/login_manual');
      }
    } catch (e) {
      Alert.alert("Erreur", "Impossible de supprimer le compte.");
    }
  };

  const handleQuickLogin = async (acc: any) => {
    setIsLoading(true);
    try {
      const result = await loginUser(acc.username, acc.password);
      if (result.success) {
        const targetPath = result.user.role === 'admin' ? '/admin_home' : '/home';
        setTimeout(() => {
          setIsLoading(false);
          router.replace({
            pathname: targetPath as any,
            params: { name: acc.full_name, language: 'fr' }
          }); 
        }, 300);
      } else {
        setIsLoading(false);
      Alert.alert("Erreur Debug", `Details: ${result.error || 'Erreur inconnue'}`);
      }
    } catch (error) {
      setIsLoading(false);
      Alert.alert("Erreur", "Une erreur réseau est survenue.");
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centeredLoader}>
        <ActivityIndicator size="large" color="#7CB342" />
        <Text style={styles.loaderText}>Ouverture de session... </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.hotelName}>SECRET DE JASMIN</Text>
        <Text style={styles.subtitle}>Sélectionnez votre profil</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {savedAccounts.map((acc, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.accountCard} 
            onPress={() => handleQuickLogin(acc)}
            // 🍏 AJOUT DE L'APPUI LONG ICI
            onLongPress={() => handleLongPress(index, acc.full_name)}
            delayLongPress={500} 
          >
            <View style={styles.avatar}>
              {acc.profile_image ? (
                <Image source={{ uri: acc.profile_image }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>{acc.full_name?.charAt(0) || '?'}</Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.accName}>{acc.full_name}</Text>
              <Text style={styles.accRole}>{acc.role === 'admin' ? 'Administrateur' : 'Personnel'}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#7CB342" />
          </TouchableOpacity>
        ))}

        <TouchableOpacity 
          style={styles.addAccountButton} 
          onPress={() => router.push('/login_manual')}
        >
          <Ionicons name="add-circle-outline" size={24} color="#7CB342" />
          <Text style={styles.addAccountText}>Utiliser un autre compte</Text>
        </TouchableOpacity>
      </ScrollView>

      <TouchableOpacity onPress={() => router.push('/signup')} style={styles.signupLink}>
        <Text style={styles.signupText}>
          Nouveau membre ? <Text style={{fontWeight: '900'}}>Créer un compte</Text>
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  centeredLoader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' },
  loaderText: { marginTop: 15, color: '#7CB342', fontWeight: '600' },
  header: { alignItems: 'center', marginTop: 50, marginBottom: 20 },
  hotelName: { fontSize: 30, fontWeight: '900', color: '#7CB342', letterSpacing: 2 },
  subtitle: { color: '#333', fontWeight: '600', marginTop: 5 },
  list: { padding: 25 },
  accountCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#F9F9F9', 
    padding: 15, 
    borderRadius: 20, 
    marginBottom: 15, 
    borderWidth: 1, 
    borderColor: '#DCEDC8' 
  },
  avatar: { 
    width: 55, 
    height: 55, 
    borderRadius: 27.5, 
    backgroundColor: '#7CB342', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 15, 
    overflow: 'hidden' 
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { color: '#FFF', fontWeight: 'bold', fontSize: 22 },
  accName: { fontSize: 18, fontWeight: '700', color: '#333' },
  accRole: { fontSize: 12, color: '#7e7e7e', fontWeight: '600', textTransform: 'uppercase' },
  addAccountButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: 18, 
    marginTop: 10,
    borderWidth: 2,
    borderColor: '#F1F8E9',
    borderStyle: 'dashed',
    borderRadius: 20
  },
  addAccountText: { marginLeft: 10, color: '#7CB342', fontWeight: '700' },
  signupLink: { 
    position: 'absolute', 
    bottom: 65, 
    width: '100%', 
    alignItems: 'center' 
  },
  signupText: { color: '#AED581', fontSize: 14 }
});
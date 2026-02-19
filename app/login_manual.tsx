import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { loginUser } from '../src/services/authService';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [savedAccounts, setSavedAccounts] = useState<any[]>([]);
  const router = useRouter();

  // On charge quand même les comptes en arrière-plan pour pouvoir mettre à jour la liste
  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem('saved_accounts');
        if (jsonValue != null) {
          setSavedAccounts(JSON.parse(jsonValue));
        }
      } catch (e) {
        console.error("Erreur de lecture", e);
      }
    };
    loadAccounts();
  }, []);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }

    const result = await loginUser(username, password);

    if (result.success) {
      // SAUVEGARDE SILENCIEUSE 🍏
      // On enregistre pour que la liste soit à jour ailleurs dans l'app
      try {
        const newAccount = { 
          username: username, 
          password: password, 
          full_name: result.user.full_name, 
          role: result.user.role,
          profile_image: result.user.profile_image,
          assigned_section: result.user.assigned_section,
          language: result.user.language
        };

        const filtered = savedAccounts.filter(acc => acc.username !== username);
        const updated = [newAccount, ...filtered].slice(0, 5);
        
        await AsyncStorage.setItem('saved_accounts', JSON.stringify(updated));
      } catch (e) {
        console.error("Erreur de sauvegarde", e);
      }

      const targetPath = result.user.role === 'admin' ? '/admin_home' : '/home';

      router.replace({
        pathname: targetPath,
        params: { 
          name: result.user.full_name, 
          section: result.user.assigned_section,
          language: result.user.language,
          role: result.user.role 
        }
      });
    } else {
      Alert.alert("Échec", result.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerArea}>
          <Text style={styles.hotelName}>SECRET DE JASMIN</Text>
          <View style={styles.underline} />
        </View>
        
        {/* LA LISTE A ÉTÉ SUPPRIMÉE D'ICI POUR RESTER PROPRE 🍏 */}

        <View style={styles.formArea}>
          <Text style={styles.loginTitle}>Connexion / Sign In</Text>

          <TextInput
            style={styles.input}
            placeholder="Nom d'utilisateur"
            placeholderTextColor="#888"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Mot de passe"
            placeholderTextColor="#888"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>SE CONNECTER</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.signupButton} 
            onPress={() => router.push('/signup')}
          >
            <Text style={styles.signupButtonText}>CRÉER UN COMPTE</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footerText}> SIGMA Developers• 2026</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flexGrow: 1, 
    backgroundColor: '#FFFFFF', 
    padding: 25, 
    justifyContent: 'center' 
  },
  headerArea: {
    alignItems: 'center',
    marginBottom: 40
  },
  hotelName: { 
    fontSize: 28, 
    fontWeight: '900', 
    color: '#7CB342', 
    letterSpacing: 2
  },
  underline: {
    height: 4,
    width: 60,
    backgroundColor: '#8BC34A', 
    marginTop: 5,
    borderRadius: 2
  },
  formArea: {
    backgroundColor: '#F9F9F9', 
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#DCEDC8' 
  },
  loginTitle: {
    fontSize: 16,
    color: '#558B2F', 
    marginBottom: 20,
    fontWeight: '600',
    textAlign: 'center'
  },
  input: { 
    backgroundColor: '#FFFFFF', 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 15, 
    borderWidth: 1, 
    borderColor: '#DCEDC8' 
  },
  button: { 
    backgroundColor: '#7CB342', 
    padding: 18, 
    borderRadius: 10, 
    alignItems: 'center',
    marginTop: 10,
    elevation: 3
  },
  buttonText: { 
    color: '#FFFFFF', 
    fontWeight: 'bold', 
    fontSize: 16 
  },
  signupButton: {
    marginTop: 20,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#7CB342',
    borderRadius: 10,
    borderStyle: 'dashed'
  },
  signupButtonText: {
    color: '#558B2F',
    fontWeight: '700',
    fontSize: 12
  },
  footerText: {
    textAlign: 'center',
    color: '#AED581', 
    fontSize: 12,
    marginTop: 30
  }
});
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { supabase } from '../src/services/supabaseClient';

export default function SignUpScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('staff');
  const [adminKey, setAdminKey] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const scrollViewRef = useRef<ScrollView>(null);
  const router = useRouter();
  const SECRET_ADMIN_KEY = "secret"; 

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert("Permission refusée", "L'accès aux photos est requis.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleSignUp = async () => {
    // Nettoyage des entrées pour éviter les erreurs "invalid email"
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim();

    if (!fullName || !cleanEmail || !cleanUsername || !password) {
      Alert.alert("Erreur", "Tous les champs sont obligatoires 🍏");
      return;
    }

    if (role === 'admin' && adminKey !== SECRET_ADMIN_KEY) {
      Alert.alert("Accès Refusé", "La clé de validation administrateur est incorrecte.");
      return;
    }

    setIsLoading(true);
    
    try {
      // 1. Inscription Auth (Sans vérification si désactivé sur Supabase)
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: cleanEmail,
        password: password,
        options: {
          data: { 
            full_name: fullName, 
            username: cleanUsername,
            role: role,
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("Utilisateur non créé.");

      // 2. Insertion Table Public Users
      const { error: insertError } = await supabase
        .from('users')
        .insert([{ 
          user_id: authData.user.id, 
          full_name: fullName, 
          email: cleanEmail, 
          username: cleanUsername, 
          password: password, 
          role: role,
          language_preference: 'fr',
          profile_image: profileImage,
          assigned_section: role === 'admin' ? 'all' : 'room_cleaning'
        }]);

      if (insertError) throw insertError;

      // 3. Connexion Automatique
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: password,
      });

      if (signInError) throw signInError;

      // 4. Sauvegarde locale
      const jsonValue = await AsyncStorage.getItem('saved_accounts');
      let savedAccounts = jsonValue ? JSON.parse(jsonValue) : [];
      const newAccount = {
        username: cleanUsername,
        password: password,
        full_name: fullName,
        role,
        profile_image: profileImage,
      };
      const filtered = savedAccounts.filter((acc: any) => acc.username !== cleanUsername);
      const updated = [newAccount, ...filtered].slice(0, 5);
      await AsyncStorage.setItem('saved_accounts', JSON.stringify(updated));

      // 5. Redirection Dashboard
      router.replace({
        pathname: '/home',
        params: { name: fullName }
      });

    } catch (err: any) {
      console.error("Erreur détaillée:", err);
      Alert.alert("Erreur", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={{ flex: 1, backgroundColor: '#FFFFFF' }}
    >
      <ScrollView ref={scrollViewRef} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        <Text style={styles.title}>INSCRIPTION</Text>
        
        <View style={styles.photoPickerContainer}>
          <TouchableOpacity style={styles.imageCircle} onPress={pickImage}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.previewImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera" size={30} color="#7CB342" />
                <Text style={styles.photoLabel}>PHOTO</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        
        <View style={styles.formArea}>
          <Text style={styles.label}>Informations Personnelles</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Nom complet" 
            value={fullName} 
            onChangeText={setFullName} 
          />
          <TextInput 
            style={styles.input} 
            placeholder="Email" 
            value={email} 
            onChangeText={setEmail} 
            keyboardType="email-address" 
            autoCapitalize="none" 
          />
          <TextInput 
            style={styles.input} 
            placeholder="Nom d'utilisateur" 
            value={username} 
            onChangeText={setUsername} 
            autoCapitalize="none" 
          />
          <TextInput 
            style={styles.input} 
            placeholder="Mot de passe" 
            secureTextEntry 
            value={password} 
            onChangeText={setPassword} 
          />

          <Text style={styles.label}>Type de compte</Text>
          <View style={styles.toggleContainer}>
            <TouchableOpacity 
              style={[styles.toggleOption, role === 'staff' && styles.toggleSelected]} 
              onPress={() => setRole('staff')}
            >
              <Text style={role === 'staff' ? styles.toggleTextSelected : styles.toggleText}>Personnel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.toggleOption, role === 'admin' && styles.toggleSelected]} 
              onPress={() => setRole('admin')}
            >
              <Text style={role === 'admin' ? styles.toggleTextSelected : styles.toggleText}>Admin</Text>
            </TouchableOpacity>
          </View>

          {role === 'admin' && (
            <View style={styles.adminKeyArea}>
              <Text style={styles.adminLabel}>Clé de validation Admin :</Text>
              <TextInput 
                style={[styles.input, styles.inputAdmin]} 
                placeholder="Code secret" 
                secureTextEntry 
                value={adminKey} 
                onChangeText={setAdminKey} 
              />
            </View>
          )}

          <TouchableOpacity style={styles.button} onPress={handleSignUp} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>CRÉER ET ENTRER</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Retour à la connexion</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 25, paddingBottom: 60 },
  title: { fontSize: 28, fontWeight: '900', color: '#7CB342', marginBottom: 20, textAlign: 'center', marginTop: 40 },
  photoPickerContainer: { alignItems: 'center', marginBottom: 25 },
  imageCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F1F8E9', borderWidth: 2, borderColor: '#DCEDC8', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', borderStyle: 'dashed' },
  previewImage: { width: '100%', height: '100%' },
  imagePlaceholder: { alignItems: 'center' },
  photoLabel: { fontSize: 10, color: '#7CB342', fontWeight: 'bold', marginTop: 2 },
  formArea: { backgroundColor: '#F9F9F9', padding: 20, borderRadius: 20, borderWidth: 1, borderColor: '#DCEDC8' },
  label: { fontSize: 13, fontWeight: 'bold', color: '#558B2F', marginBottom: 8, marginTop: 12, textTransform: 'uppercase' },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#DCEDC8', padding: 15, borderRadius: 12, marginBottom: 15 },
  toggleContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  toggleOption: { flex: 0.48, padding: 12, borderWidth: 1, borderColor: '#DCEDC8', borderRadius: 12, alignItems: 'center' },
  toggleSelected: { backgroundColor: '#7CB342', borderColor: '#7CB342' },
  toggleText: { color: '#7CB342', fontWeight: '600' },
  toggleTextSelected: { color: '#FFF', fontWeight: 'bold' },
  adminKeyArea: { marginTop: 10, padding: 15, backgroundColor: '#E8F5E9', borderRadius: 12, marginBottom: 20, borderLeftWidth: 5, borderLeftColor: '#2E7D32' },
  adminLabel: { fontSize: 12, color: '#2E7D32', fontWeight: 'bold', marginBottom: 8 },
  inputAdmin: { marginBottom: 0, borderColor: '#2E7D32', backgroundColor: '#FFF' },
  button: { backgroundColor: '#7CB342', padding: 20, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  backButton: { marginTop: 20, alignItems: 'center' },
  backButtonText: { color: '#888', textDecorationLine: 'underline' }
});
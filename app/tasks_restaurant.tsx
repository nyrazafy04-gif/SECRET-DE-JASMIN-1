import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../src/services/supabaseClient';

// Interface pour les tâches venant de la BDD
interface Task {
  id: string; // ou task_id selon votre table
  label: string; // ou description_fr selon votre table
}

export default function RestaurantTasks() {
  const router = useRouter();
  const { name } = useLocalSearchParams();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkedTasks, setCheckedTasks] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    fetchRestaurantTasks();
  }, []);

  // 🍏 RÉCUPÉRATION DYNAMIQUE DEPUIS SUPABASE
  const fetchRestaurantTasks = async () => {
    try {
      setLoading(true);
      // Remplacez 'restaurant_tasks' par le nom exact de votre table dans Supabase
      const { data, error } = await supabase
        .from('restaurant_tasks') 
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;
      setTasks(data || []);
    } catch (error: any) {
      console.error("Erreur chargement tâches restaurant:", error.message);
      Alert.alert("Erreur", "Impossible de charger les tâches restaurant.");
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (id: string) => {
    setCheckedTasks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleValidate = async () => {
    const completedCount = Object.values(checkedTasks).filter(v => v).length;

    if (tasks.length === 0) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        Alert.alert("Erreur", "Session expirée");
        return;
      }

      // Insertion dans la table 'history'
      const { error } = await supabase
        .from('history')
        .insert([{
          user_id: user.id,
          user_name: name || "Collaborateur Restaurant",
          section: 'Restaurant',
          room_number: null,
          tasks_completed: completedCount,
          total_tasks: tasks.length,
          created_at: new Date().toISOString()
        }]);

      if (error) throw error;

      Alert.alert(
        "Validation réussie 🍏",
        `Zone Restaurant\n${completedCount}/${tasks.length} tâches effectuées.`,
        [{ text: "OK", onPress: () => router.back() }]
      );

    } catch (error) {
      console.error("Erreur insertion:", error);
      Alert.alert("Erreur", "Échec envoi rapport");
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#7CB342" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Zone Restaurant</Text>
            <Text style={styles.headerSubtitle}>Agent : {name}</Text>
          </View>
        </View>

        {/* Liste des tâches dynamique */}
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Aucune tâche trouvée pour ce secteur.</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.taskCard, checkedTasks[item.id] && styles.taskCardChecked]} 
              onPress={() => toggleTask(item.id)}
              activeOpacity={0.8}
            >
              <View style={styles.taskInfo}>
                <View style={[styles.checkbox, checkedTasks[item.id] && styles.checkboxChecked]}>
                  {checkedTasks[item.id] && <Ionicons name="checkmark" size={18} color="#FFF" />}
                </View>
                <Text style={[styles.taskLabel, checkedTasks[item.id] && styles.taskLabelChecked]}>
                  {item.label}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />

        {/* Pied de page avec bouton de validation */}
        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.validateButton, tasks.length === 0 && { opacity: 0.5 }]} 
            onPress={handleValidate}
            disabled={tasks.length === 0}
          >
            <Text style={styles.validateButtonText}>Valider le secteur</Text>
            <Ionicons name="cloud-upload-outline" size={20} color="#FFF" style={{ marginLeft: 10 }} />
          </TouchableOpacity>
        </View>

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FBF8' },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F8E9',
  },
  backButton: { marginRight: 15, padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#333' },
  headerSubtitle: { fontSize: 13, color: '#7CB342', fontWeight: '600' },
  listContent: { padding: 20, paddingBottom: 100 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontSize: 16 },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 18,
    borderRadius: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  taskCardChecked: { borderColor: '#7CB342', backgroundColor: '#F1F8E9' },
  taskInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#7CB342',
    marginRight: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: { backgroundColor: '#7CB342' },
  taskLabel: { fontSize: 16, color: '#444', fontWeight: '500' },
  taskLabelChecked: { color: '#7CB342', textDecorationLine: 'line-through' },
  footer: { 
    padding: 20, 
    backgroundColor: '#FFF', 
    borderTopWidth: 1, 
    borderTopColor: '#EEE',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0
  },
  validateButton: {
    backgroundColor: '#7CB342',
    flexDirection: 'row',
    height: 55,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  validateButtonText: { color: '#FFF', fontSize: 18, fontWeight: '800' },
});
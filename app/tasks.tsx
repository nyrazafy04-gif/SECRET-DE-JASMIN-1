import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { supabase } from '../src/services/supabaseClient';

export default function TasksScreen() {
  const [tasks, setTasks] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [checkedTasks, setCheckedTasks] = useState({});
  const [selectedRoom, setSelectedRoom] = useState(''); 
  
  const { section, name } = useLocalSearchParams(); 
  const router = useRouter();

  const roomList = Array.from({ length: 20 }, (_, i) => (i + 1).toString());

  useEffect(() => {
    fetchTasks();
  }, [section]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      let tableName = 'room_cleaning_tasks';
      if (section === 'compound_cleaning') tableName = 'compound_cleaning_tasks';
      if (section === 'restaurant_cleaning') tableName = 'restaurant_cleaning_tasks';

      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order('display_order', { ascending: true });
      
      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error(error);
      Alert.alert("Erreur", "Impossible de charger les tâches.");
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (code: string) => {
    setCheckedTasks(prev => ({ ...prev, [code]: !prev[code] }));
  };

  const handleValidate = async () => {
    if (!selectedRoom && section !== 'compound_cleaning') {
      Alert.alert("Attention", "Veuillez sélectionner un numéro de chambre 🍏");
      return;
    }

    setSubmitting(true);
    try {
      // 🍏 MISE À JOUR : On envoie total_tasks pour que l'historique affiche le bon score
      const { error } = await supabase.from('history').insert([
        {
          full_name: name || "Personnel", 
          section: section || 'non_defini', 
          room_number: selectedRoom || 'Général',
          task_responses: checkedTasks, 
          total_tasks: tasks.length, // <-- CETTE LIGNE EST CRUCIALE
          created_at: new Date().toISOString() 
        }
      ]);

      if (error) throw error;

      Alert.alert("Succès", `Rapport envoyé avec succès !`);
      
      setCheckedTasks({});
      setSelectedRoom('');
      router.replace('/history'); 

    } catch (error: any) {
      console.error("Erreur insertion:", error);
      Alert.alert("Erreur Base de Données", error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#7CB342" /></View>;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#558B2F" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.title}>LISTE DES TÂCHES</Text>
          <Text style={styles.agentName}>Agent : {name}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        
        {section !== 'compound_cleaning' && (
          <View style={styles.roomContainer}>
            <Text style={styles.roomLabel}>SÉLECTIONNEZ LA CHAMBRE :</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.roomScroll}>
              {roomList.map((room) => (
                <TouchableOpacity 
                  key={room} 
                  style={[styles.roomBadge, selectedRoom === room && styles.roomBadgeSelected]}
                  onPress={() => { setSelectedRoom(room); }}
                >
                  <Text style={[styles.roomBadgeText, selectedRoom === room && styles.roomBadgeTextSelected]}>{room}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.sectionContainer}>
          <Text style={styles.listTitle}>
            {(!selectedRoom && section !== 'compound_cleaning') ? "<- Choisissez une chambre" : `Tâches à effectuer (${tasks.length})`}
          </Text>
          
          {tasks.map(item => {
             const taskKey = item.task_code || item.id.toString();
             const isChecked = !!checkedTasks[taskKey];
             
             if (section !== 'compound_cleaning' && !selectedRoom) return null;

             return (
                <TouchableOpacity 
                    key={taskKey}
                    style={[styles.taskItem, isChecked && styles.taskItemChecked]} 
                    onPress={() => toggleTask(taskKey)}
                >
                    <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
                      {isChecked && <Ionicons name="checkmark" size={18} color="white" />}
                    </View>
                    <View style={styles.textContainer}>
                      <Text style={[styles.taskText, isChecked && styles.taskTextChecked]}>
                          {item.description_fr}
                      </Text>
                      <Text style={styles.taskSubText}>{item.description_en}</Text>
                    </View>
                </TouchableOpacity>
             );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.submitButton, 
            ((!selectedRoom && section !== 'compound_cleaning') || submitting) && styles.submitButtonDisabled
          ]}
          onPress={handleValidate}
          disabled={submitting || (!selectedRoom && section !== 'compound_cleaning')}
        >
          {submitting ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitButtonText}>VALIDER LE RAPPORT</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 20, paddingTop: 60, backgroundColor: '#F1F8E9' },
    headerTitleContainer: { marginLeft: 15 },
    backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', elevation: 2 },
    title: { fontSize: 18, fontWeight: '900', color: '#558B2F' },
    agentName: { fontSize: 12, color: '#7CB342', fontWeight: 'bold' },
    sectionContainer: { padding: 20 },
    roomContainer: { paddingVertical: 15, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
    roomLabel: { fontSize: 11, fontWeight: '900', color: '#7CB342', marginLeft: 20, marginBottom: 10 },
    roomScroll: { paddingLeft: 20, paddingRight: 10 },
    roomBadge: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#F9F9F9', marginRight: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#EEEEEE' },
    roomBadgeSelected: { backgroundColor: '#7CB342', borderColor: '#7CB342' },
    roomBadgeText: { color: '#666', fontWeight: 'bold', fontSize: 16 },
    roomBadgeTextSelected: { color: '#FFF' },
    listTitle: { fontSize: 11, fontWeight: '800', color: '#BBB', marginBottom: 15, textTransform: 'uppercase' },
    taskItem: { flexDirection: 'row', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 18, marginBottom: 10, alignItems: 'center', borderWidth: 1, borderColor: '#F0F0F0' },
    taskItemChecked: { backgroundColor: '#F9FBE7', borderColor: '#DCEDC8' },
    checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: '#7CB342', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    checkboxChecked: { backgroundColor: '#7CB342', borderColor: '#7CB342' },
    textContainer: { flex: 1 },
    taskText: { fontSize: 14, color: '#333', fontWeight: '600' },
    taskTextChecked: { color: '#AAA', textDecorationLine: 'line-through' },
    taskSubText: { fontSize: 12, color: '#CCC', marginTop: 2 },
    footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#EEE' },
    submitButton: { backgroundColor: '#7CB342', padding: 18, borderRadius: 15, alignItems: 'center' },
    submitButtonDisabled: { backgroundColor: '#F5F5F5' },
    submitButtonText: { color: 'white', fontWeight: '900', fontSize: 16 }
});
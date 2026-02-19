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
import { supabase } from '../src/services/supabaseClient';

// Interface alignée sur votre table Supabase
interface Task {
    task_code: string;
    description_fr: string;
    description_en: string;
}

export default function CompoundTasksScreen() {
    const router = useRouter();
    const { name } = useLocalSearchParams();
    
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});

    useEffect(() => {
        fetchTasks();
    }, []);

    // 🍏 RÉCUPÉRATION DES TÂCHES DEPUIS SUPABASE
    const fetchTasks = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('compound_cleaning_tasks') // Nom de votre table
                .select('task_code, description_fr, description_en') 
                .eq('is_active', true) // On ne prend que les tâches actives
                .order('task_code', { ascending: true });

            if (error) throw error;
            
            setTasks(data || []);
        } catch (error: any) {
            console.error("Erreur fetchTasks:", error.message);
            Alert.alert("Erreur", "Impossible de charger les tâches depuis la base de données.");
        } finally {
            setLoading(false);
        }
    };

    const toggleTask = (code: string) => {
        setCheckedTasks(prev => ({ ...prev, [code]: !prev[code] }));
    };

    // 🍏 VALIDATION ET ENVOI VERS L'HISTORIQUE
    const handleValidate = async () => {
        const completedCount = Object.values(checkedTasks).filter(v => v).length;

        if (tasks.length === 0) return;

        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                Alert.alert("Erreur", "Session expirée. Veuillez vous reconnecter.");
                return;
            }

            const { error } = await supabase
                .from('history')
                .insert([{
                    user_id: user.id,
                    user_name: name || "Collaborateur",
                    section: 'Complexe',
                    room_number: null,
                    tasks_completed: completedCount,
                    total_tasks: tasks.length,
                    created_at: new Date().toISOString()
                }]);

            if (error) throw error;

            Alert.alert(
                "Validation réussie 🍏",
                `Secteur : Complexe\nTâches : ${completedCount}/${tasks.length} effectuées.`,
                [{ 
                    text: "OK", 
                    onPress: () => router.back() // Retour au dashboard
                }]
            );
        } catch (error: any) {
            console.error("Erreur insertion history:", error.message);
            Alert.alert("Erreur", "Impossible d'enregistrer le rapport.");
        }
    };

    const renderItem = ({ item }: { item: Task }) => {
        const isChecked = !!checkedTasks[item.task_code];
        return (
            <TouchableOpacity 
                style={[styles.taskItem, isChecked && styles.taskItemChecked]} 
                onPress={() => toggleTask(item.task_code)}
                activeOpacity={0.7}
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
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#7CB342" />
                <Text style={{ marginTop: 10, color: '#7CB342' }}>Chargement des tâches...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={26} color="#558B2F" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.title}>ZONE COMPLEXE</Text>
                    <Text style={styles.agentName}>Agent : {name || "Personnel"}</Text>
                </View>
            </View>

            <FlatList
                data={tasks}
                renderItem={renderItem}
                keyExtractor={(item) => item.task_code}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={
                    <View>
                        <Text style={styles.listTitle}>Détails de l'inspection</Text>
                        <Text style={styles.sectionBadge}>SECTEUR COMPLEXE</Text>
                    </View>
                }
                ListEmptyComponent={
                    <Text style={{ textAlign: 'center', marginTop: 50, color: '#AAA' }}>
                        Aucune tâche disponible pour ce secteur.
                    </Text>
                }
            />

            <View style={styles.footer}>
                <TouchableOpacity 
                    style={[styles.submitButton, tasks.length === 0 && { backgroundColor: '#CCC' }]}
                    onPress={handleValidate}
                    disabled={tasks.length === 0}
                >
                    <Text style={styles.submitButtonText}>VALIDER L'INSPECTION</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        paddingHorizontal: 20,
        paddingBottom: 20,
        paddingTop: 60, 
        backgroundColor: '#F1F8E9',
        borderBottomWidth: 1, 
        borderBottomColor: '#DCEDC8' 
    },
    headerTitleContainer: { marginLeft: 15 },
    backButton: { 
        width: 40, 
        height: 40, 
        borderRadius: 20, 
        backgroundColor: '#FFFFFF', 
        justifyContent: 'center', 
        alignItems: 'center',
        elevation: 2,
    },
    title: { fontSize: 18, fontWeight: '900', color: '#558B2F' },
    agentName: { fontSize: 11, color: '#7CB342', fontWeight: 'bold', marginTop: -2 },
    listContent: { padding: 20, paddingBottom: 120 },
    listTitle: { fontSize: 13, fontWeight: '800', color: '#BBB', marginBottom: 5, textTransform: 'uppercase' },
    sectionBadge: { fontSize: 11, fontWeight: '900', color: '#7CB342', marginBottom: 15, letterSpacing: 1 },
    taskItem: { 
        flexDirection: 'row', backgroundColor: '#FFFFFF', padding: 16, 
        borderRadius: 18, marginBottom: 10, alignItems: 'center', 
        borderWidth: 1, borderColor: '#F0F0F0'
    },
    taskItemChecked: { backgroundColor: '#F9FBE7', borderColor: '#DCEDC8' },
    checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: '#7CB342', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    checkboxChecked: { backgroundColor: '#7CB342', borderColor: '#7CB342' },
    textContainer: { flex: 1 },
    taskText: { fontSize: 15, color: '#333', fontWeight: '600' },
    taskTextChecked: { color: '#AAA', textDecorationLine: 'line-through' },
    taskSubText: { fontSize: 12, color: '#CCC', marginTop: 2 },
    footer: { 
        padding: 20, 
        backgroundColor: '#FFF',
        borderTopWidth: 1, 
        borderTopColor: '#EEEEEE',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0
    },
    submitButton: { backgroundColor: '#7CB342', padding: 18, borderRadius: 15, alignItems: 'center' },
    submitButtonText: { color: 'white', fontWeight: '900', fontSize: 16 }
});
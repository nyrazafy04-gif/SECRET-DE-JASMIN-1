import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { supabase } from '../src/services/supabaseClient';

type PendingTask = {
    id: string;
    section: string;
    description_fr: string;
    description_en: string;
};

export default function AdminAddTaskScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    
    const [section, setSection] = useState('room_cleaning'); 
    const [taskDetailFr, setTaskDetailFr] = useState('');
    const [taskDetailEn, setTaskDetailEn] = useState('');
    const [taskList, setTaskList] = useState<PendingTask[]>([]);

    const addToList = () => {
        if (!taskDetailFr.trim()) {
            Alert.alert("Erreur", "Veuillez remplir au moins la description en français.");
            return;
        }

        const newTask: PendingTask = {
            id: Math.random().toString(36).substr(2, 9),
            section,
            description_fr: taskDetailFr.trim(),
            description_en: taskDetailEn.trim() || "No English description",
        };

        setTaskList([...taskList, newTask]);
        setTaskDetailFr('');
        setTaskDetailEn('');
    };

    const removeTask = (id: string) => {
        setTaskList(taskList.filter(t => t.id !== id));
    };

    const handleFinalSave = async () => {
        let tasksToProcess = [...taskList];
        
        // On ajoute la tâche en cours si le champ FR n'est pas vide
        if (taskDetailFr.trim() !== '') {
            tasksToProcess.push({
                id: 'current-input',
                section,
                description_fr: taskDetailFr.trim(),
                description_en: taskDetailEn.trim() || "No English description",
            });
        }

        if (tasksToProcess.length === 0) {
            Alert.alert("Erreur", "Veuillez saisir au moins une tâche.");
            return;
        }

        setLoading(true);
        try {
            for (const task of tasksToProcess) {
                let tableName = '';
                
                if (task.section === 'room_cleaning') tableName = 'room_cleaning_tasks';
                else if (task.section === 'restaurant') tableName = 'restaurant_tasks';
                else if (task.section === 'compound_cleaning') tableName = 'compound_cleaning_tasks';

                const { error } = await supabase.from(tableName).insert([
                    {
                        description_fr: task.description_fr,
                        description_en: task.description_en, 
                        display_order: 100,
                        is_active: true,
                        task_code: `ADD-${Date.now()}-${Math.floor(Math.random() * 1000)}`
                    }
                ]);

                if (error) throw new Error(`Erreur table ${tableName}: ${error.message}`);
            }

            Alert.alert("Succès 🍏", "Toutes les tâches ont été enregistrées !");
            setTaskList([]);
            setTaskDetailFr('');
            setTaskDetailEn('');
            router.back();
        } catch (e: any) {
            Alert.alert("Erreur", e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
            
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
                        <Ionicons name="close" size={26} color="#1A1A1A" />
                    </TouchableOpacity>
                    <Text style={styles.title}>Nouvelle Tâche</Text>
                    <View style={{ width: 44 }} />
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                    
                    {taskList.length > 0 && (
                        <View style={styles.previewContainer}>
                            <Text style={styles.label}>TÂCHES PRÊTES ({taskList.length})</Text>
                            {taskList.map((item) => (
                                <View key={item.id} style={styles.taskBadge}>
                                    <View style={{flex: 1}}>
                                        <Text style={styles.badgeTitle}>
                                            {item.section === 'room_cleaning' ? 'HÔTEL' : 
                                             item.section === 'restaurant' ? 'RESTAURANT' : 'COMPLEXE'}
                                        </Text>
                                        <Text style={styles.badgeDesc} numberOfLines={1}>FR: {item.description_fr}</Text>
                                        <Text style={[styles.badgeDesc, {color: '#888'}]} numberOfLines={1}>EN: {item.description_en}</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => removeTask(item.id)}>
                                        <Ionicons name="trash-outline" size={18} color="#FF5252" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                            <View style={styles.divider} />
                        </View>
                    )}

                    <Text style={styles.label}>SECTEUR</Text>
                    <View style={styles.row}>
                        {[
                            { id: 'room_cleaning', label: 'Hôtel' }, 
                            { id: 'restaurant', label: 'Resto' },
                            { id: 'compound_cleaning', label: 'Complexe' }
                        ].map((s) => (
                            <TouchableOpacity 
                                key={s.id} 
                                style={[styles.chip, section === s.id && styles.chipActive]} 
                                onPress={() => setSection(s.id)}
                            >
                                <Text style={[styles.chipText, section === s.id && styles.chipTextActive]}>{s.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* DESCRIPTION FRANÇAISE */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, {color: '#7CB342'}]}>DESCRIPTION (FRANÇAIS)</Text>
                        <TextInput 
                            style={[styles.input, styles.textArea]} 
                            placeholder="Ex: Nettoyer le sol..." 
                            multiline 
                            value={taskDetailFr} 
                            onChangeText={setTaskDetailFr} 
                        />
                    </View>

                    {/* DESCRIPTION ANGLAISE */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, {color: '#558B2F'}]}>DESCRIPTION (ENGLISH)</Text>
                        <TextInput 
                            style={[styles.input, styles.textArea, {borderColor: '#E0E0E0'}]} 
                            placeholder="Ex: Clean the floor..." 
                            multiline 
                            value={taskDetailEn} 
                            onChangeText={setTaskDetailEn} 
                        />
                    </View>

                    <TouchableOpacity style={styles.addAnotherBtn} onPress={addToList}>
                        <Ionicons name="add-circle-outline" size={20} color="#7CB342" />
                        <Text style={styles.addAnotherText}>AJOUTER À LA LISTE D'ENVOI</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.saveBtn, loading && { opacity: 0.6 }]} 
                        onPress={handleFinalSave} 
                        disabled={loading}
                    >
                        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>VALIDER TOUT L'ENVOI</Text>}
                    </TouchableOpacity>
                    
                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    closeBtn: { width: 44, height: 44, backgroundColor: '#F5F5F5', borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    title: { fontSize: 18, fontWeight: '900', color: '#1A1A1A' },
    content: { paddingHorizontal: 25 },
    label: { fontSize: 10, fontWeight: '800', color: '#BBB', marginBottom: 10, letterSpacing: 1.2, textTransform: 'uppercase' },
    previewContainer: { marginBottom: 10 },
    taskBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F8E9', padding: 15, borderRadius: 16, marginBottom: 8, borderWidth: 1, borderColor: '#DCEDC8' },
    badgeTitle: { fontSize: 9, fontWeight: '900', color: '#558B2F', marginBottom: 2 },
    badgeDesc: { fontSize: 12, color: '#444' },
    divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 20 },
    row: { flexDirection: 'row', gap: 8, marginBottom: 25 },
    chip: { flex: 1, paddingVertical: 14, borderRadius: 16, backgroundColor: '#F9F9F9', alignItems: 'center', borderWidth: 1, borderColor: '#EEE' },
    chipActive: { backgroundColor: '#7CB342', borderColor: '#7CB342' },
    chipText: { fontSize: 12, fontWeight: '700', color: '#888' },
    chipTextActive: { color: '#FFF' },
    inputGroup: { marginBottom: 15 },
    input: { backgroundColor: '#FAFAFA', borderWidth: 1, borderColor: '#F0F0F0', borderRadius: 18, padding: 18, fontSize: 15 },
    textArea: { height: 90, textAlignVertical: 'top' },
    addAnotherBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 18, borderRadius: 18, borderWidth: 2, borderColor: '#7CB342', borderStyle: 'dashed', marginBottom: 25 },
    addAnotherText: { color: '#7CB342', fontWeight: '800', fontSize: 13, marginLeft: 8 },
    saveBtn: { backgroundColor: '#7CB342', padding: 22, borderRadius: 22, alignItems: 'center', elevation: 4 },
    saveBtnText: { color: '#FFF', fontWeight: '900', fontSize: 15 }
});
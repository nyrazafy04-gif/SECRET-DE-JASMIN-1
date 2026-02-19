import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { supabase } from '../src/services/supabaseClient';

type HistoryItem = {
    id: string;
    created_at: string;
    user_name: string;
    user_id: string;
    room_number: string;
    section: string;
    tasks_completed: number;
    total_tasks: number;
};

export default function HistorikaScreen() {
    const router = useRouter();
    const { userId, userName } = useLocalSearchParams();
    
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, [userId]);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            
            // Requête de base pour l'historique global
            let query = supabase
                .from('history')
                .select('*')
                .order('created_at', { ascending: false });

            // 🍏 FILTRAGE INTELLIGENT
            // Si on vient du profil d'un membre, on filtre
            if (userId && userName) {
                // On tente de filtrer par ID ou par NOM pour être sûr de trouver les données
                query = query.or(`user_id.eq.${userId},user_name.eq.${userName}`);
            }

            const { data, error } = await query;
            
            if (error) {
                // Si la colonne user_id n'existe vraiment pas (Erreur 42703)
                if (error.code === '42703' && userName) {
                    console.log("Colonne user_id manquante, repli sur user_name...");
                    const { data: retryData, error: retryError } = await supabase
                        .from('history')
                        .select('*')
                        .eq('user_name', userName)
                        .order('created_at', { ascending: false });
                    
                    if (retryError) throw retryError;
                    setHistory(retryData || []);
                } else {
                    throw error;
                }
            } else {
                setHistory(data || []);
            }

        } catch (err: any) {
            console.error("Erreur de récupération:", err.message);
            Alert.alert("Erreur", "Impossible de charger l'historique.");
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }: { item: HistoryItem }) => (
        <View style={styles.card}>
            <View style={styles.cardLeft}>
                <Text style={styles.roomText}>
                    {item.section === 'room_cleaning' ? `Chambre ${item.room_number}` : 
                     item.section === 'restaurant' ? 'Restaurant' :
                     item.section === 'compound_cleaning' ? 'Complexe' : item.section}
                </Text>
                <View style={styles.timeRow}>
                    <Ionicons name="time-outline" size={14} color="#999" />
                    <Text style={styles.timeText}>
                        {new Date(item.created_at).toLocaleDateString('fr-FR')} • {new Date(item.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </View>
                {/* On n'affiche le nom de l'agent QUE dans l'historique global */}
                {!userId && (
                    <View style={styles.agentBadge}>
                        <Ionicons name="person" size={12} color="#7CB342" />
                        <Text style={styles.agentName}>{item.user_name}</Text>
                    </View>
                )}
            </View>
            <View style={styles.cardRight}>
                <View style={[styles.scoreBadge, { backgroundColor: item.tasks_completed === item.total_tasks ? '#7CB342' : '#ff6969' }]}>
                    <Text style={styles.scoreText}>{item.tasks_completed}/{item.total_tasks}</Text>
                </View>
                <Text style={styles.percentText}>
                    {item.total_tasks > 0 ? Math.round((item.tasks_completed / item.total_tasks) * 100) : 0}%
                </Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            
            {/* HEADER 🍏 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="chevron-back" size={28} color="#1A1A1A" />
                </TouchableOpacity>
                <View style={styles.titleContainer}>
                    <Text style={styles.title}>{userId ? "Activités Agent" : "Historique Global"}</Text>
                    <View style={styles.statusChip}>
                        <View style={styles.dot} />
                        <Text style={styles.subtitle}>{userId ? userName : "Tous les services"}</Text>
                    </View>
                </View>
                <TouchableOpacity onPress={fetchHistory} style={styles.refreshBtn}>
                    <Ionicons name="refresh" size={22} color="#7CB342" />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#7CB342" />
                    <Text style={styles.loadingText}>Chargement des données...</Text>
                </View>
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="document-text-outline" size={60} color="#EEE" />
                            <Text style={styles.empty}>Aucun historique pour le moment.</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    header: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        paddingHorizontal: 20, 
        paddingTop: 20, 
        paddingBottom: 20,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5'
    },
    backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
    refreshBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-end' },
    titleContainer: { flex: 1, alignItems: 'center' },
    title: { fontSize: 17, fontWeight: '900', color: '#1A1A1A', letterSpacing: -0.5 },
    statusChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F8E9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginTop: 4 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#7CB342', marginRight: 6 },
    subtitle: { fontSize: 11, color: '#7CB342', fontWeight: '800', textTransform: 'uppercase' },
    listContent: { padding: 20, paddingBottom: 40 },
    card: { 
        flexDirection: 'row', 
        backgroundColor: '#FFF', 
        padding: 18, 
        borderRadius: 24, 
        marginBottom: 15, 
        alignItems: 'center', 
        borderWidth: 1, 
        borderColor: '#F0F0F0',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8
    },
    cardLeft: { flex: 1 },
    roomText: { fontSize: 16, fontWeight: '800', color: '#1A1A1A' },
    timeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 5 },
    timeText: { fontSize: 12, color: '#999', fontWeight: '500' },
    agentBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 5 },
    agentName: { fontSize: 13, color: '#7CB342', fontWeight: '700' },
    cardRight: { alignItems: 'center', marginLeft: 15 },
    scoreBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    scoreText: { color: '#FFF', fontWeight: '900', fontSize: 14 },
    percentText: { fontSize: 10, color: '#BBB', fontWeight: 'bold', marginTop: 4 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 10, color: '#999', fontWeight: '600' },
    emptyContainer: { alignItems: 'center', marginTop: 100 },
    empty: { textAlign: 'center', marginTop: 15, color: '#CCC', fontWeight: '700', fontSize: 15 }
});
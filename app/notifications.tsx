import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    SafeAreaView,
    SectionList,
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

type SectionData = {
    title: string;
    data: HistoryItem[];
};

export default function NotificationsScreen() {
    const router = useRouter();
    const [sections, setSections] = useState<SectionData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const getSectionTitle = (dateString: string) => {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);

        if (date.toDateString() === today.toDateString()) return "Aujourd'hui";
        if (date.toDateString() === yesterday.toDateString()) return "Hier";
        return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('history')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(100);

            if (error) throw error;

            const completedOnly = (data || []).filter(item => 
                item.tasks_completed === item.total_tasks && item.total_tasks > 0
            );

            const groups = completedOnly.reduce((acc: any, item) => {
                const title = getSectionTitle(item.created_at);
                if (!acc[title]) acc[title] = [];
                acc[title].push(item);
                return acc;
            }, {});

            const sectionArray = Object.keys(groups).map(title => ({
                title,
                data: groups[title]
            }));

            setSections(sectionArray);
        } catch (err: any) {
            console.error("Erreur notifications:", err.message);
        } finally {
            setLoading(false);
        }
    };

    const renderNotifItem = ({ item }: { item: HistoryItem }) => {
        const time = new Date(item.created_at).toLocaleTimeString('fr-FR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });

        return (
            <View style={styles.notifCard}>
                <View style={styles.accentBar} />
                <View style={styles.mainCardContent}>
                    <View style={styles.cardHeader}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="sparkles" size={16} color="#7CB342" />
                        </View>
                        <Text style={styles.notifCategory}>PAR {item.user_name.toUpperCase()}</Text>
                        <Text style={styles.notifTime}>{time}</Text>
                    </View>
                    
                    <Text style={styles.description}>
                        Le personnel <Text style={styles.boldUser}>{item.user_name}</Text> a fini de nettoyer 
                        <Text style={styles.boldDetail}> {item.section === 'room_cleaning' ? `la Chambre ${item.room_number}` : item.section}</Text>.
                    </Text>

                    {/* Footer Row : Perfection à gauche, Tâches à droite 🍏 */}
                    <View style={styles.footerRow}>
                        <View style={styles.perfectionBadge}>
                            <Ionicons name="checkmark-done-circle" size={14} color="#FFF" />
                            <Text style={styles.perfectionText}>PERFECTION 100%</Text>
                        </View>
                        
                        <View style={styles.taskBadgeRight}>
                            <Text style={styles.taskCountText}>{item.tasks_completed} tâches</Text>
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.mainContainer}>
            <StatusBar barStyle="dark-content" backgroundColor="white" />
            <SafeAreaView style={styles.safeArea}>
                
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
                        <Ionicons name="arrow-back-outline" size={26} color="#1A1A1A" />
                    </TouchableOpacity>
                    
                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>Notifications</Text>
                        <Text style={styles.headerSubtitle}>Missions réussies</Text>
                    </View>

                    <TouchableOpacity onPress={fetchNotifications} style={[styles.iconBtn, styles.refreshBtnBG]}>
                        <Ionicons name="reload" size={20} color="#7CB342" />
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <View style={styles.center}>
                        <ActivityIndicator size="large" color="#7CB342" />
                    </View>
                ) : (
                    <SectionList
                        sections={sections}
                        keyExtractor={(item) => item.id}
                        renderItem={renderNotifItem}
                        renderSectionHeader={({ section: { title } }) => (
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>{title}</Text>
                                <View style={styles.sectionLine} />
                            </View>
                        )}
                        contentContainerStyle={styles.listContent}
                        stickySectionHeadersEnabled={false}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View style={styles.emptyBox}>
                                <Ionicons name="ribbon-outline" size={50} color="#DDD" />
                                <Text style={styles.emptyTitle}>Aucun succès</Text>
                            </View>
                        }
                    />
                )}
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    mainContainer: { flex: 1, backgroundColor: '#FFF' },
    safeArea: { flex: 1, backgroundColor: '#F8F9FA' },
    header: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        paddingHorizontal: 20, 
        paddingTop: Platform.OS === 'android' ? 45 : 10, 
        paddingBottom: 20,
        backgroundColor: '#FFF',
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
        elevation: 8,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    headerCenter: { alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: '900', color: '#1A1A1A' },
    headerSubtitle: { fontSize: 11, color: '#7CB342', fontWeight: '700', textTransform: 'uppercase', marginTop: 2 },
    iconBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center', borderRadius: 12, backgroundColor: '#F5F5F5' },
    refreshBtnBG: { backgroundColor: '#F1F8E9' },
    
    sectionHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 25, marginBottom: 15, paddingHorizontal: 5 },
    sectionTitle: { fontSize: 13, fontWeight: '800', color: '#AAA', marginRight: 10 },
    sectionLine: { flex: 1, height: 1, backgroundColor: '#EEE' },

    listContent: { paddingHorizontal: 20, paddingBottom: 40 },
    notifCard: { 
        flexDirection: 'row',
        backgroundColor: '#FFF', 
        borderRadius: 20, 
        marginBottom: 12, 
        borderWidth: 1,
        borderColor: '#F2F2F2'
    },
    accentBar: { width: 4, backgroundColor: '#7CB342', borderTopLeftRadius: 20, borderBottomLeftRadius: 20 },
    mainCardContent: { flex: 1, padding: 15 },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    iconCircle: { width: 24, height: 24, borderRadius: 6, backgroundColor: '#F1F8E9', justifyContent: 'center', alignItems: 'center', marginRight: 8 },
    notifCategory: { flex: 1, fontSize: 9, fontWeight: '900', color: '#7CB342', letterSpacing: 1 },
    notifTime: { fontSize: 10, color: '#BBB', fontWeight: '700' },
    description: { fontSize: 13, color: '#444', lineHeight: 18, marginBottom: 12 },
    boldUser: { fontWeight: '900', color: '#1A1A1A' },
    boldDetail: { fontWeight: '800', color: '#7CB342' },
    
    // FOOTER AJUSTÉ
    footerRow: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
    },
    perfectionBadge: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        backgroundColor: '#7CB342', 
        paddingHorizontal: 8, 
        paddingVertical: 4, 
        borderRadius: 8, 
        gap: 4 
    },
    perfectionText: { color: '#FFF', fontSize: 8, fontWeight: '900' },
    taskBadgeRight: {
        backgroundColor: '#F5F5F5',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    taskCountText: { fontSize: 10, color: '#666', fontWeight: '700' },

    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyBox: { alignItems: 'center', marginTop: 100 },
    emptyTitle: { fontSize: 16, fontWeight: '800', color: '#CCC', marginTop: 10 }
});
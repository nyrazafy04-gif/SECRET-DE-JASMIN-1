import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { supabase } from '../src/services/supabaseClient';

type StaffMember = {
    id?: string;
    user_id?: string;
    full_name: string;
    assigned_section: string;
    language: string;
    profile_image?: string;
};

export default function AdminHomeScreen() {
    const router = useRouter();
    const { name, language } = useLocalSearchParams();
    const isEn = language === 'en';

    const [staffList, setStaffList] = useState<StaffMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [menuVisible, setMenuVisible] = useState(false);

    useEffect(() => {
        fetchStaff();
    }, []);

    const fetchStaff = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('role', 'staff')
                .order('full_name', { ascending: true });

            if (error) throw error;
            setStaffList(data || []);
        } catch (error: any) {
            console.error("Erreur Supabase:", error);
            Alert.alert(isEn ? "Error" : "Erreur", isEn ? "Could not load staff." : "Impossible de charger le personnel.");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        setMenuVisible(false);
        Alert.alert(
            isEn ? "Logout" : "Déconnexion",
            isEn ? "Exit admin panel?" : "Quitter le panneau d'administration ?",
            [
                { text: isEn ? "Stay" : "Rester", style: "cancel" },
                { text: isEn ? "Logout" : "Déconnexion", onPress: () => router.replace('/'), style: "destructive" }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

            {/* HEADER 🍏 */}
            <View style={styles.header}>
                <View style={styles.headerTextContent}>
                    <Text style={styles.welcomeText}>{isEn ? "Welcome back," : "Bienvenue,"}</Text>
                    <Text style={styles.userName}>{name || 'Admin'}</Text>
                    <View style={styles.adminBadgeContainer}>
                        <Text style={styles.adminBadgeText}>PANNEAU DE CONTRÔLE</Text>
                    </View>
                </View>

                <View style={styles.headerActions}>
                    {/* Icône Notification Rapide dans le Header */}
                    <TouchableOpacity 
                        style={styles.headerIconButton} 
                        onPress={() => router.push('/notifications')}
                    >
                        <Ionicons name="notifications" size={22} color="#7CB342" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.menuIconButton}
                        onPress={() => setMenuVisible(true)}
                    >
                        <Ionicons name="ellipsis-vertical" size={24} color="#1A1A1A" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* BOUTONS D'ACTION PRINCIPAUX */}
                <View style={styles.statsContainer}>
                    
                    {/* BOUTON EFFECTIF PERSONNEL */}
                    <TouchableOpacity 
                        style={styles.statBox} 
                        activeOpacity={0.8}
                        onPress={fetchStaff}
                    >
                        <View style={styles.statIconCircle}>
                            <Ionicons name="people" size={20} color="#7CB342" />
                        </View>
                        <Text style={styles.statNumber}>{staffList.length}</Text>
                        <Text style={styles.statLabel}>{isEn ? "Staff Members" : "Membres Staff"}</Text>
                    </TouchableOpacity>

                    {/* BOUTON HISTORIQUE GÉNÉRAL */}
                    <TouchableOpacity
                        style={[styles.statBox, styles.statBoxActive]}
                        onPress={() => router.push('/historika')} 
                        activeOpacity={0.8}
                    >
                        <View style={[styles.statIconCircle, { backgroundColor: '#FFFFFF' }]}>
                            <Ionicons name="time" size={20} color="#7CB342" />
                        </View>
                        <Text style={[styles.statNumber, { color: '#FFFFFF' }]}>{isEn ? "History" : "Historique"}</Text>
                        <Text style={[styles.statLabel, { color: '#FFFFFF', opacity: 0.8 }]}>
                            {isEn ? "All activities" : "Toutes les activités"}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* RÉPERTOIRE PERSONNEL */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.menuTitle}>{isEn ? "Staff Directory" : "État du personnel"}</Text>
                    <TouchableOpacity style={styles.refreshBtn} onPress={fetchStaff}>
                        <Ionicons name="refresh-circle" size={30} color="#7CB342" />
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color="#7CB342" style={{ marginTop: 40 }} />
                ) : (
                    staffList.map((item, index) => (
                        <TouchableOpacity 
                            key={item.id || index} 
                            style={styles.staffCard}
                            onPress={() => router.push({
                                pathname: '/historika',
                                params: { 
                                    userId: item.user_id || item.id, 
                                    userName: item.full_name 
                                }
                            })}
                        >
                            <View style={styles.staffAvatar}>
                                {item.profile_image ? (
                                    <Image source={{ uri: item.profile_image }} style={styles.avatarImg} />
                                ) : (
                                    <Text style={styles.avatarText}>
                                        {item.full_name ? item.full_name.charAt(0).toUpperCase() : '?'}
                                    </Text>
                                )}
                            </View>
                            <View style={styles.staffInfo}>
                                <Text style={styles.staffName}>{item.full_name}</Text>
                                <View style={styles.sectionRow}>
                                    <Ionicons name="business" size={14} color="#999" />
                                    <Text style={styles.staffSection}>
                                        {item.assigned_section === 'room_cleaning' ? (isEn ? ' Housekeeping' : ' Hôtel') :
                                         item.assigned_section === 'restaurant' ? (isEn ? ' Restaurant' : ' Restaurant') :
                                         item.assigned_section === 'compound_cleaning' ? (isEn ? ' Complex' : ' Complexe') :
                                         ` ${item.assigned_section}`}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.rightAction}>
                                <View style={[styles.langBadge, { backgroundColor: item.language === 'en' ? '#BBDEFB' : '#C8E6C9' }]}>
                                    <Text style={styles.langBadgeText}>{(item.language || 'fr').toUpperCase()}</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={18} color="#CCC" />
                            </View>
                        </TouchableOpacity>
                    ))
                )}
                
                <View style={{ height: 120 }} />
            </ScrollView>

            {/* FOOTER */}
            <View style={styles.footer}>
                <View style={styles.footerLine} />
                <Text style={styles.footerText}>SECRET DE JASMIN • SIGMA Developers</Text>
            </View>

            {/* MODAL MENU AVEC NOTIFICATION 🍏 */}
            <Modal visible={menuVisible} transparent={true} animationType="fade" onRequestClose={() => setMenuVisible(false)}>
                <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.dropdownMenu}>
                            {/* AJOUTER UNE TÂCHE */}
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => { setMenuVisible(false); router.push('/admin_add_task'); }}
                            >
                                <Ionicons name="add-circle-outline" size={22} color="#7CB342" />
                                <Text style={styles.menuItemText}>{isEn ? "Add New Task" : "Ajouter une tâche"}</Text>
                            </TouchableOpacity>

                            <View style={styles.menuDivider} />

                            {/* NOUVEAU MENU : NOTIFICATIONS */}
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => { setMenuVisible(false); router.push('/notifications'); }}
                            >
                                <View>
                                    <Ionicons name="notifications-outline" size={22} color="#7CB342" />
                                    {/* Badge rouge de notification */}
                                    <View style={styles.notifBadge} />
                                </View>
                                <Text style={styles.menuItemText}>{isEn ? "Notifications" : "Notifications"}</Text>
                            </TouchableOpacity>

                            <View style={styles.menuDivider} />

                            {/* DÉCONNEXION */}
                            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
                                <Ionicons name="log-out-outline" size={22} color="#D32F2F" />
                                <Text style={[styles.menuItemText, { color: '#D32F2F' }]}>{isEn ? "Logout" : "Déconnexion"}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#ffffff' },
    scrollContent: { paddingHorizontal: 22 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 22, paddingTop: 65, marginBottom: 25 },
    headerTextContent: { flex: 1 },
    headerActions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
    welcomeText: { fontSize: 34, color: '#BBB', fontWeight: '600', letterSpacing: -1.5, lineHeight: 38 },
    userName: { fontSize: 30, fontWeight: '900', color: '#1A1A1A', marginTop: 2 },
    adminBadgeContainer: { backgroundColor: '#F1F8E9', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8, marginTop: 10 },
    adminBadgeText: { color: '#7CB342', fontWeight: 'bold', fontSize: 10, letterSpacing: 1.5 },
    menuIconButton: { padding: 8, backgroundColor: '#F5F5F5', borderRadius: 12 },
    headerIconButton: { padding: 8, backgroundColor: '#F1F8E9', borderRadius: 12 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.15)', justifyContent: 'flex-start', alignItems: 'flex-end' },
    dropdownMenu: { marginTop: 70, marginRight: 22, backgroundColor: '#FFF', borderRadius: 24, width: 230, padding: 8, elevation: 15, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20, borderWidth: 1, borderColor: '#F0F0F0' },
    menuItem: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
    menuItemText: { fontSize: 15, fontWeight: '700', color: '#333' },
    menuDivider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 4 },
    notifBadge: { position: 'absolute', top: -2, right: -2, width: 9, height: 9, backgroundColor: '#D32F2F', borderRadius: 5, borderWidth: 2, borderColor: '#FFF' },
    statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
    statBox: { flex: 0.48, backgroundColor: '#FFFFFF', padding: 18, borderRadius: 28, alignItems: 'flex-start', borderWidth: 1, borderColor: '#F0F0F0', elevation: 2 },
    statBoxActive: { backgroundColor: '#7CB342', borderColor: '#7CB342', elevation: 6 },
    statIconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F8E9', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    statNumber: { color: '#1A1A1A', fontSize: 20, fontWeight: '900' },
    statLabel: { color: '#999', fontSize: 11, fontWeight: '600', marginTop: 3 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
    menuTitle: { fontSize: 12, fontWeight: '800', color: '#BBB', textTransform: 'uppercase', letterSpacing: 2 },
    refreshBtn: { padding: 4 },
    staffCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 24, marginBottom: 14, borderWidth: 1, borderColor: '#F5F5F5', elevation: 1 },
    staffAvatar: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#7CB342', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
    avatarImg: { width: '100%', height: '100%', resizeMode: 'cover' },
    avatarText: { color: '#FFF', fontWeight: 'bold', fontSize: 22 },
    staffInfo: { flex: 1, marginLeft: 16 },
    staffName: { fontSize: 17, fontWeight: '700', color: '#2D2D2D' },
    sectionRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
    staffSection: { fontSize: 12, color: '#888', fontWeight: '500' },
    rightAction: { alignItems: 'center', flexDirection: 'row', gap: 10 },
    langBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    langBadgeText: { fontSize: 10, fontWeight: '900', color: '#444' },
    footer: { position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center', backgroundColor: '#ffffff', paddingBottom: 35, paddingTop: 15 },
    footerLine: { width: 35, height: 5, backgroundColor: '#F0F0F0', borderRadius: 3, marginBottom: 12 },
    footerText: { color: '#7CB342', fontSize: 10, fontWeight: 'bold', letterSpacing: 2.5, opacity: 0.5 }
});
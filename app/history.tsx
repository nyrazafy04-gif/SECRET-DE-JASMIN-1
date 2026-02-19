import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { supabase } from '../src/services/supabaseClient';

export default function HistoryScreen() {
  const router = useRouter();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [])
  );

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('history')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setHistory(data || []);
    } catch (err) {
      console.error("Erreur chargement historique:", err);
    } finally {
      setLoading(false);
    }
  };

  const renderHistoryItem = ({ item, index }) => {
    // 1. Calcul du nombre de tâches cochées (true) dans le JSON
    const responses = item.task_responses || {};
    const completedTasks = Object.values(responses).filter(val => val === true).length;

    // 2. Récupération du total réel envoyé par TasksScreen 🍏
    // Si le total_tasks n'existe pas (anciens rapports), on compte les clés du JSON par défaut
    const totalTasks = item.total_tasks || Object.keys(responses).length;

    const currentDate = new Date(item.created_at).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });

    let showDateSeparator = false;
    if (index === 0) {
      showDateSeparator = true; 
    } else {
      const prevDate = new Date(history[index - 1].created_at).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      });
      if (currentDate !== prevDate) showDateSeparator = true;
    }

    const getDisplayName = () => {
      const section = item.section || "";
      const roomNumber = item.room_number;
      
      if (section === 'compound_cleaning') return "Complexe";
      if (section === 'restaurant_cleaning') return "Restaurant";
      // Si c'est une chambre, on l'affiche clairement
      return `Chambre ${roomNumber}`;
    };

    return (
      <View>
        {showDateSeparator && (
          <View style={styles.dateSeparator}>
            <View style={styles.separatorLine} />
            <Text style={styles.dateSeparatorText}>{currentDate}</Text>
            <View style={styles.separatorLine} />
          </View>
        )}

        <View style={styles.historyItem}>
          <View style={styles.historyInfo}>
            <Text style={styles.historyRoom}>{getDisplayName()}</Text>
            
            <View style={styles.userRow}>
              <Ionicons name="person-circle-outline" size={14} color="#7CB342" />
              <Text style={styles.userName}>{item.full_name || "Agent"}</Text>
            </View>

            <Text style={styles.historyDate}>
              Heure : {new Date(item.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>

          {/* Affichage dynamique du score corrigé 🍏 */}
          <View style={[
              styles.historyBadge, 
              (completedTasks === totalTasks && totalTasks > 0) && styles.badgeSuccess
          ]}>
            <Text style={[
                styles.historyScore,
                (completedTasks === totalTasks && totalTasks > 0) && styles.scoreSuccess
            ]}>
                {completedTasks}/{totalTasks}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#558B2F" />
        </TouchableOpacity>
        <Text style={styles.title}>Historique</Text>
        <TouchableOpacity onPress={fetchHistory} style={styles.refreshButton}>
          <Ionicons name="refresh" size={20} color="#7CB342" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#7CB342" />
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderHistoryItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="clipboard-outline" size={50} color="#E0E0E0" />
              <Text style={styles.emptyText}>Aucun rapport enregistré.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 20, paddingTop: 50, backgroundColor: '#F1F8E9', borderBottomWidth: 1, borderBottomColor: '#DCEDC8' },
    backButton: { padding: 5 },
    refreshButton: { padding: 5 },
    title: { fontSize: 18, fontWeight: 'bold', color: '#558B2F' },
    listContent: { padding: 20, paddingBottom: 50 },
    dateSeparator: { flexDirection: 'row', alignItems: 'center', marginVertical: 15 },
    dateSeparatorText: { fontSize: 10, fontWeight: '800', color: '#AAA', textTransform: 'uppercase', paddingHorizontal: 10 },
    separatorLine: { flex: 1, height: 1, backgroundColor: '#F1F8E9' },
    historyItem: { 
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
      marginBottom: 10, backgroundColor: '#FFF', padding: 15, borderRadius: 15, 
      borderWidth: 1, borderColor: '#F5F5F5', elevation: 2,
      shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2
    },
    historyInfo: { flex: 1 },
    historyRoom: { fontSize: 15, fontWeight: '800', color: '#333' },
    userRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3, gap: 4 },
    userName: { fontSize: 12, color: '#7CB342', fontWeight: '700' },
    historyDate: { fontSize: 10, color: '#BBB', marginTop: 3 },
    historyBadge: { backgroundColor: '#F0F0F0', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, minWidth: 45, alignItems: 'center' },
    badgeSuccess: { backgroundColor: '#7CB342' },
    historyScore: { fontSize: 13, fontWeight: '900', color: '#666' },
    scoreSuccess: { color: '#FFF' },
    emptyContainer: { alignItems: 'center', marginTop: 100 },
    emptyText: { textAlign: 'center', color: '#CCC', marginTop: 10 }
});
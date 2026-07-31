import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fontSize, spacing } from '../constants/theme';
import Card from '../components/Card';
import Button from '../components/Button';
import { listAlerts, refreshAlerts } from '../services/api';

/**
 * Écran 6 - Veille Réglementaire
 */
export default function AlertsScreen() {
  const [alerts, setAlerts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingRefresh, setLoadingRefresh] = useState(false);

  const load = async () => {
    try {
      const { data } = await listAlerts();
      setAlerts(data || []);
    } catch {
      setAlerts([]);
    }
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const forceRefresh = async () => {
    setLoadingRefresh(true);
    try {
      await refreshAlerts();
      Alert.alert('Scraping lancé', 'La veille réglementaire est en cours de mise à jour.');
      setTimeout(load, 2000);
    } catch (e) {
      Alert.alert('Erreur', e.message || 'Impossible de lancer le scraping');
    } finally {
      setLoadingRefresh(false);
    }
  };

  const niveauColor = (n) => {
    if (n === 'national') return colors.danger;
    if (n === 'regional') return colors.warning;
    return colors.primary;
  };

  const renderItem = ({ item }) => (
    <Card style={{ borderLeftWidth: 4, borderLeftColor: niveauColor(item.niveau) }}>
      <View style={styles.rowBetween}>
        <Text style={styles.title} numberOfLines={2}>{item.titre}</Text>
        {!item.lu && <View style={styles.dot} />}
      </View>
      <Text style={styles.body} numberOfLines={4}>{item.contenu}</Text>
      <View style={styles.metaRow}>
        <View style={[styles.badge, { backgroundColor: niveauColor(item.niveau) }]}>
          <Text style={styles.badgeText}>{item.niveau || 'info'}</Text>
        </View>
        {item.categorie && <Text style={styles.cat}>{item.categorie}</Text>}
        {item.date_application && <Text style={styles.date}>{item.date_application}</Text>}
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Veille réglementaire</Text>
        <Button
          title="Actualiser"
          onPress={forceRefresh}
          loading={loadingRefresh}
          style={{ paddingHorizontal: 16, minHeight: 44 }}
          textStyle={{ fontSize: 15 }}
        />
      </View>

      <FlatList
        data={alerts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="notifications-off-outline" size={48} color={colors.textMuted} />
            <Text style={styles.empty}>Aucune alerte pour le moment</Text>
            <Text style={styles.emptyHint}>Appuyez sur Actualiser pour lancer le scraping</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  headerTitle: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { color: colors.text, fontSize: fontSize.md, fontWeight: '700', flex: 1, marginRight: 8 },
  body: { color: colors.textSecondary, fontSize: fontSize.base, marginTop: 8, lineHeight: 22 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 10, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  cat: { color: colors.textMuted, fontSize: fontSize.sm },
  date: { color: colors.textMuted, fontSize: fontSize.sm },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  emptyBox: { alignItems: 'center', marginTop: 60 },
  empty: { color: colors.textMuted, fontSize: fontSize.md, marginTop: 16 },
  emptyHint: { color: colors.textMuted, fontSize: fontSize.sm, marginTop: 6 },
});

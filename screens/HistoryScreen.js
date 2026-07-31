import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fontSize, spacing } from '../constants/theme';
import Card from '../components/Card';
import { listCourses } from '../services/api';

const STATUTS = ['tous', 'brouillon', 'verifie', 'paye'];

/**
 * Écran 4 - Historique
 */
export default function HistoryScreen({ navigation }) {
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState('tous');
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const { data } = await listCourses();
      setCourses(data || []);
    } catch {
      setCourses([]);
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

  const filtered = courses.filter((c) => {
    const matchStatut = filter === 'tous' || c.statut === filter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      (c.lieu_depart || '').toLowerCase().includes(q) ||
      (c.lieu_arrivee || '').toLowerCase().includes(q) ||
      (c.date || '').includes(q);
    return matchStatut && matchSearch;
  });

  const renderItem = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() =>
        navigation.getParent()?.navigate('Verification', {
          courseId: item.id,
          course: item,
          result: {
            compatible: item.statut !== 'brouillon',
            message: item.statut === 'brouillon' ? 'Non vérifiée' : 'Conforme',
            montant_calcule: item.montant_total,
          },
        })
      }
    >
      <Card>
        <View style={styles.rowBetween}>
          <Text style={styles.date}>{item.date}</Text>
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  item.statut === 'paye'
                    ? colors.success
                    : item.statut === 'verifie'
                    ? colors.primary
                    : colors.warning,
              },
            ]}
          >
            <Text style={styles.badgeText}>{item.statut}</Text>
          </View>
        </View>
        <Text style={styles.route} numberOfLines={1}>
          {item.lieu_depart} → {item.lieu_arrivee}
        </Text>
        <View style={styles.rowBetween}>
          <Text style={styles.meta}>
            {item.kilometrage} km · {item.code_transport}
          </Text>
          <Text style={styles.amount}>
            {item.montant_total ? `${parseFloat(item.montant_total).toFixed(2)} €` : '—'}
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TextInput
          style={styles.search}
          placeholder="Rechercher adresse ou date..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        <View style={styles.filters}>
          {STATUTS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.chip, filter === s && styles.chipActive]}
              onPress={() => setFilter(s)}
            >
              <Text style={[styles.chipText, filter === s && styles.chipTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={<Text style={styles.empty}>Aucune course trouvée</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  search: {
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.base,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: 12,
    minHeight: 48,
  },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, marginBottom: 8 },
  chip: {
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    minHeight: 40,
  },
  chipActive: { backgroundColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: fontSize.sm, fontWeight: '600', textTransform: 'capitalize' },
  chipTextActive: { color: colors.white },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { color: colors.textSecondary, fontSize: fontSize.sm },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { color: colors.white, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  route: { color: colors.text, fontSize: fontSize.md, fontWeight: '600', marginVertical: 8 },
  meta: { color: colors.textMuted, fontSize: fontSize.sm },
  amount: { color: colors.success, fontSize: fontSize.md, fontWeight: '700' },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: 40, fontSize: fontSize.base },
});

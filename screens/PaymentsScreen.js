import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fontSize, spacing } from '../constants/theme';
import Card from '../components/Card';
import { listCourses } from '../services/api';

/**
 * Écran 7 - Paiements & Factures
 */
export default function PaymentsScreen() {
  const [courses, setCourses] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const { data } = await listCourses();
      setCourses((data || []).filter((c) => c.statut === 'paye' || c.montant_total));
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

  const total = courses.reduce((s, c) => s + (parseFloat(c.montant_total) || 0), 0);
  const paid = courses.filter((c) => c.statut === 'paye');
  const paidTotal = paid.reduce((s, c) => s + (parseFloat(c.montant_total) || 0), 0);

  const download = (item) => {
    if (item.facture_pdf_url || item.facture_xml) {
      Alert.alert(
        'Facture disponible',
        `PDF: ${item.facture_pdf_url || 'non généré'}\n\nXML NOEMIE prêt.`,
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert('Info', "Générez d'abord la facture depuis la vérification de course.");
    }
  };

  const renderItem = ({ item }) => (
    <Card>
      <View style={styles.rowBetween}>
        <Text style={styles.date}>{item.date}</Text>
        <Text style={[styles.statut, { color: item.statut === 'paye' ? colors.success : colors.warning }]}>
          {item.statut}
        </Text>
      </View>
      <Text style={styles.route} numberOfLines={1}>
        {item.lieu_depart} → {item.lieu_arrivee}
      </Text>
      <View style={styles.rowBetween}>
        <Text style={styles.amount}>{parseFloat(item.montant_total || 0).toFixed(2)} €</Text>
        <TouchableOpacity style={styles.dlBtn} onPress={() => download(item)} activeOpacity={0.8}>
          <Ionicons name="download-outline" size={22} color={colors.primary} />
          <Text style={styles.dlText}>Facture</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.summary}>
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total facturé</Text>
          <Text style={styles.summaryValue}>{total.toFixed(2)} €</Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Payé CPAM</Text>
          <Text style={[styles.summaryValue, { color: colors.success }]}>{paidTotal.toFixed(2)} €</Text>
        </Card>
      </View>

      <Text style={styles.listTitle}>Factures ({courses.length})</Text>

      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={<Text style={styles.empty}>Aucune facture disponible</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  summary: { flexDirection: 'row', paddingHorizontal: spacing.md, gap: 12, marginTop: spacing.sm },
  summaryCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.lg },
  summaryLabel: { color: colors.textSecondary, fontSize: fontSize.sm },
  summaryValue: { color: colors.primary, fontSize: fontSize.xl, fontWeight: '800', marginTop: 4 },
  listTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { color: colors.textSecondary, fontSize: fontSize.sm },
  statut: { fontSize: fontSize.sm, fontWeight: '700', textTransform: 'uppercase' },
  route: { color: colors.text, fontSize: fontSize.base, fontWeight: '600', marginVertical: 8 },
  amount: { color: colors.success, fontSize: fontSize.lg, fontWeight: '700' },
  dlBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8 },
  dlText: { color: colors.primary, fontSize: fontSize.base, fontWeight: '600' },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: 40, fontSize: fontSize.base },
});

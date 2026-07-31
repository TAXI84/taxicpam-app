import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fontSize, spacing } from '../constants/theme';
import Card from '../components/Card';
import { listCourses, listAlerts } from '../services/api';

/**
 * Écran 1 - Dashboard (Accueil)
 */
export default function DashboardScreen({ navigation }) {
  const [stats, setStats] = useState({ count: 0, ca: 0, pending: 0 });
  const [alerts, setAlerts] = useState([]);
  const [recent, setRecent] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [coursesRes, alertsRes] = await Promise.all([
        listCourses().catch(() => ({ data: [] })),
        listAlerts().catch(() => ({ data: [] })),
      ]);
      const courses = coursesRes.data || [];
      const today = new Date().toISOString().slice(0, 10);
      const todayCourses = courses.filter((c) => (c.date || '').startsWith(today));
      const ca = todayCourses.reduce((s, c) => s + (parseFloat(c.montant_total) || 0), 0);
      const pending = courses.filter((c) => c.statut === 'brouillon' || c.statut === 'verifie').length;
      setStats({ count: todayCourses.length, ca, pending });
      setRecent(courses.slice(0, 4));
      setAlerts((alertsRes.data || []).slice(0, 3));
    } catch (e) {}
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

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <Text style={styles.greeting}>Bonjour 👋</Text>
        <Text style={styles.subtitle}>Tableau de bord chauffeur</Text>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Ionicons name="car-outline" size={28} color={colors.primary} />
            <Text style={styles.statValue}>{stats.count}</Text>
            <Text style={styles.statLabel}>Courses du jour</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="cash-outline" size={28} color={colors.success} />
            <Text style={[styles.statValue, { color: colors.success }]}>{stats.ca.toFixed(0)} €</Text>
            <Text style={styles.statLabel}>CA du jour</Text>
          </Card>
        </View>

        <Card style={styles.pendingCard}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.pendingLabel}>En attente</Text>
              <Text style={styles.pendingValue}>{stats.pending} course(s)</Text>
            </View>
            <Ionicons name="time-outline" size={32} color={colors.warning} />
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Actions rapides</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.getParent()?.navigate('NewCourse')}
            activeOpacity={0.8}
          >
            <Ionicons name="add-circle" size={32} color={colors.primary} />
            <Text style={styles.actionText}>Nouvelle{'\n'}course</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Historique')}
            activeOpacity={0.8}
          >
            <Ionicons name="list" size={32} color={colors.primary} />
            <Text style={styles.actionText}>Historique</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Alertes')}
            activeOpacity={0.8}
          >
            <Ionicons name="notifications" size={32} color={colors.warning} />
            <Text style={styles.actionText}>Alertes</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.getParent()?.navigate('Payments')}
            activeOpacity={0.8}
          >
            <Ionicons name="wallet" size={32} color={colors.success} />
            <Text style={styles.actionText}>Paiements</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Dernières alertes</Text>
        {alerts.length === 0 ? (
          <Card>
            <Text style={styles.empty}>Aucune alerte récente</Text>
          </Card>
        ) : (
          alerts.map((a) => (
            <TouchableOpacity
              key={a.id}
              onPress={() => navigation.navigate('Alertes')}
              activeOpacity={0.8}
            >
              <Card style={styles.alertCard}>
                <View style={styles.rowBetween}>
                  <Text style={styles.alertTitle} numberOfLines={1}>{a.titre}</Text>
                  <View style={[styles.badge, { backgroundColor: a.niveau === 'national' ? colors.danger : colors.warning }]}>
                    <Text style={styles.badgeText}>{a.niveau || 'info'}</Text>
                  </View>
                </View>
                <Text style={styles.alertBody} numberOfLines={2}>{a.contenu}</Text>
              </Card>
            </TouchableOpacity>
          ))
        )}

        <Text style={styles.sectionTitle}>Courses récentes</Text>
        {recent.length === 0 ? (
          <Card>
            <Text style={styles.empty}>Aucune course</Text>
          </Card>
        ) : (
          recent.map((c) => (
            <Card key={c.id}>
              <View style={styles.rowBetween}>
                <Text style={styles.courseDate}>{c.date}</Text>
                <Text style={[styles.statut, { color: c.statut === 'paye' ? colors.success : colors.warning }]}>
                  {c.statut}
                </Text>
              </View>
              <Text style={styles.courseRoute} numberOfLines={1}>
                {c.lieu_depart} → {c.lieu_arrivee}
              </Text>
              <View style={styles.rowBetween}>
                <Text style={styles.courseKm}>{c.kilometrage} km · {c.code_transport}</Text>
                <Text style={styles.courseAmount}>{c.montant_total ? `${c.montant_total} €` : '—'}</Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: spacing.md },
  greeting: { color: colors.text, fontSize: fontSize.xxl, fontWeight: '800', marginTop: spacing.md },
  subtitle: { color: colors.textSecondary, fontSize: fontSize.base, marginBottom: spacing.lg },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.lg },
  statValue: { color: colors.primary, fontSize: fontSize.huge, fontWeight: '800', marginTop: 8 },
  statLabel: { color: colors.textSecondary, fontSize: fontSize.sm, marginTop: 4 },
  pendingCard: { marginTop: spacing.sm },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pendingLabel: { color: colors.textSecondary, fontSize: fontSize.base },
  pendingValue: { color: colors.warning, fontSize: fontSize.xl, fontWeight: '700' },
  sectionTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700', marginTop: spacing.lg, marginBottom: spacing.sm },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionBtn: {
    width: '22%',
    minWidth: 72,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    minHeight: 90,
  },
  actionText: { color: colors.text, fontSize: 13, textAlign: 'center', marginTop: 6, fontWeight: '600' },
  alertCard: { borderLeftWidth: 3, borderLeftColor: colors.warning },
  alertTitle: { color: colors.text, fontSize: fontSize.base, fontWeight: '700', flex: 1, marginRight: 8 },
  alertBody: { color: colors.textSecondary, fontSize: fontSize.sm, marginTop: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  courseDate: { color: colors.textSecondary, fontSize: fontSize.sm },
  statut: { fontSize: fontSize.sm, fontWeight: '700', textTransform: 'uppercase' },
  courseRoute: { color: colors.text, fontSize: fontSize.md, fontWeight: '600', marginVertical: 6 },
  courseKm: { color: colors.textMuted, fontSize: fontSize.sm },
  courseAmount: { color: colors.success, fontSize: fontSize.md, fontWeight: '700' },
  empty: { color: colors.textMuted, textAlign: 'center', fontSize: fontSize.base },
});

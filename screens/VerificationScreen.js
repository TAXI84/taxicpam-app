import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '../constants/theme';
import Card from '../components/Card';
import Button from '../components/Button';
import { generateInvoice } from '../services/api';

/**
 * Écran 3 - Résultat de Vérification
 */
export default function VerificationScreen({ route, navigation }) {
  const { courseId, course, result } = route.params || {};
  const [loading, setLoading] = useState(false);
  const [exported, setExported] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);

  const compatible = result?.compatible ?? false;
  const montant = result?.montant_calcule ?? course?.montant_total;

  const handleExport = async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const { data } = await generateInvoice(courseId);
      setInvoiceData(data);
      setExported(true);
      Alert.alert(
        'Facture générée',
        'PDF + XML NOEMIE B2 prêts.\nVous pouvez les télécharger depuis Paiements.'
      );
    } catch (e) {
      Alert.alert('Erreur', e.response?.data?.detail || e.message || 'Échec génération');
    } finally {
      setLoading(false);
    }
  };

  const shareXml = async () => {
    if (!invoiceData?.xml) return;
    try {
      await Share.share({
        message: invoiceData.xml,
        title: 'Facture NOEMIE B2',
      });
    } catch (_) {}
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.statusBox, { backgroundColor: compatible ? '#14532d' : '#7f1d1d' }]}>
          <Ionicons
            name={compatible ? 'checkmark-circle' : 'warning'}
            size={56}
            color={compatible ? colors.success : colors.danger}
          />
          <Text style={styles.statusTitle}>
            {compatible ? 'Course conforme' : 'Alerte conformité'}
          </Text>
          <Text style={styles.statusMsg}>{result?.message || '—'}</Text>
        </View>

        {montant != null && (
          <Card>
            <Text style={styles.section}>Montant calculé</Text>
            <Text style={styles.amount}>{parseFloat(montant).toFixed(2)} €</Text>
            <Text style={styles.detail}>
              Code {course?.code_transport || result?.code} · {course?.kilometrage} km
            </Text>
          </Card>
        )}

        {result?.alertes?.length > 0 && (
          <Card style={{ borderLeftWidth: 3, borderLeftColor: colors.danger }}>
            <Text style={styles.section}>Alertes</Text>
            {result.alertes.map((a, i) => (
              <Text key={i} style={styles.alertItem}>• {a}</Text>
            ))}
          </Card>
        )}

        {course && (
          <Card>
            <Text style={styles.section}>Détail course</Text>
            <Row label="Date" value={course.date} />
            <Row label="Départ" value={course.lieu_depart} />
            <Row label="Arrivée" value={course.lieu_arrivee} />
            <Row label="Kilométrage" value={`${course.kilometrage} km`} />
            <Row label="Code" value={course.code_transport} />
            <Row label="Statut" value={course.statut} />
          </Card>
        )}

        {compatible && !exported && (
          <Button
            title="VALIDER ET EXPORTER (PDF + XML)"
            onPress={handleExport}
            loading={loading}
            variant="success"
            style={{ marginTop: spacing.md }}
          />
        )}

        {exported && (
          <>
            <Button
              title="PARTAGER XML NOEMIE"
              onPress={shareXml}
              variant="primary"
              style={{ marginTop: spacing.md }}
            />
            <Button
              title="RETOUR ACCUEIL"
              onPress={() => navigation.navigate('MainTabs', { screen: 'Accueil' })}
              variant="secondary"
              style={{ marginTop: spacing.sm }}
            />
          </>
        )}

        {!compatible && (
          <Button
            title="CORRIGER LA COURSE"
            onPress={() => navigation.goBack()}
            variant="danger"
            style={{ marginTop: spacing.md }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={2}>{value || '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.md, paddingBottom: 40 },
  statusBox: {
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statusTitle: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800', marginTop: 12 },
  statusMsg: { color: colors.textSecondary, fontSize: fontSize.base, marginTop: 6, textAlign: 'center' },
  section: { color: colors.textSecondary, fontSize: fontSize.sm, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  amount: { color: colors.success, fontSize: 42, fontWeight: '800' },
  detail: { color: colors.textMuted, fontSize: fontSize.base, marginTop: 4 },
  alertItem: { color: colors.danger, fontSize: fontSize.base, marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  rowLabel: { color: colors.textMuted, fontSize: fontSize.base },
  rowValue: { color: colors.text, fontSize: fontSize.base, fontWeight: '600', flex: 1, textAlign: 'right', marginLeft: 12 },
});

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing, touchTarget } from '../constants/theme';
import Button from '../components/Button';
import { createCourse, verifyCourse } from '../services/api';

const CODES = ['T1', 'T2', 'T3', 'T4', 'T5'];

/**
 * Écran 2 - Nouvelle Course
 */
export default function NewCourseScreen({ navigation }) {
  const [form, setForm] = useState({
    patient_nom: '',
    patient_prenom: '',
    patient_num_ss: '',
    patient_adresse: '',
    date: new Date().toISOString().slice(0, 10),
    lieu_depart: '',
    lieu_arrivee: '',
    kilometrage: '',
    code_transport: 'T1',
  });
  const [loading, setLoading] = useState(false);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const simulateScan = () => {
    setForm((prev) => ({
      ...prev,
      patient_nom: 'DUPONT',
      patient_prenom: 'Jean',
      patient_num_ss: '185037512345678',
      patient_adresse: '12 rue de la République, 75001 Paris',
    }));
    Alert.alert('Scan réussi', 'Données Carte Vitale récupérées (simulation)');
  };

  const submit = async () => {
    if (!form.patient_nom || !form.lieu_depart || !form.lieu_arrivee || !form.kilometrage) {
      Alert.alert('Champs manquants', 'Veuillez remplir tous les champs obligatoires');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        kilometrage: parseFloat(form.kilometrage.replace(',', '.')),
        code_transport: form.code_transport,
      };
      const { data: course } = await createCourse(payload);
      const { data: result } = await verifyCourse(course.id);
      navigation.replace('Verification', {
        courseId: course.id,
        course,
        result,
      });
    } catch (e) {
      const msg = e.response?.data?.detail || e.message || 'Erreur réseau';
      Alert.alert('Erreur', String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.scanBtn} onPress={simulateScan} activeOpacity={0.85}>
            <Ionicons name="scan" size={36} color={colors.primary} />
            <Text style={styles.scanText}>SCANNER CARTE VITALE</Text>
            <Text style={styles.scanHint}>Simulation · lecture NFC / OCR</Text>
          </TouchableOpacity>

          <Text style={styles.label}>Nom patient *</Text>
          <TextInput
            style={styles.input}
            value={form.patient_nom}
            onChangeText={(t) => set('patient_nom', t)}
            placeholder="DUPONT"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="characters"
          />

          <Text style={styles.label}>Prénom *</Text>
          <TextInput
            style={styles.input}
            value={form.patient_prenom}
            onChangeText={(t) => set('patient_prenom', t)}
            placeholder="Jean"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>N° Sécurité Sociale *</Text>
          <TextInput
            style={styles.input}
            value={form.patient_num_ss}
            onChangeText={(t) => set('patient_num_ss', t)}
            placeholder="1 85 03 75 123 456 78"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            maxLength={15}
          />

          <Text style={styles.label}>Adresse</Text>
          <TextInput
            style={styles.input}
            value={form.patient_adresse}
            onChangeText={(t) => set('patient_adresse', t)}
            placeholder="Adresse complète"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Date de la course *</Text>
          <TextInput
            style={styles.input}
            value={form.date}
            onChangeText={(t) => set('date', t)}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Lieu de départ *</Text>
          <TextInput
            style={styles.input}
            value={form.lieu_depart}
            onChangeText={(t) => set('lieu_depart', t)}
            placeholder="Adresse de prise en charge"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Lieu d'arrivée *</Text>
          <TextInput
            style={styles.input}
            value={form.lieu_arrivee}
            onChangeText={(t) => set('lieu_arrivee', t)}
            placeholder="Destination"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Kilométrage *</Text>
          <TextInput
            style={styles.input}
            value={form.kilometrage}
            onChangeText={(t) => set('kilometrage', t)}
            placeholder="ex: 42.5"
            placeholderTextColor={colors.textMuted}
            keyboardType="decimal-pad"
          />

          <Text style={styles.label}>Code transport (T1 → T5) *</Text>
          <View style={styles.codesRow}>
            {CODES.map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.codeBtn, form.code_transport === c && styles.codeActive]}
                onPress={() => set('code_transport', c)}
                activeOpacity={0.8}
              >
                <Text style={[styles.codeText, form.code_transport === c && styles.codeTextActive]}>
                  {c}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.hint}>
            T1: 0-50 km · T2: 50-100 · T3: 100-200 · T4: 200+ · T5: Paris
          </Text>

          <Button
            title="VÉRIFIER LA COURSE"
            onPress={submit}
            loading={loading}
            style={{ marginTop: spacing.lg, marginBottom: spacing.xl }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.md, paddingBottom: 40 },
  scanBtn: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    minHeight: 100,
  },
  scanText: { color: colors.primary, fontSize: fontSize.md, fontWeight: '800', marginTop: 8 },
  scanHint: { color: colors.textMuted, fontSize: fontSize.sm, marginTop: 4 },
  label: { color: colors.textSecondary, fontSize: fontSize.base, marginBottom: 6, marginTop: spacing.md },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderRadius: 12,
    minHeight: touchTarget.minHeight,
  },
  codesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  codeBtn: {
    backgroundColor: colors.surface,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    minWidth: 64,
    minHeight: touchTarget.minHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeActive: { backgroundColor: colors.primary },
  codeText: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  codeTextActive: { color: colors.white },
  hint: { color: colors.textMuted, fontSize: fontSize.sm, marginTop: 10 },
});

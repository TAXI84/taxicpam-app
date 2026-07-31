import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Switch,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, fontSize, spacing, touchTarget } from '../constants/theme';
import Card from '../components/Card';
import Button from '../components/Button';

/**
 * Écran 5 - Profil & Paramètres
 */
export default function ProfileScreen() {
  const [driver, setDriver] = useState({
    nom: 'Chauffeur Taxi',
    email: 'chauffeur@taxicpam.fr',
    telephone: '06 12 34 56 78',
    departement: '75',
  });
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('driver_profile');
        if (saved) setDriver(JSON.parse(saved));
        const notif = await AsyncStorage.getItem('notif_enabled');
        if (notif !== null) setNotifEnabled(notif === 'true');
      } catch (_) {}
    })();
  }, []);

  const saveProfile = async () => {
    try {
      await AsyncStorage.setItem('driver_profile', JSON.stringify(driver));
      setEditing(false);
      Alert.alert('Enregistré', 'Profil mis à jour localement');
    } catch {
      Alert.alert('Erreur', 'Impossible de sauvegarder');
    }
  };

  const toggleNotif = async (v) => {
    setNotifEnabled(v);
    await AsyncStorage.setItem('notif_enabled', String(v));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.avatarBox}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={48} color={colors.primary} />
          </View>
          <Text style={styles.name}>{driver.nom}</Text>
          <Text style={styles.email}>{driver.email}</Text>
        </View>

        <Card>
          <Text style={styles.section}>Informations</Text>
          {editing ? (
            <>
              <Text style={styles.label}>Nom</Text>
              <TextInput
                style={styles.input}
                value={driver.nom}
                onChangeText={(t) => setDriver({ ...driver, nom: t })}
              />
              <Text style={styles.label}>Téléphone</Text>
              <TextInput
                style={styles.input}
                value={driver.telephone}
                onChangeText={(t) => setDriver({ ...driver, telephone: t })}
                keyboardType="phone-pad"
              />
              <Text style={styles.label}>Département</Text>
              <TextInput
                style={styles.input}
                value={driver.departement}
                onChangeText={(t) => setDriver({ ...driver, departement: t })}
                maxLength={3}
              />
              <Button title="Enregistrer" onPress={saveProfile} style={{ marginTop: 16 }} />
            </>
          ) : (
            <>
              <InfoRow icon="call-outline" label="Téléphone" value={driver.telephone} />
              <InfoRow icon="map-outline" label="Département" value={driver.departement} />
              <TouchableOpacity onPress={() => setEditing(true)} style={styles.editBtn}>
                <Ionicons name="create-outline" size={20} color={colors.primary} />
                <Text style={styles.editText}>Modifier</Text>
              </TouchableOpacity>
            </>
          )}
        </Card>

        <Card>
          <Text style={styles.section}>Préférences</Text>
          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Ionicons name="notifications-outline" size={22} color={colors.text} />
              <Text style={styles.switchText}>Notifications push</Text>
            </View>
            <Switch
              value={notifEnabled}
              onValueChange={toggleNotif}
              trackColor={{ false: colors.surfaceLight, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>
          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Ionicons name="moon-outline" size={22} color={colors.text} />
              <Text style={styles.switchText}>Mode sombre</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: colors.surfaceLight, true: colors.primary }}
              thumbColor={colors.white}
              disabled
            />
          </View>
        </Card>

        <Card>
          <Text style={styles.section}>Aide & Support</Text>
          <TouchableOpacity
            style={styles.helpItem}
            onPress={() => Alert.alert('Aide', 'Documentation CPAM T1-T5 et NOEMIE B2 disponible sur legifrance.gouv.fr')}
          >
            <Ionicons name="help-circle-outline" size={24} color={colors.primary} />
            <Text style={styles.helpText}>Guide facturation CPAM</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.helpItem}
            onPress={() => Alert.alert('Contact', 'support@taxicpam.fr\n01 23 45 67 89')}
          >
            <Ionicons name="mail-outline" size={24} color={colors.primary} />
            <Text style={styles.helpText}>Contacter le support</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.helpItem}
            onPress={() => Alert.alert('Version', 'TaxiCPAM v1.0.0\nExpo 51 · API Render')}
          >
            <Ionicons name="information-circle-outline" size={24} color={colors.primary} />
            <Text style={styles.helpText}>À propos</Text>
          </TouchableOpacity>
        </Card>

        <Button
          title="Déconnexion"
          variant="danger"
          onPress={() => Alert.alert('Déconnexion', 'Session terminée (simulation)')}
          style={{ marginTop: spacing.md, marginBottom: spacing.xl }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={20} color={colors.textMuted} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.md, paddingBottom: 40 },
  avatarBox: { alignItems: 'center', marginVertical: spacing.lg },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  name: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800' },
  email: { color: colors.textSecondary, fontSize: fontSize.base, marginTop: 4 },
  section: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  label: { color: colors.textSecondary, fontSize: fontSize.base, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: colors.surfaceLight,
    color: colors.text,
    fontSize: fontSize.md,
    padding: 12,
    borderRadius: 10,
    minHeight: touchTarget.minHeight,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 10 },
  infoLabel: { color: colors.textMuted, fontSize: fontSize.base, flex: 1 },
  infoValue: { color: colors.text, fontSize: fontSize.base, fontWeight: '600' },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  editText: { color: colors.primary, fontSize: fontSize.base, fontWeight: '600' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    minHeight: 48,
  },
  switchLabel: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  switchText: { color: colors.text, fontSize: fontSize.base },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    minHeight: 48,
  },
  helpText: { color: colors.text, fontSize: fontSize.base },
});

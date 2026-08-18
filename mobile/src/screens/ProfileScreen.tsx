import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { colors, layout, radius, spacing, type } from '../theme/tokens';
import { useAuthStore } from '../store/auth';
import { apiRequest } from '../api/client';

interface RideSummary {
  status: string;
  fareEstimate: number;
  fareFinal: number | null;
}

function memberSince(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [rides, setRides] = useState<RideSummary[]>([]);

  useEffect(() => {
    apiRequest<RideSummary[]>('/rides').then(setRides).catch(() => {});
  }, []);

  const completed = rides.filter((r) => r.status === 'COMPLETED');
  const totalSpent = completed.reduce((sum, r) => sum + (r.fareFinal ?? r.fareEstimate), 0);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: layout.tabBarClearance }}>
        <Text style={styles.title}>Profile</Text>

        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitial}>{user?.name.charAt(0) ?? '?'}</Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          {user && <Text style={styles.since}>Riding since {memberSince(user.createdAt)}</Text>}

          <View style={styles.statsRow}>
            <View style={styles.statTile}>
              <Text style={styles.statValue}>{completed.length}</Text>
              <Text style={styles.statLabel}>Rides taken</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statTile}>
              <Text style={styles.statValue}>${totalSpent.toFixed(2)}</Text>
              <Text style={styles.statLabel}>Total spent</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.section}>
          <Pressable style={styles.row} onPress={() => logout()}>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={[styles.rowLabel, { color: colors.danger }]}>Log out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...type.h1, color: colors.ink, marginTop: spacing.xl, marginBottom: spacing.lg },
  card: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.rule, padding: spacing.xl },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  avatarInitial: { ...type.h1, color: colors.accent },
  name: { ...type.h2, color: colors.ink },
  email: { ...type.body, color: colors.inkSoft },
  since: { ...type.caption, color: colors.inkSoft, marginTop: spacing.xs },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  statTile: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: 32, backgroundColor: colors.rule },
  statValue: { ...type.h2, color: colors.accent },
  statLabel: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
  sectionLabel: { ...type.h3, color: colors.ink, marginTop: spacing.xl, marginBottom: spacing.sm },
  section: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.rule, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  rowLabel: { ...type.body, color: colors.ink },
});

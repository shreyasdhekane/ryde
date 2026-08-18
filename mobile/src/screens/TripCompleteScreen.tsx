import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { colors, radius, spacing, type } from '../theme/tokens';
import { AppStackParamList } from '../navigation/types';
import { apiRequest } from '../api/client';

type Props = NativeStackScreenProps<AppStackParamList, 'TripComplete'>;

const MOODS = ['😞', '😐', '🙂', '😄', '🤩'];
const TIPS = [0, 2, 4, 6];

export function TripCompleteScreen({ route, navigation }: Props) {
  const { rideId, fare } = route.params;
  const [stars, setStars] = useState(5);
  const [mood, setMood] = useState<string | null>(null);
  const [tip, setTip] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setSubmitting(true);
    await apiRequest(`/rides/${rideId}/rating`, {
      method: 'POST',
      body: { stars, mood: mood ?? undefined, tip },
    });
    navigation.reset({ index: 0, routes: [{ name: 'Tabs' }] });
  }

  return (
    <Screen>
      <Text style={styles.title}>You've arrived</Text>
      <Text style={styles.fare}>${(fare + tip).toFixed(2)}</Text>

      <Text style={styles.sectionLabel}>How was the trip?</Text>
      <View style={styles.moodRow}>
        {MOODS.map((m) => (
          <Pressable key={m} onPress={() => setMood(m)} style={[styles.moodBtn, mood === m && styles.moodBtnSelected]}>
            <Text style={styles.moodEmoji}>{m}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Rate your driver</Text>
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => setStars(n)}>
            <Text style={[styles.star, n <= stars && styles.starFilled]}>★</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Add a tip</Text>
      <View style={styles.tipRow}>
        {TIPS.map((t) => (
          <Pressable key={t} style={[styles.tipChip, tip === t && styles.tipChipSelected]} onPress={() => setTip(t)}>
            <Text style={[styles.tipLabel, tip === t && styles.tipLabelSelected]}>{t === 0 ? 'No tip' : `$${t}`}</Text>
          </Pressable>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      <Button label="Submit" onPress={submit} loading={submitting} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...type.h1, color: colors.ink, marginTop: spacing.xl },
  fare: { ...type.h1, color: colors.accent, fontSize: 34, marginBottom: spacing.lg },
  sectionLabel: { ...type.h3, color: colors.inkSoft, marginTop: spacing.lg, marginBottom: spacing.sm },
  moodRow: { flexDirection: 'row', gap: spacing.sm },
  moodBtn: { padding: spacing.sm, borderRadius: radius.md, borderWidth: 1, borderColor: colors.rule },
  moodBtnSelected: { borderColor: colors.accent, backgroundColor: colors.surfaceAlt },
  moodEmoji: { fontSize: 24 },
  starsRow: { flexDirection: 'row', gap: spacing.xs },
  star: { fontSize: 32, color: colors.rule },
  starFilled: { color: colors.accent },
  tipRow: { flexDirection: 'row', gap: spacing.sm },
  tipChip: { borderWidth: 1, borderColor: colors.rule, borderRadius: radius.pill, paddingVertical: spacing.xs, paddingHorizontal: spacing.md },
  tipChipSelected: { borderColor: colors.accent, backgroundColor: colors.surfaceAlt },
  tipLabel: { ...type.caption, color: colors.inkSoft },
  tipLabelSelected: { color: colors.accent },
});

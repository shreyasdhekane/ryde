import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { colors, radius, spacing, type } from '../theme/tokens';
import { AppStackParamList } from '../navigation/types';
import { apiRequest } from '../api/client';

type Props = NativeStackScreenProps<AppStackParamList, 'BookRide'>;

interface Vehicle {
  id: string;
  type: 'STANDARD' | 'PREMIUM';
  label: string;
  baseFare: number;
  perKmRate: number;
}

const PAYMENT_METHODS = ['CASH', 'CARD', 'WALLET'] as const;

export function BookRideScreen({ route, navigation }: Props) {
  const { pickup, dropoff } = route.params;
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<(typeof PAYMENT_METHODS)[number]>('CASH');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<Vehicle[]>('/vehicles', { auth: false }).then((list) => {
      setVehicles(list);
      setVehicleId(list[0]?.id ?? null);
    });
  }, []);

  async function confirm() {
    if (!vehicleId) return;
    setSubmitting(true);
    setError(null);
    try {
      const ride = await apiRequest<{ id: string }>('/rides', {
        method: 'POST',
        body: {
          vehicleId,
          promoCode: promoCode.trim() || undefined,
          pickup,
          dropoff,
          paymentMethod,
        },
      });
      navigation.replace('Matching', { rideId: ride.id });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not book this ride');
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>Choose a ride</Text>
      <Text style={styles.route}>{pickup.label} → {dropoff.label}</Text>

      {vehicles.map((v) => (
        <Pressable
          key={v.id}
          style={[styles.card, vehicleId === v.id && styles.cardSelected]}
          onPress={() => setVehicleId(v.id)}
        >
          <Text style={styles.cardLabel}>{v.label}</Text>
          <Text style={styles.cardMeta}>from ${v.baseFare.toFixed(2)} + ${v.perKmRate.toFixed(2)}/km</Text>
        </Pressable>
      ))}

      <TextInput
        style={styles.input}
        placeholder="Promo code"
        placeholderTextColor={colors.inkSoft}
        autoCapitalize="characters"
        value={promoCode}
        onChangeText={setPromoCode}
      />

      <View style={styles.paymentRow}>
        {PAYMENT_METHODS.map((m) => (
          <Pressable
            key={m}
            style={[styles.paymentChip, paymentMethod === m && styles.paymentChipSelected]}
            onPress={() => setPaymentMethod(m)}
          >
            <Text style={[styles.paymentLabel, paymentMethod === m && styles.paymentLabelSelected]}>{m}</Text>
          </Pressable>
        ))}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
      <View style={{ flex: 1 }} />
      <Button label="Confirm ride" onPress={confirm} loading={submitting} disabled={!vehicleId} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...type.h1, color: colors.ink, marginTop: spacing.xl },
  route: { ...type.body, color: colors.inkSoft, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardSelected: { borderColor: colors.accent },
  cardLabel: { ...type.h3, color: colors.ink },
  cardMeta: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.ink,
    marginTop: spacing.sm,
  },
  paymentRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  paymentChip: {
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  paymentChipSelected: { borderColor: colors.accent, backgroundColor: colors.surfaceAlt },
  paymentLabel: { ...type.caption, color: colors.inkSoft },
  paymentLabelSelected: { color: colors.accent },
  error: { color: colors.danger, marginTop: spacing.sm },
});

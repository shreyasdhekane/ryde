import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { colors, radius, spacing, type } from '../theme/tokens';
import { AppStackParamList } from '../navigation/types';
import { apiRequest } from '../api/client';

type Props = NativeStackScreenProps<AppStackParamList, 'BookRide'>;

interface Vehicle {
  id: string;
  type: 'STANDARD' | 'PREMIUM' | 'ACCESSIBLE';
  label: string;
  baseFare: number;
  perKmRate: number;
  capacity: number;
}

interface CardMethod {
  id: string;
  label: string;
  isDefault: boolean;
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(h));
}

function splitLabel(label: string) {
  const [name, masked] = label.split(' •••• ');
  return { name, masked: masked ? `•••• ${masked}` : '' };
}

const SHARED_DISCOUNT = 0.2;

export function BookRideScreen({ route, navigation }: Props) {
  const { pickup, dropoff } = route.params;
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [accessible, setAccessible] = useState(false);
  const [shared, setShared] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [cards, setCards] = useState<CardMethod[]>([]);
  const [cardId, setCardId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<Vehicle[]>('/vehicles', { auth: false }).then(setVehicles);
    apiRequest<CardMethod[]>('/payment-methods').then((list) => {
      setCards(list);
      setCardId(list.find((c) => c.isDefault)?.id ?? list[0]?.id ?? null);
    });
  }, []);

  const distanceKm = useMemo(() => haversineKm(pickup, dropoff), [pickup, dropoff]);

  const visibleVehicles = useMemo(
    () => vehicles.filter((v) => (accessible ? v.type === 'ACCESSIBLE' : v.type !== 'ACCESSIBLE')),
    [vehicles, accessible],
  );

  useEffect(() => {
    if (!visibleVehicles.some((v) => v.id === vehicleId)) {
      setVehicleId(visibleVehicles[0]?.id ?? null);
    }
  }, [visibleVehicles, vehicleId]);

  function fareFor(v: Vehicle) {
    let fare = v.baseFare + v.perKmRate * distanceKm;
    if (shared) fare *= 1 - SHARED_DISCOUNT;
    return Math.max(fare, v.baseFare * 0.5);
  }

  const selectedVehicle = visibleVehicles.find((v) => v.id === vehicleId) ?? null;
  const selectedCard = cards.find((c) => c.id === cardId) ?? null;

  async function bookRide() {
    if (!selectedVehicle || !selectedCard) return;
    setSubmitting(true);
    setError(null);
    try {
      const ride = await apiRequest<{ id: string }>('/rides', {
        method: 'POST',
        body: {
          vehicleId: selectedVehicle.id,
          promoCode: promoCode.trim() || undefined,
          pickup,
          dropoff,
          paymentMethod: 'CARD',
          shared,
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
      <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ paddingBottom: spacing.lg }}>
        <Text style={styles.title}>Choose a ride</Text>
        <Text style={styles.route}>
          {pickup.label} → {dropoff.label}
        </Text>

        <View style={styles.toggleRow}>
          <Pressable
            style={[styles.toggleChip, accessible && styles.toggleChipSelected]}
            onPress={() => setAccessible((v) => !v)}
          >
            <Ionicons name="accessibility-outline" size={16} color={accessible ? colors.accent : colors.inkSoft} />
            <Text style={[styles.toggleLabel, accessible && styles.toggleLabelSelected]}>Request accessible</Text>
          </Pressable>
          <Pressable style={[styles.toggleChip, shared && styles.toggleChipSelected]} onPress={() => setShared((v) => !v)}>
            <Ionicons name="people-outline" size={16} color={shared ? colors.accent : colors.inkSoft} />
            <Text style={[styles.toggleLabel, shared && styles.toggleLabelSelected]}>Ride share</Text>
          </Pressable>
        </View>

        {visibleVehicles.length === 0 && (
          <Text style={styles.empty}>No accessible vehicles available right now.</Text>
        )}
        {visibleVehicles.map((v) => (
          <Pressable
            key={v.id}
            style={[styles.card, vehicleId === v.id && styles.cardSelected]}
            onPress={() => setVehicleId(v.id)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.cardLabel}>{v.label}</Text>
              <Text style={styles.cardMeta}>{v.capacity} seats</Text>
            </View>
            <Text style={styles.cardFare}>${fareFor(v).toFixed(2)}</Text>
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

        {selectedCard ? (
          <View>
            <Pressable style={styles.cardPicker} onPress={() => setPickerOpen((v) => !v)}>
              <Ionicons name="card-outline" size={18} color={colors.ink} />
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <Text style={styles.cardName}>{splitLabel(selectedCard.label).name}</Text>
                {!!splitLabel(selectedCard.label).masked && (
                  <Text style={styles.cardMasked}>{splitLabel(selectedCard.label).masked}</Text>
                )}
              </View>
              <Ionicons name={pickerOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.inkSoft} />
            </Pressable>

            {pickerOpen && (
              <View style={styles.dropdown}>
                {cards.map((c, i) => {
                  const { name, masked } = splitLabel(c.label);
                  return (
                    <Pressable
                      key={c.id}
                      style={[styles.dropdownRow, i > 0 && styles.dropdownRowDivider]}
                      onPress={() => {
                        setCardId(c.id);
                        setPickerOpen(false);
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardName}>{name}</Text>
                        {!!masked && <Text style={styles.cardMasked}>{masked}</Text>}
                      </View>
                      {c.id === cardId && <Ionicons name="checkmark" size={18} color={colors.accent} />}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        ) : (
          <Pressable style={styles.addCardRow} onPress={() => navigation.navigate('PaymentMethods')}>
            <Ionicons name="add-circle-outline" size={18} color={colors.accent} />
            <Text style={styles.addCardLabel}>Add a payment method to book</Text>
          </Pressable>
        )}

        {error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>

      <Button
        label={selectedVehicle ? `Book ${selectedVehicle.label}` : 'Book ride'}
        onPress={bookRide}
        loading={submitting}
        disabled={!selectedVehicle || !selectedCard}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...type.h1, color: colors.ink, marginTop: spacing.xl },
  route: { ...type.body, color: colors.inkSoft, marginBottom: spacing.lg },
  toggleRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  toggleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  toggleChipSelected: { borderColor: colors.accent, backgroundColor: colors.surfaceAlt },
  toggleLabel: { ...type.caption, color: colors.inkSoft },
  toggleLabelSelected: { color: colors.accent },
  empty: { ...type.body, color: colors.inkSoft, marginBottom: spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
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
  cardFare: { ...type.h3, color: colors.ink },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.ink,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  cardPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  cardName: { ...type.body, color: colors.ink },
  cardMasked: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
  dropdown: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.md,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  dropdownRowDivider: { borderTopWidth: 1, borderTopColor: colors.rule },
  addCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  addCardLabel: { ...type.body, color: colors.accent },
  error: { color: colors.danger, marginTop: spacing.sm },
});

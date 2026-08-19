import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing, type } from '../theme/tokens';
import { AppStackParamList } from '../navigation/types';
import { apiRequest } from '../api/client';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<AppStackParamList, 'RideDetails'>;

interface RideDetail {
  id: string;
  status: string;
  pickupLabel: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLabel: string;
  dropoffLat: number;
  dropoffLng: number;
  fareEstimate: number;
  fareFinal: number | null;
  cancelReason: string | null;
  createdAt: string;
  completedAt: string | null;
  vehicle: { label: string };
  driver: { name: string; car: string; plate: string } | null;
  rating: { stars: number; tip: number } | null;
}

const TIPS = [0, 2, 4, 6];

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function RideDetailsScreen({ route, navigation }: Props) {
  const { rideId } = route.params;
  const [ride, setRide] = useState<RideDetail | null>(null);
  const [stars, setStars] = useState(5);
  const [tip, setTip] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest<RideDetail>(`/rides/${rideId}`).then(setRide);
  }, [rideId]);

  async function submitRating() {
    if (!ride) return;
    setSubmitting(true);
    const rating = await apiRequest<{ stars: number; tip: number }>(`/rides/${rideId}/rating`, {
      method: 'POST',
      body: { stars, tip },
    });
    setRide((r) => (r ? { ...r, rating } : r));
    setSubmitting(false);
  }

  if (!ride) return <View style={styles.container} />;

  const cancelled = ride.status === 'CANCELLED';
  const completed = ride.status === 'COMPLETED';
  const fare = ride.fareFinal ?? ride.fareEstimate;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Ride Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.mapPreview}>
          <Image source={require('../../assets/map-los-angeles.jpg')} style={styles.mapImage} resizeMode="cover" />
          <View style={[styles.pinPickup, { top: '28%', left: '20%' }]} />
          <View style={[styles.pinDropoff, { top: '62%', left: '68%' }]} />
        </View>

        <View style={styles.routeCard}>
          <View style={styles.routeRow}>
            <Ionicons name="ellipse" size={10} color={colors.teal} />
            <Text style={styles.addressLabel} numberOfLines={1}>
              {ride.pickupLabel}
            </Text>
            <Text style={styles.addressTime}>{fmtTime(ride.createdAt)}</Text>
          </View>
          <View style={styles.routeConnector} />
          <View style={styles.routeRow}>
            <Ionicons name="square" size={10} color={colors.accent} />
            <Text style={styles.addressLabel} numberOfLines={1}>
              {ride.dropoffLabel}
            </Text>
            {ride.completedAt && <Text style={styles.addressTime}>{fmtTime(ride.completedAt)}</Text>}
          </View>
        </View>

        {cancelled && ride.cancelReason && (
          <View style={styles.cancelBox}>
            <Text style={styles.cancelText}>Canceled — {ride.cancelReason}</Text>
          </View>
        )}

        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>
              {ride.vehicle.label} ride{ride.driver ? ` with ${ride.driver.name}` : ''}
            </Text>
            <Text style={styles.subtitle}>
              {fmtDate(ride.createdAt)} · {fmtTime(ride.createdAt)}
            </Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitial}>{ride.driver?.name.charAt(0) ?? '?'}</Text>
          </View>
        </View>

        <Text style={styles.fare}>{cancelled ? 'Canceled' : `$${fare.toFixed(2)}`}</Text>

        <View style={styles.divider} />

        {completed && (
          <View>
            {ride.rating ? (
              <View>
                <Text style={styles.sectionLabel}>Your rating</Text>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Text key={n} style={[styles.star, n <= ride.rating!.stars && styles.starFilled]}>
                      ★
                    </Text>
                  ))}
                </View>
                {ride.rating.tip > 0 && <Text style={styles.subtitle}>${ride.rating.tip.toFixed(2)} tip added</Text>}
              </View>
            ) : (
              <View>
                <Text style={styles.sectionLabel}>Rate this ride</Text>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Pressable key={n} onPress={() => setStars(n)}>
                      <Text style={[styles.star, n <= stars && styles.starFilled]}>★</Text>
                    </Pressable>
                  ))}
                </View>
                <View style={styles.tipRow}>
                  {TIPS.map((t) => (
                    <Pressable key={t} style={[styles.tipChip, tip === t && styles.tipChipSelected]} onPress={() => setTip(t)}>
                      <Text style={[styles.tipLabel, tip === t && styles.tipLabelSelected]}>{t === 0 ? 'No tip' : `$${t}`}</Text>
                    </Pressable>
                  ))}
                </View>
                <Button label="Submit rating" onPress={submitRating} loading={submitting} />
              </View>
            )}
          </View>
        )}

        {!cancelled && (
          <View style={{ marginTop: spacing.lg }}>
            <Button
              label="Rebook"
              variant="ghost"
              onPress={() =>
                navigation.navigate('BookRide', {
                  pickup: { label: ride.pickupLabel, lat: ride.pickupLat, lng: ride.pickupLng },
                  dropoff: { label: ride.dropoffLabel, lat: ride.dropoffLat, lng: ride.dropoffLng },
                })
              }
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.md,
  },
  headerTitle: { ...type.h3, color: colors.ink },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  mapPreview: {
    height: 180,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  mapImage: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  pinPickup: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.teal,
    borderWidth: 2,
    borderColor: colors.bg,
  },
  pinDropoff: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: colors.accent,
    borderWidth: 2,
    borderColor: colors.bg,
  },
  routeCard: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  routeConnector: { width: 1, height: 20, backgroundColor: colors.rule, marginLeft: 4.5, marginVertical: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { ...type.h2, color: colors.ink },
  subtitle: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
  avatar: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { ...type.h3, color: colors.accent },
  fare: { ...type.h1, color: colors.ink, marginTop: spacing.md },
  divider: { height: 1, backgroundColor: colors.rule, marginVertical: spacing.lg },
  addressLabel: { ...type.body, color: colors.ink, flex: 1 },
  addressTime: { ...type.caption, color: colors.inkSoft },
  cancelBox: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  cancelText: { ...type.caption, color: colors.danger },
  sectionLabel: { ...type.h3, color: colors.ink, marginBottom: spacing.sm },
  starsRow: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.sm },
  star: { fontSize: 28, color: colors.rule },
  starFilled: { color: colors.accent },
  tipRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  tipChip: { borderWidth: 1, borderColor: colors.rule, borderRadius: radius.pill, paddingVertical: spacing.xs, paddingHorizontal: spacing.md },
  tipChipSelected: { borderColor: colors.accent, backgroundColor: colors.surfaceAlt },
  tipLabel: { ...type.caption, color: colors.inkSoft },
  tipLabelSelected: { color: colors.accent },
});

import { useEffect, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, type } from '../theme/tokens';
import { AppStackParamList } from '../navigation/types';
import { getSocket } from '../api/socket';
import { apiRequest } from '../api/client';
import { Button } from '../components/Button';
import { useRideStore } from '../store/ride';

type Props = NativeStackScreenProps<AppStackParamList, 'LiveTrip'>;

const CANCEL_REASONS = [
  'Driver is taking too long',
  'Change of plans',
  'Booked by mistake',
  'Found another ride',
];

const STATUS_LABEL: Record<string, string> = {
  DRIVER_ASSIGNED: 'Driver is on the way',
  DRIVER_ARRIVING: 'Driver is arriving',
  IN_PROGRESS: 'Trip in progress',
};

export function LiveTripScreen({ route, navigation }: Props) {
  const { rideId } = route.params;
  const driver = useRideStore((s) => s.driver);
  const status = useRideStore((s) => s.status);
  const driverLocation = useRideStore((s) => s.driverLocation);
  const setStatus = useRideStore((s) => s.setStatus);
  const setDriverLocation = useRideStore((s) => s.setDriverLocation);
  const reset = useRideStore((s) => s.reset);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const socket = getSocket();

    function onLocation(loc: { lat: number; lng: number }) {
      setDriverLocation(loc);
    }
    function onStatus({ status }: { status: string }) {
      setStatus(status as never);
    }
    function onCompleted({ fareFinal }: { fareFinal: number }) {
      reset();
      navigation.replace('TripComplete', { rideId, fare: fareFinal });
    }

    socket.on('ride:location', onLocation);
    socket.on('ride:status', onStatus);
    socket.on('ride:completed', onCompleted);
    return () => {
      socket.off('ride:location', onLocation);
      socket.off('ride:status', onStatus);
      socket.off('ride:completed', onCompleted);
    };
  }, [rideId]);

  async function cancel(reason: string) {
    setCancelModalOpen(false);
    await apiRequest(`/rides/${rideId}/cancel`, { method: 'POST', body: { reason } });
    reset();
    navigation.replace('Tabs');
  }

  return (
    <View style={styles.container}>
      <View style={styles.map}>
        <Image source={require('../../assets/map-bloomington.jpg')} style={styles.mapImage} resizeMode="cover" />
        {driverLocation && (
          <View style={styles.driverPin}>
            <Ionicons name="car" size={16} color={colors.accentInk} />
          </View>
        )}
      </View>

      <Pressable
        style={[styles.backButton, { top: insets.top + spacing.sm }]}
        onPress={() => navigation.navigate('Tabs')}
      >
        <Ionicons name="arrow-back" size={20} color={colors.ink} />
      </Pressable>

      <View style={styles.sheet}>
        <Text style={styles.status}>{STATUS_LABEL[status ?? ''] ?? 'Connecting…'}</Text>

        {driver && (
          <View style={styles.driverRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarInitial}>{driver.name.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.driverName}>{driver.name}</Text>
              <Text style={styles.driverMeta}>{driver.car} · {driver.plate} · ★ {driver.rating.toFixed(1)}</Text>
            </View>
          </View>
        )}

        <View style={styles.actionsRow}>
          <Pressable style={styles.actionBtn} onPress={() => navigation.navigate('Chat', { rideId })}>
            <Text style={styles.actionLabel}>Chat</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => setCancelModalOpen(true)}>
            <Text style={[styles.actionLabel, { color: colors.danger }]}>Cancel</Text>
          </Pressable>
        </View>
      </View>

      <Modal visible={cancelModalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Cancel this trip?</Text>
            {CANCEL_REASONS.map((reason) => (
              <Pressable key={reason} style={styles.reasonRow} onPress={() => cancel(reason)}>
                <Text style={styles.reasonLabel}>{reason}</Text>
              </Pressable>
            ))}
            <Button label="Keep ride" variant="ghost" onPress={() => setCancelModalOpen(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  map: { flex: 1 },
  mapImage: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  driverPin: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -18,
    marginLeft: -18,
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.bg,
  },
  backButton: {
    position: 'absolute',
    left: spacing.md,
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
  },
  status: { ...type.h3, color: colors.accent, marginBottom: spacing.sm },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { ...type.h3, color: colors.accent },
  driverName: { ...type.h3, color: colors.ink },
  driverMeta: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
  actionsRow: { flexDirection: 'row', gap: spacing.sm },
  actionBtn: { flex: 1, borderWidth: 1, borderColor: colors.rule, borderRadius: radius.md, paddingVertical: spacing.sm, alignItems: 'center' },
  actionLabel: { ...type.h3, color: colors.ink },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.lg },
  modalTitle: { ...type.h2, color: colors.ink, marginBottom: spacing.md },
  reasonRow: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.rule },
  reasonLabel: { ...type.body, color: colors.ink },
});

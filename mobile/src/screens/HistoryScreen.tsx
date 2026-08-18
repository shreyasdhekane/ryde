import { useEffect, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Screen } from '../components/Screen';
import { colors, layout, radius, spacing, type } from '../theme/tokens';
import { apiRequest } from '../api/client';
import { AppStackParamList, TabParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'HistoryTab'>,
  NativeStackScreenProps<AppStackParamList>
>;

const ACTIVE_STATUSES = ['REQUESTED', 'MATCHING', 'DRIVER_ASSIGNED', 'DRIVER_ARRIVING', 'IN_PROGRESS'];

interface RideSummary {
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
  createdAt: string;
  vehicle: { label: string };
  driver: { name: string } | null;
}

function dateHeading(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function groupByDate(rides: RideSummary[]) {
  const order: string[] = [];
  const groups: Record<string, RideSummary[]> = {};
  for (const ride of rides) {
    const key = dateHeading(ride.createdAt);
    if (!groups[key]) {
      groups[key] = [];
      order.push(key);
    }
    groups[key].push(ride);
  }
  return order.map((title) => ({ title, data: groups[title] }));
}

export function HistoryScreen({ navigation }: Props) {
  const [rides, setRides] = useState<RideSummary[]>([]);

  useEffect(() => {
    apiRequest<RideSummary[]>('/rides').then(setRides);
  }, []);

  function onPressRide(ride: RideSummary) {
    if (ACTIVE_STATUSES.includes(ride.status)) {
      navigation.navigate('LiveTrip', { rideId: ride.id });
    } else {
      navigation.navigate('RideDetails', { rideId: ride.id });
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>My Bookings</Text>

      <SectionList
        sections={groupByDate(rides)}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ paddingBottom: layout.tabBarClearance }}
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={<Text style={styles.empty}>No rides yet.</Text>}
        renderSectionHeader={({ section }) => <Text style={styles.sectionHeader}>{section.title}</Text>}
        renderItem={({ item }) => {
          const cancelled = item.status.toLowerCase() === 'cancelled';
          return (
            <Pressable style={styles.row} onPress={() => onPressRide(item)}>
              <View style={styles.avatar}>
                {item.driver ? (
                  <Text style={styles.avatarInitial}>{item.driver.name.charAt(0)}</Text>
                ) : (
                  <Ionicons name="car" size={18} color={colors.inkSoft} />
                )}
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {item.dropoffLabel}
                </Text>
                <Text style={styles.rowMeta}>
                  {timeLabel(item.createdAt)} · {item.vehicle.label}
                </Text>
                <Text style={[styles.rowFare, cancelled && styles.rowFareCancelled]}>
                  {cancelled ? 'Canceled' : `$${(item.fareFinal ?? item.fareEstimate).toFixed(2)}`}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.inkSoft} />
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...type.h1, color: colors.ink, marginTop: spacing.xl, marginBottom: spacing.md },
  sectionHeader: { ...type.h3, color: colors.ink, marginTop: spacing.md, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { ...type.h3, color: colors.accent },
  rowBody: { flex: 1 },
  rowTitle: { ...type.body, color: colors.ink },
  rowMeta: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
  rowFare: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
  rowFareCancelled: { color: colors.danger },
  empty: { ...type.body, color: colors.inkSoft, textAlign: 'center', marginTop: spacing.xl },
});

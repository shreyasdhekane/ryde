import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { Screen } from "../components/Screen";
import { colors, layout, radius, spacing, type } from "../theme/tokens";
import {
  AppStackParamList,
  PlacePoint,
  TabParamList,
} from "../navigation/types";
import { apiRequest } from "../api/client";
import { useAuthStore } from "../store/auth";

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, "HomeTab">,
  NativeStackScreenProps<AppStackParamList>
>;

interface SavedPlace {
  id: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
}

interface PlaceRow extends PlacePoint {
  address?: string;
}

// Demo destinations stand in for a Places autocomplete search, which needs a
// Google Places API key that isn't part of this scaffold.
const DEMO_DESTINATIONS: PlaceRow[] = [
  {
    label: "Downtown Office",
    address: "500 Market St",
    lat: 37.7849,
    lng: -122.4094,
  },
  {
    label: "Airport Terminal 2",
    address: "International Terminal",
    lat: 37.6213,
    lng: -122.379,
  },
];

export function HomeScreen({ navigation }: Props) {
  const user = useAuthStore((s) => s.user);
  const [region, setRegion] = useState({
    latitude: 37.7749,
    longitude: -122.4194,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    (async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== "granted") return;
      const pos = await Location.getCurrentPositionAsync({});
      setRegion((r) => ({
        ...r,
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      }));
    })().catch(() => {});
    apiRequest<SavedPlace[]>("/places")
      .then(setSavedPlaces)
      .catch(() => {});
  }, []);

  const places = useMemo(
    () => [
      ...savedPlaces.map((p) => ({
        label: p.label,
        address: p.address,
        lat: p.lat,
        lng: p.lng,
      })),
      ...DEMO_DESTINATIONS,
    ],
    [savedPlaces],
  );
  const filteredPlaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? places.filter((p) => p.label.toLowerCase().includes(q)) : places;
  }, [places, query]);

  function bookTo(destination: PlacePoint) {
    navigation.navigate("BookRide", {
      pickup: {
        label: "Current location",
        lat: region.latitude,
        lng: region.longitude,
      },
      dropoff: destination,
    });
  }

  return (
    <Screen>
      <FlatList
        data={filteredPlaces}
        keyExtractor={(item, i) => `${item.label}-${i}`}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Text style={styles.welcome}>
              Welcome, {user?.name?.split(" ")[0] ?? "rider"}
            </Text>

            <Image
              source={require("../../assets/Order ride-cuate.png")}
              style={styles.heroImage}
              resizeMode="contain"
            />

            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={colors.accent} />
              <TextInput
                style={styles.searchInput}
                placeholder="Where are you going?"
                placeholderTextColor={colors.inkSoft}
                value={query}
                onChangeText={setQuery}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No places match "{query}".</Text>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => bookTo(item)}>
            <View style={styles.rowIcon}>
              <Ionicons name="location" size={16} color={colors.accent} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>{item.label}</Text>
              {item.address ? (
                <Text style={styles.rowAddress}>{item.address}</Text>
              ) : null}
            </View>
          </Pressable>
        )}
        ListFooterComponent={
          <View>
            <Text style={[styles.sectionLabel, { fontSize: 20 }]}>
              Your rewards
            </Text>
            <View style={styles.promoCard}>
              <View
                style={[styles.promoBadge, { backgroundColor: colors.accent }]}
              >
                <Ionicons name="sparkles" size={22} color={colors.accentInk} />
              </View>
              <View style={styles.promoBody}>
                <View style={styles.promoTitleRow}>
                  <Text style={styles.promoTitle}>Ryde Rewards</Text>
                  <View style={styles.comingSoonTag}>
                    <Text style={styles.comingSoonText}>Coming soon</Text>
                  </View>
                </View>
                <Text style={styles.promoBody2}>
                  Ride more, save more. Reward tiers unlock automatically as you
                  ride.
                </Text>
              </View>
            </View>
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingTop: spacing.md,
    paddingBottom: layout.tabBarClearance,
  },
  welcome: { ...type.h1, color: colors.ink, marginBottom: spacing.lg },
  heroImage: {
    width: "100%",
    height: 280,
    marginBottom: spacing.lg,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
  },
  searchInput: { flex: 1, ...type.body, color: colors.ink, padding: 0 },
  sectionLabel: {
    ...type.h3,
    color: colors.ink,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  rowText: { flex: 1 },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: { ...type.body, color: colors.ink },
  rowAddress: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
  empty: { ...type.body, color: colors.inkSoft, paddingVertical: spacing.md },
  promoCard: {
    flexDirection: "row",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: spacing.md,
  },
  promoBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  promoBody: { flex: 1 },
  promoTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  promoTitle: { ...type.h3, color: colors.ink },
  comingSoonTag: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  comingSoonText: { ...type.caption, color: colors.inkSoft },
  promoBody2: { ...type.caption, color: colors.inkSoft, marginTop: spacing.xs },
});

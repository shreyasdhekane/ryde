import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "../components/Screen";
import { colors, layout, radius, spacing, type } from "../theme/tokens";
import { apiRequest } from "../api/client";

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

const TYPE_META: Record<
  string,
  { icon: keyof typeof Ionicons.glyphMap; color: string }
> = {
  trip: { icon: "car", color: colors.teal },
  promo: { icon: "pricetag", color: colors.accent },
  account: { icon: "information-circle", color: colors.inkSoft },
};

function metaFor(type: string) {
  return TYPE_META[type] ?? TYPE_META.account;
}

export function InboxScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<Notification[]>("/notifications")
      .then(setNotifications)
      .catch((err) => setError(String(err)));
  }, []);

  const types = useMemo(
    () => ["All", ...Array.from(new Set(notifications.map((n) => n.type)))],
    [notifications],
  );
  const filtered =
    filter === "All"
      ? notifications
      : notifications.filter((n) => n.type === filter);

  async function open(item: Notification) {
    if (!item.readAt) {
      setNotifications((list) =>
        list.map((n) =>
          n.id === item.id ? { ...n, readAt: new Date().toISOString() } : n,
        ),
      );
      apiRequest(`/notifications/${item.id}/read`, { method: "POST" }).catch(
        () => {},
      );
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>Inbox</Text>

      {types.length > 1 && (
        <FlatList
          horizontal
          style={styles.filterList}
          showsHorizontalScrollIndicator={false}
          data={types}
          keyExtractor={(t) => t}
          contentContainerStyle={styles.filterRow}
          renderItem={({ item: t }) => (
            <Pressable
              style={[
                styles.filterChip,
                filter === t && styles.filterChipActive,
              ]}
              onPress={() => setFilter(t)}
            >
              <Text
                style={[
                  styles.filterLabel,
                  filter === t && styles.filterLabelActive,
                ]}
              >
                {t}
              </Text>
            </Pressable>
          )}
        />
      )}

      <FlatList
        data={filtered}
        keyExtractor={(n) => n.id}
        contentContainerStyle={{ paddingBottom: layout.tabBarClearance }}
        ListEmptyComponent={
          <Text style={styles.empty}>{error ?? "Nothing here yet."}</Text>
        }
        renderItem={({ item }) => {
          const meta = metaFor(item.type);
          return (
            <Pressable style={styles.card} onPress={() => open(item)}>
              <View style={[styles.iconBadge, { backgroundColor: meta.color }]}>
                <Ionicons name={meta.icon} size={18} color={colors.accentInk} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardBody}>{item.body}</Text>
              </View>
              {!item.readAt && <View style={styles.dot} />}
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...type.h1,
    color: colors.ink,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  filterList: { flexGrow: 0 },
  filterRow: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  filterChip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  filterChipActive: { backgroundColor: colors.ink },
  filterLabel: { ...type.caption, color: colors.inkSoft },
  filterLabelActive: { color: colors.bg, fontWeight: "700" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  cardTitle: { ...type.h3, color: colors.ink },
  cardBody: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
  empty: {
    ...type.body,
    color: colors.inkSoft,
    textAlign: "center",
    marginTop: spacing.xl,
  },
});

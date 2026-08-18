import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, useWindowDimensions } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HomeScreen } from "../screens/HomeScreen";
import { HistoryScreen } from "../screens/HistoryScreen";
import { InboxScreen } from "../screens/InboxScreen";
import { ProfileScreen } from "../screens/ProfileScreen";

import { colors, layout, radius, spacing } from "../theme/tokens";
import { TabParamList } from "./types";

const Tab = createBottomTabNavigator<TabParamList>();

const ICONS: Record<
  keyof TabParamList,
  {
    active: keyof typeof Ionicons.glyphMap;
    inactive: keyof typeof Ionicons.glyphMap;
  }
> = {
  HomeTab: {
    active: "car",
    inactive: "car-outline",
  },
  HistoryTab: {
    active: "receipt",
    inactive: "receipt-outline",
  },
  InboxTab: {
    active: "chatbubble",
    inactive: "chatbubble-outline",
  },
  ProfileTab: {
    active: "person",
    inactive: "person-outline",
  },
};

const BAR_WIDTH = 260;

export function TabNavigator() {
  const insets = useSafeAreaInsets();

  // useWindowDimensions re-renders on rotation / split screen,
  // unlike a one-time Dimensions.get() call.
  const { width: screenWidth } = useWindowDimensions();

  // Equal margin on both sides. Clamped so the bar can never
  // overflow on very narrow screens.
  const sideMargin = Math.max((screenWidth - BAR_WIDTH) / 2, spacing.md);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,

        tabBarStyle: [
          styles.bar,
          {
            marginHorizontal: sideMargin,
            bottom: insets.bottom + spacing.md,
          },
        ],

        tabBarItemStyle: styles.item,

        tabBarIcon: ({ focused }) => {
          const icon = ICONS[route.name as keyof TabParamList];

          return (
            <Ionicons
              name={focused ? icon.active : icon.inactive}
              size={20}
              color={focused ? colors.accent : colors.inkSoft}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{ title: "Home" }}
      />

      <Tab.Screen
        name="HistoryTab"
        component={HistoryScreen}
        options={{ title: "Bookings" }}
      />

      <Tab.Screen
        name="InboxTab"
        component={InboxScreen}
        options={{ title: "Inbox" }}
      />

      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",

    // Stretch edge to edge, then let marginHorizontal pull it in
    // evenly on both sides. No explicit width — that's what was
    // fighting React Navigation's own left/right: 0.
    left: 0,
    right: 0,

    height: layout.tabBarHeight,
    borderRadius: radius.pill,

    backgroundColor: colors.surface,

    borderTopWidth: 0,

    // React Navigation injects paddingHorizontal from safe area
    // insets, which would push the icons off-center in landscape.
    paddingHorizontal: 0,

    // Android shadow
    elevation: 8,

    // iOS shadow
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  item: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 0,
  },
});

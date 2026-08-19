import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing, type } from '../theme/tokens';
import { AppStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'RydeSafety'>;

const TIPS: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  {
    icon: 'shield-checkmark-outline',
    title: 'Buckle up',
    body: 'Wear your seatbelt for the entire ride, even on short trips.',
  },
  {
    icon: 'car-outline',
    title: 'Check your ride',
    body: "Before getting in, confirm the driver's name, photo, and license plate match what's shown in the app.",
  },
  {
    icon: 'people-outline',
    title: 'Sit in the back',
    body: "If you're riding alone, sit in the back seat for extra space and a quick exit if needed.",
  },
  {
    icon: 'share-social-outline',
    title: 'Share your trip',
    body: 'Let a friend or family member know your route and expected arrival time.',
  },
  {
    icon: 'eye-outline',
    title: 'Trust your instincts',
    body: 'If something feels wrong, ask the driver to stop somewhere safe and public, or end the trip.',
  },
  {
    icon: 'call-outline',
    title: 'In an emergency',
    body: 'Call local emergency services directly — don’t wait on an in-app response.',
  },
];

export function RydeSafetyScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Ryde Safety</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Image
          source={require('../../assets/City driver-pana.png')}
          style={styles.hero}
          resizeMode="contain"
        />

        <Text style={styles.intro}>
          A few habits that keep every ride safer, for you and your driver.
        </Text>

        {TIPS.map((tip) => (
          <View key={tip.title} style={styles.row}>
            <View style={styles.rowIcon}>
              <Ionicons name={tip.icon} size={20} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{tip.title}</Text>
              <Text style={styles.rowBody}>{tip.body}</Text>
            </View>
          </View>
        ))}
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
  hero: { width: '100%', height: 220, marginBottom: spacing.lg },
  intro: { ...type.body, color: colors.inkSoft, marginBottom: spacing.lg },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { ...type.h3, color: colors.ink },
  rowBody: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
});

import { Image, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { colors, spacing, type } from '../theme/tokens';
import { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

export function OnboardingScreen({ navigation }: Props) {
  return (
    <Screen>
      <View style={styles.spacer}>
        <Image source={require('../../assets/City driver-cuate.png')} style={styles.badge} resizeMode="contain" />
      </View>
      <View style={styles.hero}>
        <Text style={styles.wordmark}>Ryde</Text>
        <Text style={styles.tagline}>Get there, on your schedule.</Text>
      </View>
      <View style={styles.actions}>
        <Button label="Get started" onPress={() => navigation.navigate('Signup')} />
        <View style={{ height: spacing.sm }} />
        <Button label="I already have an account" variant="ghost" onPress={() => navigation.navigate('Login')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  spacer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { width: 280, height: 280 },
  hero: { alignItems: 'center', marginBottom: spacing.xxl },
  wordmark: { ...type.h1, color: colors.accent, fontSize: 40, marginBottom: spacing.xs },
  tagline: { ...type.body, color: colors.inkSoft },
  actions: { paddingBottom: spacing.xl },
});

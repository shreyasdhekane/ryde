import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { colors, spacing, type } from '../theme/tokens';
import { AppStackParamList } from '../navigation/types';
import { getSocket } from '../api/socket';
import { useRideStore } from '../store/ride';

type Props = NativeStackScreenProps<AppStackParamList, 'Matching'>;

function RadarPulse({ delay }: { delay: number }) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, { toValue: 1, duration: 1800, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 1800, easing: Easing.out(Easing.ease), useNativeDriver: true }),
        ]),
        Animated.timing(scale, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [delay, scale, opacity]);

  return (
    <Animated.View
      style={[
        styles.pulse,
        {
          opacity,
          transform: [{ scale: scale.interpolate({ inputRange: [0, 1], outputRange: [1, 3.2] }) }],
        },
      ]}
    />
  );
}

export function MatchingScreen({ route, navigation }: Props) {
  const { rideId } = route.params;
  const setRide = useRideStore((s) => s.setRide);
  const setDriver = useRideStore((s) => s.setDriver);
  const setStatus = useRideStore((s) => s.setStatus);

  useEffect(() => {
    setRide(rideId);
    const socket = getSocket();
    socket.emit('join_ride', rideId);

    function onDriverAssigned(driver: Parameters<typeof setDriver>[0]) {
      setDriver(driver);
      setStatus('DRIVER_ASSIGNED');
      navigation.replace('LiveTrip', { rideId });
    }

    function onStatus({ status }: { status: string }) {
      if (status === 'CANCELLED') navigation.replace('Tabs');
    }

    socket.on('ride:driver_assigned', onDriverAssigned);
    socket.on('ride:status', onStatus);
    return () => {
      socket.off('ride:driver_assigned', onDriverAssigned);
      socket.off('ride:status', onStatus);
    };
  }, [rideId]);

  return (
    <Screen padded={false}>
      <Image source={require('../../assets/map-indianapolis.jpg')} style={styles.bg} resizeMode="cover" />
      <View style={styles.tint} />
      <View style={styles.center}>
        <View style={styles.radarWrap}>
          <RadarPulse delay={0} />
          <RadarPulse delay={600} />
          <RadarPulse delay={1200} />
          <View style={styles.core} />
        </View>
        <Text style={styles.title}>Finding your driver</Text>
        <Text style={styles.subtitle}>Matching you with a nearby driver…</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  tint: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(19,18,16,0.72)' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  radarWrap: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl },
  pulse: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.accent,
  },
  core: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.accent },
  title: { ...type.h2, color: colors.ink, marginBottom: spacing.xs },
  subtitle: { ...type.body, color: colors.inkSoft },
});

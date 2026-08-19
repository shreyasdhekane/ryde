import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TabNavigator } from './TabNavigator';
import { BookRideScreen } from '../screens/BookRideScreen';
import { MatchingScreen } from '../screens/MatchingScreen';
import { LiveTripScreen } from '../screens/LiveTripScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { TripCompleteScreen } from '../screens/TripCompleteScreen';
import { RideDetailsScreen } from '../screens/RideDetailsScreen';
import { PaymentMethodsScreen } from '../screens/PaymentMethodsScreen';
import { RydeSafetyScreen } from '../screens/RydeSafetyScreen';
import { colors } from '../theme/tokens';
import { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        headerShadowVisible: false,
        headerTitle: '',
      }}
    >
      <Stack.Screen name="Tabs" component={TabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="BookRide" component={BookRideScreen} />
      <Stack.Screen name="Matching" component={MatchingScreen} options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="LiveTrip" component={LiveTripScreen} options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ headerTitle: 'Chat' }} />
      <Stack.Screen name="TripComplete" component={TripCompleteScreen} options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="RideDetails" component={RideDetailsScreen} options={{ headerShown: false, presentation: 'modal' }} />
      <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} options={{ headerShown: false, presentation: 'modal' }} />
      <Stack.Screen name="RydeSafety" component={RydeSafetyScreen} options={{ headerShown: false, presentation: 'modal' }} />
    </Stack.Navigator>
  );
}

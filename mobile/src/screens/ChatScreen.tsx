import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { colors, radius, spacing, type } from '../theme/tokens';
import { AppStackParamList } from '../navigation/types';
import { getSocket } from '../api/socket';
import { apiRequest } from '../api/client';

type Props = NativeStackScreenProps<AppStackParamList, 'Chat'>;

interface Message {
  id: string;
  sender: 'rider' | 'driver';
  body: string;
  sentAt: string;
}

export function ChatScreen({ route }: Props) {
  const { rideId } = route.params;
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    apiRequest<Message[]>(`/rides/${rideId}/messages`).then(setMessages);

    const socket = getSocket();
    function onMessage(message: Message) {
      setMessages((prev) => [...prev, message]);
    }
    socket.on('message:new', onMessage);
    return () => {
      socket.off('message:new', onMessage);
    };
  }, [rideId]);

  function send() {
    const body = draft.trim();
    if (!body) return;
    getSocket().emit('message:send', { rideId, body });
    setDraft('');
  }

  return (
    <Screen>
      <FlatList
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.sender === 'rider' ? styles.bubbleRider : styles.bubbleDriver]}>
            <Text style={item.sender === 'rider' ? styles.bubbleTextRider : styles.bubbleText}>{item.body}</Text>
          </View>
        )}
        contentContainerStyle={{ paddingVertical: spacing.md }}
      />
      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          placeholder="Message your driver"
          placeholderTextColor={colors.inkSoft}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={send}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bubble: { maxWidth: '75%', borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.xs },
  bubbleRider: { alignSelf: 'flex-end', backgroundColor: colors.accent },
  bubbleDriver: { alignSelf: 'flex-start', backgroundColor: colors.surface },
  bubbleText: { ...type.body, color: colors.ink },
  bubbleTextRider: { ...type.body, color: colors.accentInk },
  composer: { paddingBottom: spacing.md },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    color: colors.ink,
  },
});

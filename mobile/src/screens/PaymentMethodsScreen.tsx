import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing, type } from '../theme/tokens';
import { AppStackParamList } from '../navigation/types';
import { apiRequest } from '../api/client';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<AppStackParamList, 'PaymentMethods'>;

interface PaymentMethod {
  id: string;
  type: 'CARD' | 'WALLET' | 'CASH';
  label: string;
  isDefault: boolean;
}

function formatCardNumber(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

const EXPIRY_RE = /^(0[1-9]|1[0-2])\/\d{2}$/;

function splitLabel(label: string) {
  const [name, masked] = label.split(' •••• ');
  return { name, masked: masked ? `•••• ${masked}` : '' };
}

export function PaymentMethodsScreen({ navigation }: Props) {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function load() {
    apiRequest<PaymentMethod[]>('/payment-methods').then(setMethods).catch(() => {});
  }

  useEffect(load, []);

  const digits = number.replace(/\D/g, '');
  const canSubmit =
    name.trim().length > 0 && digits.length === 16 && EXPIRY_RE.test(expiry) && cvv.length >= 3 && pin.length >= 5;

  function closeForm() {
    setAdding(false);
    setName('');
    setNumber('');
    setExpiry('');
    setCvv('');
    setPin('');
  }

  async function addMethod() {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      // CVV is never sent to the server or stored — only the last 4
      // digits are kept, same as a real card-on-file label.
      const label = `${name.trim()} •••• ${digits.slice(-4)}`;
      await apiRequest('/payment-methods', { method: 'POST', body: { type: 'CARD', label } });
      closeForm();
      load();
    } finally {
      setSubmitting(false);
    }
  }

  async function makeDefault(id: string) {
    await apiRequest(`/payment-methods/${id}/default`, { method: 'PATCH' });
    load();
  }

  async function remove(id: string) {
    await apiRequest(`/payment-methods/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Payment methods</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {methods.length === 0 && !adding && (
          <Text style={styles.empty}>No payment methods yet.</Text>
        )}

        {methods.map((m) => {
          const { name: cardName, masked } = splitLabel(m.label);
          return (
          <View key={m.id} style={styles.row}>
            <Ionicons name="card-outline" size={22} color={colors.ink} />
            <View style={{ flex: 1, marginLeft: spacing.sm }}>
              <Text style={styles.rowLabel}>{cardName}</Text>
              {masked ? <Text style={styles.rowSub}>{masked}</Text> : null}
            </View>
            {m.isDefault ? (
              <Text style={styles.defaultTag}>Default</Text>
            ) : (
              <Pressable onPress={() => makeDefault(m.id)}>
                <Text style={styles.setDefault}>Set default</Text>
              </Pressable>
            )}
            <Pressable onPress={() => remove(m.id)} style={{ marginLeft: spacing.md }}>
              <Ionicons name="trash-outline" size={18} color={colors.inkSoft} />
            </Pressable>
          </View>
          );
        })}

        <Pressable style={styles.addRow} onPress={() => setAdding(true)}>
          <Ionicons name="add-circle-outline" size={20} color={colors.accent} />
          <Text style={styles.addRowLabel}>Add payment method</Text>
        </Pressable>
      </ScrollView>

      <Modal visible={adding} transparent animationType="fade" onRequestClose={closeForm}>
        <Pressable style={styles.backdrop} onPress={closeForm}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Add payment method</Text>
            <TextInput
              style={styles.input}
              placeholder="Name on card"
              placeholderTextColor={colors.inkSoft}
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="Card number"
              placeholderTextColor={colors.inkSoft}
              value={number}
              onChangeText={(t) => setNumber(formatCardNumber(t))}
              keyboardType="number-pad"
              maxLength={19}
            />
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, styles.inputHalf]}
                placeholder="MM/YY"
                placeholderTextColor={colors.inkSoft}
                value={expiry}
                onChangeText={(t) => setExpiry(formatExpiry(t))}
                keyboardType="number-pad"
                maxLength={5}
              />
              <TextInput
                style={[styles.input, styles.inputHalf]}
                placeholder="CVV"
                placeholderTextColor={colors.inkSoft}
                value={cvv}
                onChangeText={(t) => setCvv(t.replace(/\D/g, '').slice(0, 4))}
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
              />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Area PIN code"
              placeholderTextColor={colors.inkSoft}
              value={pin}
              onChangeText={(t) => setPin(t.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              maxLength={6}
            />
            <View style={styles.modalActions}>
              <View style={styles.modalActionHalf}>
                <Button label="Cancel" variant="ghost" onPress={closeForm} />
              </View>
              <View style={styles.modalActionHalf}>
                <Button label="Add" onPress={addMethod} loading={submitting} disabled={!canSubmit} />
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  empty: { ...type.body, color: colors.inkSoft, marginTop: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  rowLabel: { ...type.body, color: colors.ink },
  rowSub: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
  defaultTag: { ...type.caption, color: colors.accent },
  setDefault: { ...type.caption, color: colors.inkSoft },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  addRowLabel: { ...type.body, color: colors.accent },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: spacing.lg,
  },
  modalTitle: { ...type.h3, color: colors.ink, marginBottom: spacing.md },
  modalActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  modalActionHalf: { flex: 1 },
  input: {
    ...type.body,
    color: colors.ink,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  inputRow: { flexDirection: 'row', gap: spacing.sm },
  inputHalf: { flex: 1 },
});

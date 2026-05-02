import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  visible: boolean;
  type?: 'success' | 'error';
  message: string;
  onClose: () => void;
};

export default function AppModal({
  visible,
  type = 'success',
  message,
  onClose,
}: Props) {
  if (!visible) return null;

  const isError = type === 'error';

  return (
    <View style={styles.overlay}>
      <View style={[styles.container, isError && styles.errorContainer]}>
        
        <Ionicons
          name={isError ? 'close-circle' : 'checkmark-circle'}
          size={42}
          color={isError ? '#DC2626' : '#16A34A'}
          style={{ marginBottom: 10 }}
        />

        <Text style={styles.title}>
          {isError ? 'Erreur' : 'Succès'}
        </Text>

        <Text style={styles.message}>{message}</Text>

        <TouchableOpacity style={styles.button} onPress={onClose}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  container: {
    width: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
  },
  errorContainer: {
    borderTopWidth: 5,
    borderTopColor: '#DC2626',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#0F172A',
  },
  message: {
    textAlign: 'center',
    color: '#475569',
    marginBottom: 18,
    fontSize: 14,
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
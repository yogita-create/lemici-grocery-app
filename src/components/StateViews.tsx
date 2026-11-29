import React from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';

export const LoadingView = () => (
    <View style={s.center}>
        <ActivityIndicator size="large" />
        <Text style={s.text}>Loading...</Text>
    </View>
);

export const EmptyView = ({ message }: { message: string }) => (
    <View style={s.center}>
        <Text style={s.text}>{message}</Text>
    </View>
);

export const ErrorView = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
    <View style={s.center}>
        <Text style={s.error}>{message}</Text>
        <TouchableOpacity style={s.button} onPress={onRetry}>
            <Text style={s.buttonText}>Retry</Text>
        </TouchableOpacity>
    </View>
);

const s = StyleSheet.create({
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
    text: { marginTop: 8, fontSize: 16, color: '#444', textAlign: 'center' },
    error: { fontSize: 16, color: '#b00020', textAlign: 'center' },
    button: { marginTop: 12, backgroundColor: '#2e7d32', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
    buttonText: { color: '#fff', fontWeight: '600' },
});
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function OfflineBanner({ message }: { message: string }) {
    return (
        <View style={s.bar}>
            <Text style={s.text}>{message}</Text>
        </View>
    );
}

const s = StyleSheet.create({
    bar: { backgroundColor: '#b26a00', paddingVertical: 8, paddingHorizontal: 12 },
    text: { color: '#fff', fontWeight: '600', textAlign: 'center' },
});
import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { useCartStore, selectCount } from '../store/cartStore';

export default function CartButton({ onPress }: { onPress: () => void }) {
    const count = useCartStore(selectCount);
    return (
        <TouchableOpacity onPress={onPress} style={s.btn} >
            <Text style={s.icon}>🛒</Text>
            {
                count > 0 && (
                    <View style={s.badge}>
                        <Text style={s.badgeText}> {count} </Text>
                    </View>
                )
            }
        </TouchableOpacity>
    );
}

const s = StyleSheet.create({
    btn: { padding: 6 },
    icon: { fontSize: 22 },
    badge: {
        position: 'absolute', top: 0, right: 0, backgroundColor: '#b00020',
        borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center',
    },
    badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
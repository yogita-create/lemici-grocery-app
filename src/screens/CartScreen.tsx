import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useCartStore, selectTotal } from '../store/cartStore';
import { EmptyView } from '../components/StateViews';
import ProductImage from '../components/ProductImage';

export default function CartScreen() {
    const items = useCartStore((s) => s.items);
    const total = useCartStore(selectTotal);
    const increase = useCartStore((s) => s.increase);
    const decrease = useCartStore((s) => s.decrease);
    const removeItem = useCartStore((s) => s.removeItem);

    if (items.length === 0) return <EmptyView message="Your cart is empty." />;

    return (
        <View style={s.container}>
            <FlatList
                data={items}
                keyExtractor={(i) => String(i.id)}
                renderItem={({ item }) => (
                    <View style={s.row}>
                        <ProductImage uri={item.image} style={s.image} />
                        <View style={s.info}>
                            <Text style={s.name}>{item.name}</Text>
                            <Text style={s.price}>₹{(item.price * item.qty).toFixed(2)}</Text>
                            <View style={s.qtyRow}>
                                <TouchableOpacity style={s.qtyBtn} onPress={() => decrease(item.id)}>
                                    <Text style={s.qtyText}>−</Text>
                                </TouchableOpacity>
                                <Text style={s.qty}>{item.qty}</Text>
                                <TouchableOpacity style={s.qtyBtn} onPress={() => increase(item.id)}>
                                    <Text style={s.qtyText}>+</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => removeItem(item.id)}>
                                    <Text style={s.remove}>Remove</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
            />
            <View style={s.footer}>
                <Text style={s.totalLabel}>Total</Text>
                <Text style={s.total}>₹{total.toFixed(2)}</Text>
            </View>
        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    row: { flexDirection: 'row', padding: 12, borderBottomWidth: 1, borderColor: '#eee' },
    image: { width: 70, height: 70, borderRadius: 8 },
    info: { flex: 1, marginLeft: 12 },
    name: { fontSize: 16, fontWeight: '600' },
    price: { color: '#2e7d32', fontWeight: '600', marginTop: 2 },
    qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
    qtyBtn: {
        width: 32, height: 32, borderRadius: 16, backgroundColor: '#eee',
        alignItems: 'center', justifyContent: 'center',
    },
    qtyText: { fontSize: 18, fontWeight: '700' },
    qty: { marginHorizontal: 14, fontSize: 16, fontWeight: '600' },
    remove: { marginLeft: 20, color: '#b00020', fontWeight: '600' },
    footer: {
        flexDirection: 'row', justifyContent: 'space-between', padding: 16,
        borderTopWidth: 1, borderColor: '#ddd',
    },
    totalLabel: { fontSize: 18 },
    total: { fontSize: 20, fontWeight: '700' },
});
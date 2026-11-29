import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Product } from '../types/product';
import { formatPrice } from '../utils/cleanProducts';

type Props = { product: Product; onPress: (p: Product) => void };

function ProductCard({ product, onPress }: Props) {
    return (
        <TouchableOpacity style={s.card} onPress={() => onPress(product)}>
            {product.image ? (
                <Image source={{ uri: product.image }} style={s.image} />
            ) : (
                <View style={[s.image, s.placeholder]}>
                    <Text>No image</Text>
                </View>
            )}
            <View style={s.info}>
                <Text style={s.name}>{product.name}</Text>
                <Text style={s.category}>{product.category}</Text>
                <Text style={s.price}>{formatPrice(product.price)}</Text>
            </View>
        </TouchableOpacity>
    );
}

export default React.memo(ProductCard);

const s = StyleSheet.create({
    card: { flexDirection: 'row', padding: 12, borderBottomWidth: 1, borderColor: '#eee', backgroundColor: '#fff' },
    image: { width: 70, height: 70, borderRadius: 8 },
    placeholder: { backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
    info: { flex: 1, marginLeft: 12, justifyContent: 'center' },
    name: { fontSize: 16, fontWeight: '600' },
    category: { color: '#777', marginTop: 2 },
    price: { marginTop: 4, fontWeight: '600', color: '#2e7d32' },
});
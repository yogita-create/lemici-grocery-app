import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { formatPrice } from '../utils/cleanProducts';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

export default function ProductDetailScreen({ route }: Props) {
    const { product } = route.params;
    const canBuy = product.price !== null; // no price = can't add to cart

    return (
        <View style={s.container}>
            {product.image ? (
                <Image source={{ uri: product.image }} style={s.image} />
            ) : (
                <View style={[s.image, s.placeholder]}>
                    <Text>No image</Text>
                </View>
            )}
            <Text style={s.name}>{product.name}</Text>
            <Text style={s.category}>{product.category}</Text>
            <Text style={s.price}>{formatPrice(product.price)}</Text>

            <TouchableOpacity
                style={[s.button, !canBuy && s.disabled]}
                disabled={!canBuy}
                onPress={() => console.log('add to cart', product.id)} // cart comes next
            >
                <Text style={s.buttonText}>{canBuy ? 'Add to cart' : 'Unavailable'}</Text>
            </TouchableOpacity>
        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: '#fff' },
    image: { width: '100%', height: 250, borderRadius: 12 },
    placeholder: { backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
    name: { fontSize: 22, fontWeight: '700', marginTop: 16 },
    category: { color: '#777', marginTop: 4 },
    price: { fontSize: 20, fontWeight: '600', color: '#2e7d32', marginTop: 8 },
    button: { marginTop: 24, backgroundColor: '#2e7d32', padding: 14, borderRadius: 8, alignItems: 'center' },
    disabled: { backgroundColor: '#bbb' },
    buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
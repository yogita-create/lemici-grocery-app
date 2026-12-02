import React from 'react';
import { Image, ImageStyle, StyleProp, StyleSheet, Text, View } from 'react-native';

type Props = {
    uri: string | null;
    style?: StyleProp<ImageStyle>;
};

/** Renders a product image or a fallback placeholder when no image URI is available. */
export default function ProductImage({ uri, style }: Props) {
    if (!uri) {
        return (
            <View style={[style, s.placeholder]}>
                <Text style={s.text}>No image</Text>
            </View>
        );
    }

    return <Image source={{ uri }} style={style} />;
}

const s = StyleSheet.create({
    placeholder: {
        backgroundColor: '#eee',
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        color: '#777',
        fontSize: 12,
    },
});

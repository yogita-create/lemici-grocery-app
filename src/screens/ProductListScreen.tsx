import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    View, FlatList, ActivityIndicator, Text, TouchableOpacity, ToastAndroid, StyleSheet,
} from 'react-native';
import { Product } from '../types/product';
import { getProducts } from '../api/products';
import { cleanProducts } from '../utils/cleanProducts';
import ProductCard from '../components/ProductCard';
import { LoadingView, ErrorView, EmptyView } from '../components/StateViews';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductList'>;
type Mode = 'initial' | 'more' | 'refresh';

export default function ProductListScreen({ navigation }: Props) {
    const [products, setProducts] = useState<Product[]>([]);
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [moreError, setMoreError] = useState(false);

    const pageRef = useRef(1);
    const hasMoreRef = useRef(true);
    const busyRef = useRef(false); // blocks double requests

    const loadPage = useCallback(async (page: number, mode: Mode) => {
        if (busyRef.current) return;
        busyRef.current = true;

        if (mode === 'more') { setLoadingMore(true); setMoreError(false); }
        if (mode === 'refresh') setRefreshing(true);
        if (mode === 'initial') setStatus('loading');

        try {
            const res = await getProducts(page);
            setProducts((prev) =>
                mode === 'more' ? cleanProducts([...prev, ...res.products]) : cleanProducts(res.products)
            );
            pageRef.current = page;
            hasMoreRef.current = res.hasMore;
            setStatus('success');
        } catch {
            if (mode === 'initial') setStatus('error');
            else if (mode === 'more') setMoreError(true);
            else ToastAndroid.show('Refresh failed. Try again.', ToastAndroid.SHORT);
        } finally {
            busyRef.current = false;
            setLoadingMore(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { loadPage(1, 'initial'); }, [loadPage]);

    const onEndReached = () => {
        if (status !== 'success' || !hasMoreRef.current || moreError) return;
        loadPage(pageRef.current + 1, 'more');
    };

    const onRefresh = () => loadPage(1, 'refresh');

    const handlePress = (p: Product) => navigation.navigate('ProductDetail', { product: p }); // navigation next

    if (status === 'loading') return <LoadingView />;
    if (status === 'error')
        return <ErrorView message="Could not load products." onRetry={() => loadPage(1, 'initial')} />;

    return (
        <FlatList
            data={products}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <ProductCard product={item} onPress={handlePress} />}
            onEndReached={onEndReached}
            onEndReachedThreshold={0.5}
            refreshing={refreshing}
            onRefresh={onRefresh}
            ListEmptyComponent={<EmptyView message="No products found." />}
            ListFooterComponent={
                loadingMore ? (
                    <ActivityIndicator style={s.footer} />
                ) : moreError ? (
                    <View style={s.footer}>
                        <Text>Could not load more.</Text>
                        <TouchableOpacity onPress={() => loadPage(pageRef.current + 1, 'more')}>
                            <Text style={s.retry}>Retry</Text>
                        </TouchableOpacity>
                    </View>
                ) : null
            }
            initialNumToRender={10}
            windowSize={7}
        />
    );
}

const s = StyleSheet.create({
    footer: { padding: 16, alignItems: 'center' },
    retry: { color: '#2e7d32', fontWeight: '700', marginTop: 6 },
});
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    View, FlatList, ActivityIndicator, Text, TextInput, TouchableOpacity, ToastAndroid, StyleSheet,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import NetInfo from '@react-native-community/netinfo';
import { RootStackParamList } from '../types/navigation';
import { Product } from '../types/product';
import { getProducts, searchProducts } from '../api/products';
import { cleanProducts } from '../utils/cleanProducts';
import { saveProducts, loadCachedProducts } from '../utils/productCache';
import { useDebounce } from '../hooks/useDebounce';
import { useOnline, isOnlineState } from '../hooks/useOnline';
import ProductCard from '../components/ProductCard';
import OfflineBanner from '../components/OfflineBanner';
import { LoadingView, ErrorView, EmptyView } from '../components/StateViews';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductList'>;
type Mode = 'initial' | 'more' | 'refresh';

type SearchState = {
    query: string; // which text these results belong to
    results: Product[];
    status: 'idle' | 'loading' | 'success' | 'error';
};

export default function ProductListScreen({ navigation }: Props) {
    // ---------- network ----------
    const online = useOnline();
    const [fromCache, setFromCache] = useState(false);

    // ---------- main list ----------
    const [products, setProducts] = useState<Product[]>([]);
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [moreError, setMoreError] = useState(false);

    const pageRef = useRef(1);
    const hasMoreRef = useRef(true);
    const busyRef = useRef(false); // blocks double requests

    // Show the last saved products (used when we start offline)
    const showCached = useCallback(async () => {
        const cached = await loadCachedProducts();
        if (cached.length > 0) {
            setProducts(cached);
            hasMoreRef.current = false; // saved data has no next page
            setFromCache(true);
            setStatus('success');
        } else {
            setStatus('error'); // offline and nothing saved
        }
    }, []);

    const loadPage = useCallback(async (page: number, mode: Mode) => {
        if (busyRef.current) return;
        busyRef.current = true;

        if (mode === 'more') { setLoadingMore(true); setMoreError(false); }
        if (mode === 'refresh') setRefreshing(true);
        if (mode === 'initial') setStatus('loading');

        try {
            // The fake API never fails from a missing network, so we check it ourselves
            const net = await NetInfo.fetch();
            if (!isOnlineState(net)) {
                if (mode === 'initial') await showCached();
                else if (mode === 'refresh') {
                    ToastAndroid.show("You're offline. Showing saved products.", ToastAndroid.SHORT);
                }
                return; // the finally block below still runs
            }

            const res = await getProducts(page);
            setProducts((prev) =>
                mode === 'more' ? cleanProducts([...prev, ...res.products]) : cleanProducts(res.products)
            );
            pageRef.current = page;
            hasMoreRef.current = res.hasMore;
            setFromCache(false);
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
    }, [showCached]);

    useEffect(() => { loadPage(1, 'initial'); }, [loadPage]);

    // Save the list after each successful load (not when it came from the cache)
    useEffect(() => {
        if (status === 'success' && !fromCache && products.length > 0) saveProducts(products);
    }, [products, status, fromCache]);

    // When the network comes back, refresh automatically
    const wasOffline = useRef(false);
    useEffect(() => {
        if (!online) { wasOffline.current = true; return; }
        if (wasOffline.current) {
            wasOffline.current = false;
            if (fromCache) loadPage(1, 'refresh');
            else if (status === 'error') loadPage(1, 'initial');
        }
    }, [online]); // eslint-disable-line react-hooks/exhaustive-deps

    const onEndReached = () => {
        if (status !== 'success' || !hasMoreRef.current || moreError || !online) return;
        loadPage(pageRef.current + 1, 'more');
    };

    // ---------- search ----------
    const [query, setQuery] = useState('');
    const term = query.trim();
    const debouncedTerm = useDebounce(term, 400);
    const [retryKey, setRetryKey] = useState(0);
    const [search, setSearch] = useState<SearchState>({ query: '', results: [], status: 'idle' });

    useEffect(() => {
        if (!debouncedTerm) {
            setSearch({ query: '', results: [], status: 'idle' });
            return;
        }
        if (!online) return; // search needs internet

        let cancelled = false; // set to true when the text changes or screen closes
        setSearch({ query: debouncedTerm, results: [], status: 'loading' });

        searchProducts(debouncedTerm)
            .then((res) => {
                if (cancelled) return; // old response, ignore it
                setSearch({ query: debouncedTerm, results: cleanProducts(res), status: 'success' });
            })
            .catch(() => {
                if (cancelled) return;
                setSearch({ query: debouncedTerm, results: [], status: 'error' });
            });

        return () => { cancelled = true; }; // cleanup runs before the next search starts
    }, [debouncedTerm, retryKey, online]);

    const handlePress = (p: Product) => navigation.navigate('ProductDetail', { product: p });
    const renderItem = ({ item }: { item: Product }) => (
        <ProductCard product={item} onPress={handlePress} />
    );

    // ---------- what to show ----------
    const isSearching = term.length > 0;
    // results are only valid if they belong to the text currently in the box
    const searchIsCurrent =
        search.query === term && (search.status === 'success' || search.status === 'error');

    let content: React.ReactNode;

    if (isSearching) {
        if (!online) {
            content = <EmptyView message="You're offline. Search needs internet." />;
        } else if (!searchIsCurrent) {
            content = <LoadingView />; // waiting for debounce or for the response
        } else if (search.status === 'error') {
            content = <ErrorView message="Search failed." onRetry={() => setRetryKey((k) => k + 1)} />;
        } else {
            content = (
                <FlatList
                    data={search.results}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderItem}
                    keyboardShouldPersistTaps="handled"
                    ListEmptyComponent={<EmptyView message={`No results for "${term}"`} />}
                />
            );
        }
    } else if (status === 'loading') {
        content = <LoadingView />;
    } else if (status === 'error') {
        content = (
            <ErrorView
                message={online ? 'Could not load products.' : 'No internet and no saved products.'}
                onRetry={() => loadPage(1, 'initial')}
            />
        );
    } else {
        content = (
            <FlatList
                data={products}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderItem}
                onEndReached={onEndReached}
                onEndReachedThreshold={0.5}
                refreshing={refreshing}
                onRefresh={() => loadPage(1, 'refresh')}
                keyboardShouldPersistTaps="handled"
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
                    ) : undefined
                }
                initialNumToRender={10}
                windowSize={7}
            />
        );
    }

    return (
        <View style={s.container}>
            <View style={s.searchBox}>
                <TextInput
                    style={s.input}
                    placeholder="Search groceries..."
                    value={query}
                    onChangeText={setQuery}
                    autoCorrect={false}
                    returnKeyType="search"
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={() => setQuery('')}>
                        <Text style={s.clear}>✕</Text>
                    </TouchableOpacity>
                )}
            </View>

            {!online && (
                <OfflineBanner
                    message={products.length > 0 ? 'No internet. Showing last loaded products.' : 'No internet connection.'}
                />
            )}

            {content}
        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    searchBox: {
        flexDirection: 'row', alignItems: 'center', margin: 12, paddingHorizontal: 12,
        backgroundColor: '#f2f2f2', borderRadius: 8,
    },
    input: { flex: 1, paddingVertical: 10, fontSize: 16 },
    clear: { fontSize: 18, color: '#777', paddingLeft: 8 },
    footer: { padding: 16, alignItems: 'center' },
    retry: { color: '#2e7d32', fontWeight: '700', marginTop: 6 },
});
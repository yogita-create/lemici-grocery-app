import React, { useState, useEffect } from 'react';
import {
    View, Text, FlatList, TouchableOpacity, TextInput, ActivityIndicator,
} from 'react-native';

export default function OrderList({ userId }) {
    const [orders, setOrders] = useState([]);
    const [query, setQuery] = useState('');
    const [seconds, setSeconds] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [reloadKey, setReloadKey] = useState(0); // changing it re-runs the fetch (Retry)

    // Bugs 1 and 2: refetch when userId changes, cancel old requests, handle errors
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        fetch(`https://api.example.com/users/${userId}/orders`, { signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error(`Request failed (${res.status})`);
                return res.json();
            })
            .then((data) => {
                setOrders(Array.isArray(data) ? data : []); // never store a non-array
                setLoading(false);
            })
            .catch((e) => {
                if (e.name === 'AbortError') return; // old request was cancelled on purpose
                setError('Could not load orders.');
                setLoading(false);
            });

        return () => controller.abort();
    }, [userId, reloadKey]);

    // Bugs 3 and 4: clear the timer, and use the functional update
    useEffect(() => {
        const id = setInterval(() => setSeconds((s) => s + 1), 1000);
        return () => clearInterval(id);
    }, []);

    // Bug 5: remove by id with a new array (no splice, no index)
    const removeOrder = (id) => {
        setOrders((prev) => prev.filter((o) => o.id !== id));
    };

    // Bug 6: one update that adds 2
    const addTwo = (id) => {
        setOrders((prev) =>
            prev.map((o) => (o.id === id ? { ...o, qty: (o.qty ?? 0) + 2 } : o))
        );
    };

    // Bug 8: case-insensitive, safe when name is missing
    const q = query.trim().toLowerCase();
    const filtered = orders.filter((o) => (o.name ?? '').toLowerCase().includes(q));

    let content;
    if (loading) {
        content = <ActivityIndicator style={{ marginTop: 24 }} />;
    } else if (error) {
        content = (
            <View style={{ alignItems: 'center', marginTop: 24 }}>
                <Text>{error}</Text>
                <TouchableOpacity onPress={() => setReloadKey((k) => k + 1)}>
                    <Text style={{ marginTop: 8, fontWeight: '700' }}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    } else {
        content = (
            <FlatList
                data={filtered}
                keyExtractor={(item) => String(item.id)} // Bug 7: stable key, not index
                ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 24 }}>No orders found.</Text>}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => removeOrder(item.id)}
                        onLongPress={() => addTwo(item.id)}
                    >
                        <Text>{item.name ?? 'Unnamed order'} x {item.qty ?? 0}</Text>
                    </TouchableOpacity>
                )}
            />
        );
    }

    return (
        <View>
            <TextInput value={query} onChangeText={setQuery} placeholder="Search" />
            <Text>Open for {seconds}s</Text>
            {content}
        </View>
    );
}
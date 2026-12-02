import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

// null means "unknown", so only `false` counts as offline
export const isOnlineState = (s: { isConnected: boolean | null; isInternetReachable: boolean | null }) =>
    s.isConnected !== false && s.isInternetReachable !== false;

export function useOnline() {
    const [online, setOnline] = useState(true);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener((state) => setOnline(isOnlineState(state)));
        return unsubscribe;
    }, []);

    return online;
}
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types/product';
import { cleanProducts } from './cleanProducts';

const KEY = 'products-cache';

export async function saveProducts(list: Product[]) {
    try {
        await AsyncStorage.setItem(KEY, JSON.stringify(list));
    } catch (e) {
        console.warn('Product cache save failed', e); // app keeps working
    }
}

export async function loadCachedProducts(): Promise<Product[]> {
    try {
        const raw = await AsyncStorage.getItem(KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? cleanProducts(parsed) : []; // clean again, saved data can be bad
    } catch {
        return [];
    }
}
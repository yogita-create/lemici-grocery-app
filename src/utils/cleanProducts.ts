import { Product } from '../types/product';

// Dedupe by id (keep first), fix bad fields.
export function cleanProducts(list: Product[]): Product[] {
    const seen = new Set<number>();
    const result: Product[] = [];

    for (const p of list) {
        if (p == null || seen.has(p.id)) continue; // skip duplicate ids
        seen.add(p.id);
        result.push({
            ...p,
            name: p.name?.trim() || 'Unnamed product',
            price: typeof p.price === 'number' && isFinite(p.price) ? p.price : null,
            image: p.image || null,
        });
    }
    return result;
}

// Never show NaN or "null"
export function formatPrice(price: number | null): string {
    return price === null ? 'Price unavailable' : `₹${price.toFixed(2)}`;
}
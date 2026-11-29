import { Product } from '../types/product';

const PAGE_SIZE = 20;
const TOTAL = 200;
const FAIL_RATE = 0.15;

const ITEMS = [
    'Milk', 'Bread', 'Butter', 'Cheese', 'Eggs', 'Rice', 'Wheat Flour', 'Sugar',
    'Salt', 'Tea', 'Coffee', 'Tomato', 'Potato', 'Onion', 'Banana', 'Apple',
    'Orange', 'Mango', 'Yogurt', 'Paneer', 'Oil', 'Lentils', 'Biscuits',
    'Juice', 'Chips',
];
const BRANDS = [
    'Fresh', 'Organic', 'Farm', 'Daily', 'Premium', 'Natural', 'Pure', 'Local',
];
const CATEGORIES = ['Dairy', 'Bakery', 'Fruits', 'Vegetables', 'Pantry', 'Snacks'];

// 8 brands x 25 items = 200 unique names (so search like "mil" has results)
function generateProducts(): Product[] {
    const list: Product[] = [];
    for (let i = 1; i <= TOTAL; i++) {
        list.push({
            id: i,
            name: `${BRANDS[i % BRANDS.length]} ${ITEMS[i % ITEMS.length]}`,
            price: Number((((i * 7919) % 450) / 10 + 1).toFixed(2)),
            image: `https://picsum.photos/seed/grocery${i}/300/300`,
            category: CATEGORIES[i % CATEGORIES.length],
        });
    }

    // Messy data on purpose
    [6, 22, 57, 90, 139].forEach((i) => (list[i].image = null));   // no image
    [11, 44, 76, 132].forEach((i) => (list[i].price = null));      // null price
    [30, 100, 150].forEach((i) => (list[i].id = list[i - 1].id));  // duplicate ids

    return list;
}

const ALL_PRODUCTS = generateProducts(); // created once

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

async function simulateNetwork(delayMs: number) {
    await sleep(delayMs);
    if (Math.random() < FAIL_RATE) {
        throw new Error('Network error. Please try again.');
    }
}

// page starts from 1
export async function getProducts(
    page: number
): Promise<{ products: Product[]; hasMore: boolean }> {
    await simulateNetwork(300 + Math.random() * 1200); // 300-1500 ms

    const start = (page - 1) * PAGE_SIZE;
    const products = ALL_PRODUCTS.slice(start, start + PAGE_SIZE);
    return { products, hasMore: start + PAGE_SIZE < ALL_PRODUCTS.length };
}

export async function searchProducts(query: string): Promise<Product[]> {
    const q = query.trim().toLowerCase();

    // shorter query = higher max delay, so it tends to be slower
    const maxDelay = Math.max(500, 1500 - q.length * 250);
    await simulateNetwork(300 + Math.random() * (maxDelay - 300));

    if (!q) return [];
    return ALL_PRODUCTS.filter((p) => p.name.toLowerCase().includes(q));
}
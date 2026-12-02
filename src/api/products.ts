import { Product } from '../types/product';
type Item = { name: string; category: string; keyword: string };

// Each item has its own category and a verified TheMealDB ingredient image key
const ITEMS: Item[] = [
    { name: 'Milk', category: 'Dairy', keyword: 'Milk' },
    { name: 'Bread', category: 'Bakery', keyword: 'Bread' },
    { name: 'Butter', category: 'Dairy', keyword: 'Butter' },
    { name: 'Cheese', category: 'Dairy', keyword: 'Cheese' },
    { name: 'Eggs', category: 'Dairy', keyword: 'Eggs' },
    { name: 'Rice', category: 'Pantry', keyword: 'Rice' },
    { name: 'Wheat Flour', category: 'Pantry', keyword: 'Flour' },
    { name: 'Sugar', category: 'Pantry', keyword: 'Sugar' },
    { name: 'Salt', category: 'Pantry', keyword: 'Salt' },
    { name: 'Tea', category: 'Beverages', keyword: 'Tea' },
    { name: 'Coffee', category: 'Beverages', keyword: 'Coffee' },
    { name: 'Tomato', category: 'Vegetables', keyword: 'Tomato' },
    { name: 'Potato', category: 'Vegetables', keyword: 'Potato' },
    { name: 'Onion', category: 'Vegetables', keyword: 'Onion' },
    { name: 'Banana', category: 'Fruits', keyword: 'Banana' },
    { name: 'Apple', category: 'Fruits', keyword: 'Apple' },
    { name: 'Orange', category: 'Fruits', keyword: 'Orange' },
    { name: 'Mango', category: 'Fruits', keyword: 'Mango' },
    { name: 'Yogurt', category: 'Dairy', keyword: 'Yogurt' },
    { name: 'Paneer', category: 'Dairy', keyword: 'Paneer' },
    { name: 'Oil', category: 'Pantry', keyword: 'Olive%20Oil' },
    { name: 'Lentils', category: 'Pantry', keyword: 'Lentils' },
    { name: 'Biscuits', category: 'Snacks', keyword: 'Digestive%20Biscuits' },
    { name: 'Juice', category: 'Beverages', keyword: 'Orange%20Juice' },
    { name: 'Chips', category: 'Snacks', keyword: 'Potatoes' },
];


const BRANDS = ['Fresh', 'Organic', 'Farm', 'Daily', 'Premium', 'Natural', 'Pure', 'Local'];
const TOTAL = 200;

// 8 brands x 25 items cycle = 200 unique names
function generateProducts(): Product[] {
    const list: Product[] = [];
    for (let i = 1; i <= TOTAL; i++) {
        const item = ITEMS[i % ITEMS.length];
        list.push({
            id: i,
            name: `${BRANDS[i % BRANDS.length]} ${item.name}`,
            price: Number((((i * 7919) % 450) / 10 + 1).toFixed(2)),
            // Ingredient image matching the product item
            image: `https://www.themealdb.com/images/ingredients/${item.keyword}.png`,
            category: item.category,
        });
    }

    // Messy data on purpose
    [6, 22, 57, 90, 139].forEach((i) => (list[i].image = null));
    [11, 44, 76, 132].forEach((i) => (list[i].price = null));
    [30, 100, 150].forEach((i) => (list[i].id = list[i - 1].id));

    return list;
}

const ALL_PRODUCTS = generateProducts();
const PAGE_SIZE = 20;

/** Returns a paginated slice of generated products and whether more pages exist. */
export async function getProducts(
    page: number
): Promise<{ products: Product[]; hasMore: boolean }> {
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    return {
        products: ALL_PRODUCTS.slice(start, end),
        hasMore: end < ALL_PRODUCTS.length,
    };
}

/** Returns products whose name or category matches the search query (case-insensitive). */
export async function searchProducts(query: string): Promise<Product[]> {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ALL_PRODUCTS.filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
}
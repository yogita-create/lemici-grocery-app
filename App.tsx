import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { getProducts, searchProducts } from './src/api/products';

export default function App() {
  useEffect(() => {
    getProducts(1).then((r) => console.log('page1', r.products.length)).catch((e) => console.log('ERR', e.message));
    searchProducts('mil').then((r) => console.log('search', r.length)).catch((e) => console.log('ERR', e.message));
  }, []);

  return <View style={{ flex: 1, justifyContent: 'center' }}><Text>Check terminal</Text></View>;
}
export type Product = {
  id: number;
  name: string;
  price: number | null;   // can be null (messy data)
  image: string | null;   // can be missing (messy data)
  category: string;
};
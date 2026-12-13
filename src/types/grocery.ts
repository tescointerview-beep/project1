export type CategoryId =
  | 'fruits-vegetables'
  | 'dairy-eggs'
  | 'bakery'
  | 'meat-seafood'
  | 'pantry-staples'
  | 'beverages'
  | 'snacks-sweets'
  | 'frozen-foods';

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  emoji: string;
  accentColor: string;
  backgroundColor: string;
  productCount: number;
}

export interface ProductNutrition {
  calories: string;
  servingSize: string;
  protein: string;
  carbs: string;
  fat: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  categoryId: CategoryId;
  price: number;
  originalPrice?: number;
  unit: string;
  emoji: string;
  tileBackground: string;
  description: string;
  origin: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockQuantity: number;
  isOrganic: boolean;
  isFeatured: boolean;
  tags: string[];
  nutrition: ProductNutrition;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type ProductSortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'name';

export interface ProductQueryParams {
  categoryId?: CategoryId;
  search?: string;
  sortBy?: ProductSortOption;
  featuredOnly?: boolean;
}

export interface ApiResponse<T> {
  data: T;
  total: number;
  timestamp: string;
}

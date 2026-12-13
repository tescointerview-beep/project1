import { NavigatorScreenParams } from '@react-navigation/native';
import { CategoryId } from './grocery';

export type MainTabParamList = {
  HomeTab: undefined;
  CategoriesTab: undefined;
  BrowseTab:
    | {
        categoryId?: CategoryId;
        featuredOnly?: boolean;
        initialSearch?: string;
      }
    | undefined;
  CartTab: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  ProductListing: {
    categoryId?: CategoryId;
    title?: string;
    featuredOnly?: boolean;
    initialSearch?: string;
  };
  ProductDetails: {
    productId: string;
  };
};

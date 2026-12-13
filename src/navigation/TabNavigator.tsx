import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { COLORS } from '../components';
import { useAppSelector } from '../hooks';
import {
  CartScreen,
  CategoriesScreen,
  HomeScreen,
  ProductListingScreen,
} from '../screens';
import { selectCartItemCount } from '../store';
import { MainTabParamList } from '../types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <Text style={[styles.icon, focused ? styles.iconFocused : styles.iconMuted]}>
      {emoji}
    </Text>
  );
}

const renderHomeIcon = ({ focused }: { focused: boolean }) => (
  <TabIcon emoji="🏠" focused={focused} />
);
const renderCategoriesIcon = ({ focused }: { focused: boolean }) => (
  <TabIcon emoji="🗂️" focused={focused} />
);
const renderBrowseIcon = ({ focused }: { focused: boolean }) => (
  <TabIcon emoji="🧺" focused={focused} />
);
const renderCartIcon = ({ focused }: { focused: boolean }) => (
  <TabIcon emoji="🛒" focused={focused} />
);

export function TabNavigator() {
  const cartCount = useAppSelector(selectCartItemCount);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primaryDark,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: renderHomeIcon,
        }}
      />
      <Tab.Screen
        name="CategoriesTab"
        component={CategoriesScreen}
        options={{
          title: 'Categories',
          tabBarIcon: renderCategoriesIcon,
        }}
      />
      <Tab.Screen
        name="BrowseTab"
        component={ProductListingScreen}
        options={{
          title: 'Products',
          tabBarIcon: renderBrowseIcon,
        }}
      />
      <Tab.Screen
        name="CartTab"
        component={CartScreen}
        options={{
          title: 'Cart',
          tabBarIcon: renderCartIcon,
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: COLORS.primary,
            color: COLORS.white,
            fontSize: 11,
            fontWeight: '700',
          },
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  icon: {
    fontSize: 20,
  },
  iconFocused: {
    opacity: 1,
  },
  iconMuted: {
    opacity: 0.65,
  },
});

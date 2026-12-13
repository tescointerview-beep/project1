import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

export interface ResponsiveLayout {
  width: number;
  height: number;
  isTablet: boolean;
  isLandscape: boolean;
  horizontalPadding: number;
  gridGap: number;
  productColumns: number;
  categoryColumns: number;
  contentMaxWidth: number;
  productCardWidth: number;
  categoryCardWidth: number;
}

export function useResponsiveLayout(): ResponsiveLayout {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const isTablet = width >= 768;
    const isLandscape = width > height;
    const horizontalPadding = isTablet ? 24 : 16;
    const gridGap = isTablet ? 16 : 12;
    const contentMaxWidth = Math.min(width, 1100);

    const productColumns = width >= 960 ? 4 : width >= 600 ? 3 : 2;
    const categoryColumns = width >= 900 ? 4 : width >= 600 ? 3 : 2;

    const availableWidth = contentMaxWidth - horizontalPadding * 2;
    const productCardWidth = Math.floor(
      (availableWidth - gridGap * (productColumns - 1)) / productColumns,
    );
    const categoryCardWidth = Math.floor(
      (availableWidth - gridGap * (categoryColumns - 1)) / categoryColumns,
    );

    return {
      width,
      height,
      isTablet,
      isLandscape,
      horizontalPadding,
      gridGap,
      productColumns,
      categoryColumns,
      contentMaxWidth,
      productCardWidth,
      categoryCardWidth,
    };
  }, [width, height]);
}

/* eslint-env jest */
jest.mock('@react-native-async-storage/async-storage', () => {
  const mod = require('@react-native-async-storage/async-storage/jest');
  return mod.default ?? mod;
});

jest.mock('react-native-safe-area-context', () => {
  const mod = require('react-native-safe-area-context/jest/mock');
  return mod.default ?? mod;
});

jest.mock('react-native-screens', () => {
  const React = require('react');
  const View = require('react-native').View;
  const { compatibilityFlags, featureFlags } = jest.requireActual(
    'react-native-screens/src/flags',
  );
  const ScreenContext = React.createContext(null);

  return {
    enableScreens: jest.fn(),
    enableFreeze: jest.fn(),
    screensEnabled: jest.fn(() => true),
    freezeEnabled: jest.fn(() => false),
    isSearchBarAvailableForCurrentPlatform: jest.fn(() => false),
    executeNativeBackPress: jest.fn(),
    compatibilityFlags,
    featureFlags,
    ScreenContext,
    Screen: View,
    InnerScreen: View,
    ScreenContainer: View,
    ScreenStack: View,
    ScreenStackItem: View,
    ScreenStackHeaderConfig: View,
    ScreenStackHeaderBackButtonImage: View,
    ScreenStackHeaderCenterView: View,
    ScreenStackHeaderLeftView: View,
    ScreenStackHeaderRightView: View,
    ScreenStackHeaderSearchBarView: View,
    ScreenStackHeaderSubview: View,
    FullWindowOverlay: View,
    ScreenFooter: View,
    ScreenContentWrapper: View,
    SearchBar: View,
  };
});

# FreshBasket

A React Native TypeScript grocery shopping application.

## Prerequisites

- Node.js `>= 22.11.0`
- npm
- Xcode & CocoaPods (for iOS)
- Android Studio & Android SDK (for Android)

## Setup

1. Install JavaScript dependencies:

```sh
npm install
```

2. Install iOS CocoaPods (macOS only):

```sh
cd ios && bundle install && bundle exec pod install && cd ..
```

## Running the App

Start Metro:

```sh
npm start
```

Run on iOS:

```sh
npm run ios
```

Run on Android:

```sh
npm run android
```

## Verification

Run unit tests:

```sh
npm test
```

Run TypeScript check:

```sh
npx tsc --noEmit
```

Run ESLint:

```sh
npm run lint
```

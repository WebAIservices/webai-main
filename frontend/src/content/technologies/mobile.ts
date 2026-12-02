import type { Technology } from "@/types/content";

export const mobileTechnologies: Technology[] = [
  {
    slug: "react-native",
    name: "React Native",
    category: "mobile",
    summary: "Native iOS and Android apps from one React codebase, with real native UI components.",
    website: "https://reactnative.dev",
    hero: {
      headline: "React Native apps for iOS and Android from one codebase",
      intro: "We build cross-platform mobile apps that feel native, share logic with your web product and ship to both app stores.",
    },
    overview: [
      "React Native lets developers build mobile apps with React and TypeScript while rendering real native interface components. Most code is shared between iOS and Android, with platform-specific code where it matters.",
      "Its current architecture enables faster communication between JavaScript and native code. Teams that already use React on the web can share business logic, types and validation with the mobile app.",
    ],
    whyBusinesses: [
      { title: "Two platforms, one team", description: "A single codebase reduces the cost of shipping and maintaining iOS and Android." },
      { title: "Shared web knowledge", description: "React developers can contribute to mobile, and logic can be reused from the web app." },
      { title: "Over-the-air updates", description: "JavaScript fixes can reach users without a full store release, within store policies." },
    ],
    capabilities: [
      "Cross-platform apps for iOS and Android",
      "Offline-first data sync and local storage",
      "Push notifications, deep links and in-app purchases",
      "Camera, location, biometrics and other native features",
      "App Store and Google Play submission and release management",
    ],
    useCases: [
      { title: "Customer companion app", description: "Orders, bookings and loyalty in an app that complements a web platform." },
      { title: "Field team app", description: "Offline forms, photos and GPS for staff working on site." },
      { title: "Marketplace app", description: "Listings, messaging and payments across both platforms." },
    ],
    advantages: [
      { title: "Native rendering", description: "Uses platform UI components rather than a web view." },
      { title: "Code sharing", description: "Typically most logic is shared across platforms." },
      { title: "Large community", description: "A wide range of libraries covers common mobile needs." },
    ],
    considerations: [
      "Graphics-heavy apps or games may need fully native code or a game engine.",
      "Some new platform APIs require writing a native module before they are available.",
    ],
    related: ["expo", "react", "typescript", "flutter"],
    services: ["mobile-app-development", "mvp-development"],
    seo: {
      title: "React Native App Development",
      description: "React Native development for iOS and Android: one TypeScript codebase, native UI, offline sync, push notifications and full app store release support.",
    },
  },
  {
    slug: "expo",
    name: "Expo",
    category: "mobile",
    summary: "A React Native platform that speeds up mobile builds, testing and app store releases.",
    website: "https://expo.dev",
    hero: {
      headline: "Expo for faster React Native builds and releases",
      intro: "Expo removes much of the native build pain from React Native. We use it to ship apps faster without giving up native capabilities.",
    },
    overview: [
      "Expo is a framework and set of services around React Native. It provides a curated SDK of native modules (camera, notifications, file system and more), file-based routing with Expo Router, and cloud build services through EAS.",
      "Development builds and config plugins let teams add custom native code when needed, so choosing Expo no longer means being limited to a fixed set of features.",
    ],
    whyBusinesses: [
      { title: "Faster delivery", description: "Builds, signing and store submission are automated, saving setup time." },
      { title: "Easier updates", description: "EAS Update delivers JavaScript fixes to users quickly, within store rules." },
      { title: "Lower maintenance", description: "Expo's SDK upgrades keep native dependencies aligned." },
    ],
    capabilities: [
      "New apps built with Expo Router and TypeScript",
      "Cloud builds and store submissions with EAS",
      "Over-the-air update channels for staging and production",
      "Custom native modules via config plugins",
      "Migrating bare React Native projects to Expo",
    ],
    useCases: [
      { title: "MVP mobile app", description: "Getting a validated app into TestFlight and Play testing quickly." },
      { title: "Multi-environment releases", description: "Separate staging and production channels for safe rollouts." },
      { title: "Rapid bug fixes", description: "Shipping a JavaScript fix the same day instead of waiting for review." },
    ],
    advantages: [
      { title: "Managed tooling", description: "Less time on Xcode and Gradle configuration." },
      { title: "File-based routing", description: "Expo Router organizes screens like web routes, with deep linking." },
      { title: "Consistent SDK", description: "Tested native modules that work together across versions." },
    ],
    considerations: [
      "EAS cloud services have usage-based pricing; local builds are possible but slower to set up.",
      "Apps with heavy custom native code may outgrow the managed workflow.",
    ],
    related: ["react-native", "react", "typescript"],
    services: ["mobile-app-development", "mvp-development"],
    seo: {
      title: "Expo App Development Services",
      description: "Expo and React Native app development with Expo Router, EAS cloud builds, store submissions and over-the-air updates for faster, safer mobile releases.",
    },
  },
  {
    slug: "flutter",
    name: "Flutter",
    category: "mobile",
    summary: "Google's UI toolkit for building cross-platform apps with a single Dart codebase and custom rendering.",
    website: "https://flutter.dev",
    hero: {
      headline: "Flutter apps with pixel-consistent design on every device",
      intro: "Flutter draws every pixel itself, which makes it a strong choice for brand-heavy interfaces that must look identical on iOS and Android.",
    },
    overview: [
      "Flutter is an open-source UI toolkit from Google. Apps are written in Dart and rendered by Flutter's own engine, rather than through platform UI components, so layouts and animations look the same across devices.",
      "One codebase can target iOS, Android, web and desktop. Hot reload gives fast development feedback, and a rich widget library covers both Material and iOS-style designs.",
    ],
    whyBusinesses: [
      { title: "Consistent branding", description: "Custom designs render identically on every platform." },
      { title: "Smooth animation", description: "The rendering engine handles complex motion well." },
      { title: "Multi-platform reach", description: "The same code can extend to web and desktop where appropriate." },
    ],
    capabilities: [
      "Cross-platform apps for iOS and Android",
      "Highly custom, animated interfaces",
      "State management with Riverpod or Bloc",
      "Firebase and REST/GraphQL backend integration",
      "Store release and CI pipelines",
    ],
    useCases: [
      { title: "Branded consumer app", description: "A fitness or lifestyle app where the visual design is the product." },
      { title: "Kiosk or tablet app", description: "A controlled-device interface such as ordering or check-in." },
      { title: "Internal tool on many devices", description: "One app for staff on phones, tablets and desktops." },
    ],
    advantages: [
      { title: "Rendering control", description: "No dependence on platform UI quirks." },
      { title: "Hot reload", description: "Fast iteration on UI during development." },
      { title: "Widget library", description: "Extensive, well-documented components." },
    ],
    considerations: [
      "Dart is less common than JavaScript, so hiring and code sharing with a web team are harder.",
      "If your team already works in React, React Native usually offers better reuse.",
    ],
    related: ["react-native", "expo"],
    services: ["mobile-app-development", "ui-ux-design"],
    seo: {
      title: "Flutter App Development Services",
      description: "Flutter development for iOS and Android apps with custom, animated interfaces, consistent branding across devices and a single maintainable Dart codebase.",
    },
  },
];

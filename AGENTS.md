# Project notes

- The app is one Expo phone app under `expo/` for iPhone and Android; there is no web app or backend yet. Why: the user asked for a phone app only.
- Ride logic lives in `expo/lib/rove/` as plain modules with no `react-native` imports where possible (`fare.ts`, `trip.ts`, `route.ts`), tested with `bun test` from `expo/`. Why: pricing and trip timing must be testable without the app.
- App state is one small store in `expo/lib/rove/store.ts`, saved on the phone with AsyncStorage; trips and drivers are simulated. Why: the first version is a demo with no server.
- The map is a generated picture (`expo/assets/map-*.jpg`) with routes drawn in the picture's pixel coordinates by `components/rove/CityMap.tsx`. Why: no map package, so Quick view and phones match without a native rebuild.

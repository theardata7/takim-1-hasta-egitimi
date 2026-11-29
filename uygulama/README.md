# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` in the `uygulama` folder and add your Google AI
   Studio API key as `GEMINI_API_KEY`. Keep it server-side: never rename it to
   `EXPO_PUBLIC_GEMINI_API_KEY` or commit `.env`.

3. For native development, set `EXPO_PUBLIC_API_URL` in the app's `.env` to the
   address of your local API server:

   ```env
   EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:3002
   ```

   Use your computer's LAN IP for a physical phone; both devices must be on the
   same network. The web app uses the server-side Expo Router route at
   `/api/sor`, so it does not use this native API URL.

4. For native development, start the local Gemini API server in one terminal:

   ```bash
   cd sunucu
   npm install
   npm start
   ```

   The server reads `GEMINI_API_KEY` from `sunucu/.env` if present, otherwise
   from the app's `.env`. Check `http://localhost:3002/api/durum`. To test the
   Gemini model and key, run `npm run test:gemini` from `sunucu`.

5. Start the app in another terminal:

   ```bash
   npx expo start
   ```

For production web hosting, the technical lead must add `GEMINI_API_KEY` as a
secret environment variable in Expo Hosting/EAS before deploying the server
output. The key must never be embedded in the web bundle.

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

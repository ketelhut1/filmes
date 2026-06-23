import type { CapacitorConfig } from "@capacitor/cli";

const appUrl = process.env.NEXT_PUBLIC_APP_URL;

const config: CapacitorConfig = {
  appId: "com.streampick.app",
  appName: "Tião Filmes",
  webDir: "out",
  server: appUrl
    ? {
        url: appUrl,
        cleartext: false,
      }
    : {
        androidScheme: "https",
      },
};

export default config;

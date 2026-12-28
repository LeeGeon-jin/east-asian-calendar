import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "io.github.leegeonjin.eastasiancalendar",
  appName: "Chinese Calendar",
  webDir: "out",
  server: {
    androidScheme: "https",
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#f2f2f7",
  },
  plugins: {
    LocalNotifications: {
      smallIcon: "ic_stat_nonglibao",
      iconColor: "#C45C26",
      sound: "default",
    },
    StatusBar: {
      style: "DEFAULT",
      backgroundColor: "#00000000",
    },
  },
};

export default config;

import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "io.github.leegeonjin.eastasiancalendar",
  appName: "East Asian Calendar",
  webDir: "out",
  server: {
    androidScheme: "https",
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#f2f2f7",
    // The stylesheet needs cascade layers, dvh and color-mix().
    minWebViewVersion: 111,
  },
  plugins: {
    LocalNotifications: {
      smallIcon: "ic_stat_nonglibao",
      iconColor: "#C45C26",
    },
    SystemBars: {
      // Same value as the viewport meta tag; avoids a layout jump at launch.
      initialViewportFitValueHint: "cover",
    },
  },
};

export default config;

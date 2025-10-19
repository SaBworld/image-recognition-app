import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.c4me.app",
  appName: "c4me - See For Me",
  webDir: "out",
  plugins: {
    Camera: {
      permissions: ["camera", "photos"],
    },
  },
};

export default config;

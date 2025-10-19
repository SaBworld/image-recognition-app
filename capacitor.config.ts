import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.imagerecognition.app",
  appName: "Image Recognition App",
  webDir: "out",
  plugins: {
    Camera: {
      permissions: ["camera", "photos"],
    },
  },
};

export default config;

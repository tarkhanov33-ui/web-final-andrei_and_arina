import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Named semantic tokens: "alert" IS the emergency-action color and
        // "signal" the network-alive color, everywhere, consistently.
        night: "#0B1220",
        surface: "#1E293B",
        mist: "#E7EDF5",
        alert: "#FF4405",
        signal: "#14B8A6",
      },
      fontFamily: {
        // Rubik + Heebo both carry full Hebrew glyph sets (the UI is Hebrew by
        // default). JetBrains Mono stays for machine data (LoRa IDs, coords).
        display: ["var(--font-rubik)", "sans-serif"],
        body: ["var(--font-heebo)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";


const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      boxShadow: {
        soft: "0 10px 25px rgba(0,0,0,0.08)",
      },
      colors: {
        surface: {
          DEFAULT: "rgb(255 255 255)",
          muted: "rgb(248 250 252)",
        },
      },
    },
  },
  plugins: [],
};

export default config;


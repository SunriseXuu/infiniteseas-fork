import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "frame-lg": "url('/frontend/frame/large-frame.png')",
        "frame-sm": "url('/frontend/frame/small-frame.png')",
        "frame-normal": "url('/frontend/frame/normal-frame.png')",
        "frame-width": "url('/frontend/frame/width-frame.png')",
        "frame-text": "url('/frontend/frame/text-frame.png')",
        "paper-row": "url('/frontend/frame/paper-frame-row.png')",
        "paper-col": "url('/frontend/frame/paper-frame-col.png')",
        "frame-topbar": "url('/frontend/frame/topbar-frame.png')",
        "frame-roster": "url('/frontend/frame/roster-frame.png')",
        "frame-ship": "url('/frontend/frame/ship-frame.png')",
        "frame-player": "url('/frontend/frame/player-frame.png')",
        "frame-btn": "url('/frontend/frame/btn-frame.png')",
        "frame-prod": "url('/frontend/frame/prod-frame.png')",
        "frame-login": "url('/frontend/frame/login-frame.png')",
        "frame-toast": "url('/frontend/frame/toast-frame.png')",
      },
      scrollbarHide: {
        "&::-webkit-scrollbar": { display: "none" },
        "-ms-overflow-style": "none", // IE and Edge
        "scrollbar-width": "none", // Firefox
      },
    },
  },
  plugins: [],
};
export default config;

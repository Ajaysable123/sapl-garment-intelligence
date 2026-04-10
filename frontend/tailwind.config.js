/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Premium Warm Cream × Fashion Palette ──────────────────────────
        // Backgrounds — warm cream, not cold white (think Bottega / The Row)
        "background":                 "#F8F6F2",
        "on-background":              "#141210",
        "surface":                    "#F8F6F2",
        "on-surface":                 "#141210",
        "on-surface-variant":         "#524F4C",
        "surface-variant":            "#E8E5E1",

        // Surface containers — warm graduated cream
        "surface-container-lowest":   "#FFFFFF",
        "surface-container-low":      "#F2F0EB",
        "surface-container":          "#ECEAE5",
        "surface-container-high":     "#E6E3DE",
        "surface-container-highest":  "#DED9D3",
        "surface-bright":             "#FAF9F6",
        "surface-dim":                "#CECCCC",

        // Borders — warm subtle
        "outline-variant":            "#DAD7D2",
        "outline":                    "#9B9895",

        // Brand blue — unchanged, used sparingly
        "primary":                    "#005ab4",
        "on-primary":                 "#FFFFFF",
        "primary-container":          "#0873df",
        "on-primary-container":       "#fefcff",
        "primary-fixed":              "#d6e3ff",
        "primary-fixed-dim":          "#aac7ff",
        "on-primary-fixed":           "#001b3e",
        "on-primary-fixed-variant":   "#00458d",
        "inverse-primary":            "#aac7ff",

        // Secondary — warm mushroom
        "secondary":                  "#6B6560",
        "on-secondary":               "#FFFFFF",
        "secondary-container":        "#D4CFC9",
        "on-secondary-container":     "#3A3531",
        "secondary-fixed":            "#E8E5E1",
        "secondary-fixed-dim":        "#C9C5C0",
        "on-secondary-fixed":         "#1A1714",
        "on-secondary-fixed-variant": "#4A4743",

        // Tertiary — warm amber/gold
        "tertiary":                   "#8C6B00",
        "on-tertiary":                "#FFFFFF",
        "tertiary-container":         "#C49C00",
        "on-tertiary-container":      "#fffbff",
        "tertiary-fixed":             "#F5E4B0",
        "tertiary-fixed-dim":         "#E8CE80",
        "on-tertiary-fixed":          "#261D00",
        "on-tertiary-fixed-variant":  "#6B5000",

        // States
        "error":                      "#ba1a1a",
        "on-error":                   "#ffffff",
        "error-container":            "#ffdad6",
        "on-error-container":         "#93000a",

        // Inverse
        "inverse-surface":            "#252220",
        "inverse-on-surface":         "#F2F0EB",
        "surface-tint":               "#005db8",
      },

      borderRadius: {
        DEFAULT: "0.75rem",
        sm:      "0.5rem",
        md:      "0.75rem",
        lg:      "1.25rem",
        xl:      "2rem",
        full:    "9999px",
      },

      fontFamily: {
        sans:    ["'Inter'", "system-ui", "sans-serif"],
        display: ["'Cormorant Garamond'", "'Georgia'", "serif"],
        serif:   ["'Cormorant Garamond'", "'Georgia'", "serif"],
        body:    ["'Inter'", "sans-serif"],
        mono:    ["'SF Mono'", "'Fira Code'", "monospace"],
      },

      boxShadow: {
        // Premium layered shadows (Apple-inspired)
        "card":    "0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
        "card-lg": "0 2px 8px rgba(0,0,0,0.05), 0 20px 48px rgba(0,0,0,0.08)",
        "float":   "0 4px 16px rgba(0,0,0,0.08), 0 20px 48px rgba(0,0,0,0.12)",
        "nav":     "0 1px 0 rgba(0,0,0,0.06), 0 4px 20px rgba(0,0,0,0.04)",
        "glow":    "0 0 0 3px rgba(0,90,180,0.15)",
      },

      letterSpacing: {
        tightest: "-0.04em",
        tighter:  "-0.02em",
        tight:    "-0.01em",
        normal:   "0em",
        wide:     "0.04em",
        wider:    "0.08em",
        widest:   "0.12em",
        editorial:"0.15em",
      },
    },
  },
  plugins: [],
}

/**
 * Pi Chatbot Design System
 * Following professional UI/UX design principles:
 * - Typography Hierarchy with clear Bold/Regular weights
 * - 60-30-10 Color Rule
 * - Consistent Icon Styling (Lucide React outlines)
 */

// ============================================
// TYPOGRAPHY HIERARCHY
// ============================================
export const TYPOGRAPHY = {
  // Display / Hero Level
  h1: {
    size: "3xl",
    weight: "bold", // font-700
    tracking: "tight",
    lineHeight: "tight",
    usage: "Page titles, main headings",
  },

  // Section Headings
  h2: {
    size: "2xl",
    weight: "semibold", // font-600
    tracking: "tight",
    lineHeight: "tight",
    usage: "Section headers, modal titles",
  },

  // Subsection Headings
  h3: {
    size: "xl",
    weight: "semibold", // font-600
    tracking: "normal",
    usage: "Subsection headers, labels",
  },

  // Body Text
  body: {
    size: "base",
    weight: "normal", // font-400
    lineHeight: "relaxed",
    usage: "Main content, messages",
  },

  // Small Text
  small: {
    size: "xs",
    weight: "normal", // font-400
    usage: "Captions, hints, timestamps",
  },

  // Button/Action Text
  button: {
    size: "sm",
    weight: "semibold", // font-600
    usage: "Button labels, CTAs",
  },
} as const;

// ============================================
// COLOR PALETTE (60-30-10 RULE)
// ============================================
export const COLOR_PALETTE = {
  // PRIMARY COLOR (60% - Dark Emerald Background)
  primary: {
    darkest: "#0b1a0e", // Core background
    dark: "#141f16", // Secondary background
    medium: "#1a2820", // Tertiary background
    usage: "Main background, large areas",
    distribution: "60%",
  },

  // SECONDARY COLORS (30% - Neutrals & Text)
  secondary: {
    text: {
      default: "#e5e7eb", // text-gray-200
      muted: "#9ca3af", // text-gray-400
      subtle: "#6b7280", // text-gray-500
    },
    backgrounds: {
      light: "#f3f4f6", // Light backgrounds
      muted: "#1f2937", // text-gray-800
    },
    usage: "Text, secondary elements",
    distribution: "30%",
  },

  // ACCENT COLOR (10% - Gold for Actions)
  accent: {
    primary: "#c9a94e", // Royal Gold
    light: "#d4b860", // Light Gold
    darkest: "#8b6914", // Dark Gold
    usage: "Buttons, highlights, interactive elements",
    distribution: "10%",
  },

  // SUPPORTING COLORS
  success: {
    base: "#7cb342", // Emerald Green
    light: "#9ccc65", // Light Green
    usage: "Success states, bot indicators",
  },

  status: {
    error: "#ef4444", // Red
    warning: "#f59e0b", // Amber
    info: "#3b82f6", // Blue
  },
} as const;

// ============================================
// ICON SYSTEM
// ============================================
export const ICON_SYSTEM = {
  style: "outline", // Consistent Lucide React outline style
  strokeWidth: 1.5, // Standard stroke width for all icons
  sizes: {
    xs: 16,
    sm: 20,
    md: 24,
    lg: 32,
    xl: 40,
  },
  iconLibrary: "lucide-react",
  guidelines: [
    "All icons use outline style (stroke-based)",
    "Consistent stroke-width of 1.5",
    "Size: 20px for nav, 16px for inline, 24px for standalone",
    "Color: Always use accent primary or secondary text colors",
    "Never mix filled and outline icons in same component",
  ],
} as const;

// ============================================
// IMAGERY GUIDELINES
// ============================================
export const IMAGERY = {
  placeholders: {
    source: "/placeholder.svg?height={height}&width={width}",
    sizes: {
      avatar: { height: 64, width: 64 },
      thumbnail: { height: 200, width: 200 },
      banner: { height: 400, width: 1200 },
    },
  },
  requirements: [
    "Use high-quality images (min 72 DPI)",
    "Optimize for web (WebP format preferred)",
    "Maintain aspect ratios for consistency",
    "Always include descriptive alt text",
    "Lazy load images when possible",
  ],
} as const;

// ============================================
// COLOR USAGE REFERENCE
// ============================================
export const COLOR_USAGE = {
  backgrounds: {
    primary: COLOR_PALETTE.primary.darkest, // Main app background
    secondary: COLOR_PALETTE.primary.dark, // Sections
    tertiary: COLOR_PALETTE.primary.medium, // Cards
    hover: `${COLOR_PALETTE.accent.primary}/10`, // Hover states
    active: `${COLOR_PALETTE.accent.primary}/20`, // Active states
  },
  text: {
    heading: COLOR_PALETTE.accent.primary, // Main headings
    body: COLOR_PALETTE.secondary.text.default, // Body text
    muted: COLOR_PALETTE.secondary.text.muted, // Secondary text
    subtle: COLOR_PALETTE.secondary.text.subtle, // Tertiary text
  },
  interactive: {
    button: {
      background: `linear-gradient(135deg, ${COLOR_PALETTE.accent.primary}, ${COLOR_PALETTE.accent.light})`,
      text: COLOR_PALETTE.primary.darkest,
      hover: `linear-gradient(135deg, ${COLOR_PALETTE.accent.light}, ${COLOR_PALETTE.accent.primary})`,
    },
    input: {
      border: `${COLOR_PALETTE.accent.primary}/25`,
      focus: `${COLOR_PALETTE.accent.primary}/100`,
    },
  },
  status: {
    success: COLOR_PALETTE.success.base,
    error: COLOR_PALETTE.status.error,
    warning: COLOR_PALETTE.status.warning,
    info: COLOR_PALETTE.status.info,
  },
} as const;

// ============================================
// LAYOUT & SPACING
// ============================================
export const SPACING = {
  xs: "0.25rem", // 4px
  sm: "0.5rem", // 8px
  md: "1rem", // 16px
  lg: "1.5rem", // 24px
  xl: "2rem", // 32px
  "2xl": "2.5rem", // 40px
  "3xl": "3rem", // 48px
} as const;

// ============================================
// COMPONENT GUIDELINES
// ============================================
export const COMPONENT_GUIDELINES = {
  buttons: {
    typography: "button (semibold)",
    colors: COLOR_USAGE.interactive.button,
    padding: "py-2.5 px-4",
    borderRadius: "rounded-lg",
  },
  inputs: {
    typography: "body (normal)",
    colors: COLOR_USAGE.interactive.input,
    borderRadius: "rounded-lg",
    padding: "py-2.5 px-4",
  },
  cards: {
    background: COLOR_PALETTE.primary.medium,
    border: `1px solid ${COLOR_PALETTE.accent.primary}/20`,
    borderRadius: "rounded-xl",
    padding: "p-6",
  },
  messages: {
    user: {
      background: `linear-gradient(135deg, ${COLOR_PALETTE.accent.primary}, ${COLOR_PALETTE.accent.light})`,
      text: COLOR_PALETTE.primary.darkest,
      borderRadius: "rounded-xl rounded-br-none",
    },
    bot: {
      background: COLOR_PALETTE.primary.medium,
      text: COLOR_PALETTE.secondary.text.default,
      borderRadius: "rounded-xl rounded-bl-none",
    },
  },
} as const;

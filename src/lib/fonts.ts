// System font configuration - no external dependencies
// Uses native system fonts for consistent, fast loading across all platforms
export const fontVariable = "--font-system";

export const fontFamily = 
  "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'";

// CSS custom properties for consistent theming
export const fontStyles = `
  :root {
    --font-system: ${fontFamily};
  }
  
  .font-system {
    font-family: var(--font-system);
  }
`;

// For components that need the variable
export const fontClass = "font-system";
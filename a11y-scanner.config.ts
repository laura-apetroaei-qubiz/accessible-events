export default {
  startUrl: "https://example.com",
  maxDepth: 2,
  maxPages: 50,
  sameOriginOnly: true,

  browser: {
    headless: true,
    viewport: { width: 1366, height: 768 },
    timeout: 30000,
  },

  axe: {
    enabled: true,
    tags: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
  },

  customRules: {
    clickableDiv: true,
    placeholderOnlyLabel: true,
    iconButtonName: true,
    targetSize: true,
    skipLink: true,
    toastAnnounced: false,
    modalFocusReturn: true,
    buttonType: true,
  },

  reports: {
    outputDir: "./reports",
    formats: ["html", "json"],
    screenshots: true,
  },

  ci: {
    enabled: false,
    failOn: "serious",
  },

  exclude: ["/logout", "/delete", "/admin"],
};
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        hover: 'var(--bg-hover)',
        hairline: 'var(--border-hairline)',
        ink: 'var(--text-primary)',
        'ink-muted': 'var(--text-secondary)',
        accent: 'var(--accent-primary)',
        'accent-hover': 'var(--accent-hover)',
        'accent-fg': 'var(--accent-fg)',
        'accent-text': 'var(--accent-text)',
        'accent-subtle': 'var(--accent-subtle)',
        sage: 'var(--semantic-sage)',
        'sage-subtle': 'var(--semantic-sage-subtle)',
        vermilion: 'var(--semantic-vermilion)',
        'vermilion-subtle': 'var(--semantic-vermilion-subtle)',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};

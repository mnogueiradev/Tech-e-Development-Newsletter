# Design: Techndevn newsletter

The locked system for the public newsletter site. Route layouts share these tokens and differ only in the content they present.

## System
- Genre: editorial
- Shape of the home page: Index-First
- Theme: Newsprint, adapted to the existing brand
- Axes: dark/grotesk-sans/warm · posture: restrained
- Hero signature: the nine-story issue preview with the supplied Tech & Development identity banner.

## Tokens
`src/tokens.css` is the source of truth. The brand values remain unchanged:

```css
@theme {
  --color-brand-dark: #0F1115;
  --color-brand-card: #16181D;
  --color-brand-border: #2A2F3D;
  --color-brand-text: #F5F7FA;
  --color-brand-muted: #A1A8B3;
  --color-brand-accent: #F59E0B;
  --color-brand-accent-hover: #D97706;
  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-heading: 'Manrope', ui-sans-serif, system-ui, sans-serif;
}
```

Paper and ink roles map to those brand tokens. Corners and shadows stay square and flat. The shared spacing, type scale, easings, and durations are in `src/tokens.css`.

## Controls
- Primary: amber fill · square · 50px minimum height
- Secondary: ink rule · square · same height

## Motion
- Character: still; motion is limited to control feedback and loading state.
- Reduced motion collapses animations and transitions immediately.

## Exports
`src/tokens.css` in this project.

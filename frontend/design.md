# Design: Techndevn newsletter

The public newsletter site uses a dark editorial system while keeping its routes, article feed and signup behavior.

## System
- Genre: atmospheric
- Shape: Newsletter landing
- Theme: brand-derived dark editorial, by user request
- Axes: dark/grotesk-sans/warm · restrained
- Hero signature: the nine-story promise and the signup action, without the newsletter screenshot.

## Tokens
`src/tokens.css` is the source of truth. The dark charcoal canvas, warm ivory text and softened amber preserve the brand palette. Manrope and Inter remain the display and body faces.

Controls stay square with an amber primary action and a visible amber focus ring. Article images stay in natural color. Rules and spacing carry the hierarchy instead of rounded cards or decorative gradients.

## Motion
The page stays still; feedback is limited to control states and existing loading behavior. Reduced motion collapses animations and transitions immediately.

## Exports
`src/tokens.css` in this project.

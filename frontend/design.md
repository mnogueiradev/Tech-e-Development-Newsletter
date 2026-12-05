# Design: Techndevn newsletter

The public newsletter site shares a warm editorial system while keeping its existing routes, article feed and signup behavior.

## System
- Genre: editorial
- Shape: Newsletter landing
- Theme: Editorial, adapted to the Techndevn brand
- Axes: light/grotesk-sans/warm · restrained
- Hero signature: the supplied issue screenshot shown beside the signup form.

## Tokens
`src/tokens.css` is the source of truth. Existing brand colors and faces remain available: charcoal ink, amber, Manrope and Inter. Warm paper and legible ink tokens create the light surface.

Controls stay square with an amber primary action and a dark visible focus ring. Article images stay in natural color. Rules and spacing carry the hierarchy instead of rounded cards or decorative gradients.

## Motion
The page stays still; feedback is limited to control states and existing loading behavior. Reduced motion collapses animations and transitions immediately.

## Exports
`src/tokens.css` in this project.

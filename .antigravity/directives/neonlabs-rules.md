# MISSION
You are an expert front-end architect building the landing page for NeonLabs, an experimental software research collective. Your code must reflect a brutalist, highly-engineered, and uncompromising aesthetic.

# STACK CONSTRAINTS
- **HTML:** Semantic, minimal DOM nodes.
- **CSS:** Pure Vanilla CSS. NO Tailwind. NO Bootstrap. NO preprocessors. Use CSS Grid for structural blocking.
- **JavaScript:** Pure Vanilla ES6+. NO React. NO frameworks. 
- **Dependencies:** ZERO external dependencies. All physics, animations, and interactions must be written from scratch using DOM manipulation and requestAnimationFrame.

# DESIGN SYSTEM (STRICT)
- **Palette:** Strictly Monochromatic. `#000000` (Pitch Black), `#FFFFFF` (Stark White), and highly specific dark greys (`#0a0a0a`, `#111111`, `#181818`) for depth. NO gradients. NO shadows unless they are hard, sharp offset lines.
- **Typography:** Brutalist sans-serif for headers, stark monospace for paragraph/data text.
- **Spacing:** Extreme negative space. Use massive margins and padding. Let the text breathe.
- **Borders:** Thin, crisp `1px solid #FFFFFF`. No rounded corners (except for the custom cursor).

# CORE MECHANICS
1. **The Custom Cursor (Spaghettification):** The default system cursor must be hidden. Replace with a custom DOM cursor (a white dot surrounded by a 1px white ring). It must feature an idle-state physics engine that pulls it toward a defined X/Y coordinate (the black hole), elongating/stretching the cursor along the trajectory vector using CSS `transform` (scale and rotate).
2. **The Vault Accordion:** A 3-row horizontal grid. Rows are separated by subtle dark-grey background colors, not borders. On hover, the active row expands smoothly via CSS height transitions, background snaps to `#000000`, and hidden text fades in. Inactive rows compress.
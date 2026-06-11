# SKILL: Modern Vanilla JavaScript & CSS Architecture

## 1. DOM Manipulation (The "Vanilla React" Approach)
- **Rule:** Never use `innerHTML` for injecting dynamic user content.
- **Skill:** Use `document.createElement`, `classList.add`, and `append()` for creating nodes.
- **Event Delegation:** For multiple interactive elements (like the Vault accordion), attach a single event listener to the parent container rather than looping through and attaching listeners to every child node.

## 2. CSS Grid & Layout Geometry
- **Rule:** Avoid absolute positioning for structural layouts; use it only for visual effects (like the custom cursor).
- **Skill:** Default to `display: grid` for complex structural blocking. Use `gap` instead of margin for spacing between grid items.
- **Transitions:** Only animate hardware-accelerated properties (`transform` and `opacity`). Never animate `width`, `height`, or `top/left` if a high framerate is required.

## 3. High-Performance Physics (Canvas/DOM)
- **Rule:** Any continuous animation or physics calculation must be decoupled from DOM events.
- **Skill:** Use the `requestAnimationFrame` pattern. Calculate state variables (x, y, velocity) in the animation loop, and only apply the visual updates to the DOM node's `style.transform` at the end of the frame.
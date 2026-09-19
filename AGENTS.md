# Agent Guidelines: Taste Skill Integration (Leonxlnx/taste-skill)

This workspace integrates **Leonxlnx/taste-skill** (`.agents/skills/`) to enforce high-taste, anti-slop frontend craftsmanship across all components and pages.

---

## 1. Core Philosophy & Anti-Default Discipline

Never default to generic, low-effort AI templates:
- **No Cliché Color Schemes**: Reject arbitrary purple-to-blue gradients, cyan text on dark backgrounds, or glowing drop-shadows that serve no spatial logic.
- **No Uniform Card Grids**: Avoid monotonous 3-column feature cards with identical stacked icons.
- **No Unsolicited Fluff**: Every layout element, line of typography, and border radius must trace to functional intent and optical hierarchy.
- **Purposeful Motion**: Avoid constant infinite-loop animations. Use grounded, physics-based transitions (`motion/react`) tied directly to user interactions.

---

## 2. The Three Dials (Taste Configuration)

Before building or modifying UI surfaces, calibrate according to the design context:
* **`DESIGN_VARIANCE` (1-10, default: 7)**: Balance between clean geometric structure and creative compositional asymmetry.
* **`MOTION_INTENSITY` (1-10, default: 5)**: Smooth, subtle entering transitions and tactile interactive feedback (100–300ms cubic-bezier).
* **`VISUAL_DENSITY` (1-10, default: 4)**: Generous negative space, breathable margins, and deliberate content grouping.

---

## 3. Typography & Spatial Hierarchy

- **Pairing & Scale**: Pair distinctive display typography with high-legibility body fonts. Maintain a mathematical scale ratio (≥ 1.25) with clear heading level progression.
- **Optical Spacing**: Container outer padding must always be equal to or greater than inner child element spacing.
- **Nested Radii**: When placing rounded elements within rounded containers, calculate: `Inner Radius = Outer Radius - Padding`.
- **Text Readability**: Adhere strictly to WCAG AA contrast (≥ 4.5:1 for body copy). Constrain line lengths to 65–75 characters for optimal reading cadence.

---

## 4. Installed Skills Reference

The following specialized skills from `Leonxlnx/taste-skill` are installed in `.agents/skills/` and should be referenced:
- `design-taste-frontend`: Core anti-slop frontend heuristics and design read protocol.
- `gpt-taste`: Strict aesthetic constraints and anti-template guardrails.
- `high-end-visual-design`: Craft, visual rhythm, lighting, contrast, and refined micro-details.
- `minimalist-ui`: Restraint, subtle borders, editorial negative space.
- `redesign-existing-projects`: Elevating existing pages while maintaining functionality and established brand identity.
- `brandkit`: Color tokens, typographic consistency, and cohesive design primitives.

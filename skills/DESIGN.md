# TaskFlow

## Mission
Create implementation-ready, token-driven UI guidance for TaskFlow that is optimized for consistency, accessibility, and fast delivery across marketing site.

## Brand
- Product/brand: TaskFlow
- URL: https://taskflowapp.framer.ai/
- Audience: buyers, teams, and decision-makers
- Product surface: marketing site

## Style Foundations
- Visual style: clean, functional, implementation-oriented
- Main font style: `font.family.primary=Inter`, `font.family.stack=Inter, Inter Placeholder, sans-serif`, `font.size.base=16px`, `font.weight.base=700`, `font.lineHeight.base=20px`
- Typography scale: `font.size.xs=12px`, `font.size.sm=13px`, `font.size.md=14px`, `font.size.lg=16px`, `font.size.xl=18px`, `font.size.2xl=24px`, `font.size.3xl=36px`, `font.size.4xl=64px`
- Color palette: `color.text.primary=#111827`, `color.text.secondary=#6b7280`, `color.text.tertiary=#666666`, `color.text.inverse=#ffffff`, `color.surface.base=#000000`, `color.surface.strong=#f9fafb`
- Spacing scale: `space.1=4px`, `space.2=8px`, `space.3=16px`, `space.4=20px`, `space.5=24px`
- Radius/shadow/motion tokens: `radius.xs=6px`, `radius.sm=8px`, `radius.md=16px`, `radius.lg=1000px` | `shadow.1=rgba(0, 0, 0, 0) 0px 0.48175px 0.48175px -1.25px, rgba(0, 0, 0, 0) 0px 1.83083px 1.83083px -2.5px, rgba(0, 0, 0, 0) 0px 8px 8px -3.75px`

## Accessibility
- Target: WCAG 2.2 AA
- Keyboard-first interactions required.
- Focus-visible rules required.
- Contrast constraints required.

## Writing Tone
Concise, confident, implementation-focused.

## Rules: Do
- Use semantic tokens, not raw hex values, in component guidance.
- Every component must define states for default, hover, focus-visible, active, disabled, loading, and error.
- Component behavior should specify responsive and edge-case handling.
- Interactive components must document keyboard, pointer, and touch behavior.
- Accessibility acceptance criteria must be testable in implementation.

## Rules: Don't
- Do not allow low-contrast text or hidden focus indicators.
- Do not introduce one-off spacing or typography exceptions.
- Do not use ambiguous labels or non-descriptive actions.
- Do not ship component guidance without explicit state rules.

## Guideline Authoring Workflow
1. Restate design intent in one sentence.
2. Define foundations and semantic tokens.
3. Define component anatomy, variants, interactions, and state behavior.
4. Add accessibility acceptance criteria with pass/fail checks.
5. Add anti-patterns, migration notes, and edge-case handling.
6. End with a QA checklist.

## Required Output Structure
- Context and goals.
- Design tokens and foundations.
- Component-level rules (anatomy, variants, states, responsive behavior).
- Accessibility requirements and testable acceptance criteria.
- Content and tone standards with examples.
- Anti-patterns and prohibited implementations.
- QA checklist.

## Component Rule Expectations
- Include keyboard, pointer, and touch behavior.
- Include spacing and typography token requirements.
- Include long-content, overflow, and empty-state handling.
- Include known page component density: links (35), inputs (12), lists (4), buttons (2), cards (1), navigation (1).

- Extraction diagnostics: Audience and product surface inference confidence is low; verify generated brand context.

## Quality Gates
- Every non-negotiable rule must use "must".
- Every recommendation should use "should".
- Every accessibility rule must be testable in implementation.
- Teams should prefer system consistency over local visual exceptions.

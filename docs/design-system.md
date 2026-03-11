# FAROVON Design System
> Single source of truth for all UI decisions. Every developer and designer must follow this document.

---

## 1. Design Philosophy

FAROVON is a **corporate HR & training platform**. Its visual identity must communicate **trust, clarity, and professionalism** while still feeling modern and alive. The app primarily lives on mobile (as a progressive web app rendered in a browser) but must look excellent on desktop as well.

**Core principles:**
- **Mobile-first.** Every layout decision starts at 375px and scales up.
- **Application feel.** The UI must feel like a native mobile app — bottom navigation, full-bleed screens, no scroll-heavy pages.
- **Clarity over decoration.** Every visual element must serve a purpose.
- **Subtle motion.** Micro-interactions (150–250ms) provide feedback without distraction.
- **No emojis.** All icons must be SVG (Lucide icon set). Emojis in UI are strictly prohibited.

---

## 2. Color Palette

All colors are defined as CSS custom properties on `:root`.

| Token | Value | Usage |
|---|---|---|
| `--brand-primary` | `#E30613` | CTAs, active states, accent highlights, links |
| `--brand-primary-light` | `#FEF2F2` | Tinted backgrounds on active/selected elements |
| `--brand-primary-dark` | `#C30511` | Hover state of primary buttons |
| `--brand-navy` | `#0F172A` | Primary text, headings, high-contrast labels |
| `--bg-main` | `#F8FAFC` | App background (Slate 50) |
| `--surface` | `#FFFFFF` | Cards, modals, inputs, elevated surfaces |
| `--border-color` | `#E2E8F0` | Input borders, dividers, card borders (Slate 200) |
| `--text-primary` | `#1E293B` | All body text (Slate 800) — 7:1 contrast on white |
| `--text-secondary` | `#475569` | Supporting text, subtitles (Slate 600) — 4.8:1 |
| `--text-muted` | `#94A3B8` | Placeholders, disabled states (Slate 400) |
| `--white` | `#FFFFFF` | Text on dark/colored backgrounds |

### Usage Rules
- Never use `--text-muted` as body or label text — it fails WCAG AA on white.
- Red CTA buttons always carry **white** text — never dark text on red.
- Light gray backgrounds (`--bg-main`) create visual separation between layers.

---

## 3. Typography

```
Heading font: DM Sans (Google Fonts)
Body font:    Inter (Google Fonts)
```

```css
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');

--font-heading: 'DM Sans', sans-serif;
--font-body:    'Inter', sans-serif;
```

**DM Sans** for all headings: modern, geometric, confident — matches the corporate-but-friendly tone.  
**Inter** for all body text and UI labels: maximally legible at small sizes, neutral, professional.

### Scale

| Token | Size | Weight | Line Height | Usage |
|---|---|---|---|---|
| `--text-xs` | 11px | 600 | 1.4 | Labels, uppercase badges |
| `--text-sm` | 13px | 500 | 1.5 | Meta, secondary labels |
| `--text-base` | 16px | 400 | 1.6 | Body text (minimum on mobile) |
| `--text-lg` | 18px | 600 | 1.4 | Card titles, section headers |
| `--text-xl` | 22px | 700 | 1.3 | Page sub-headings |
| `--text-2xl` | 28px | 800 | 1.2 | Step headings, H1 on cards |
| `--text-3xl` | 36px | 800 | 1.1 | Hero headings |

### Rules
- Minimum body text on mobile: **16px**
- Maximum line length: **65–75 characters**
- Uppercase labels: use `letter-spacing: 0.06em`
- Never use font-weight below 400 in UI copy

---

## 4. Spacing System

Based on a **4px base unit**. All spacing values must be multiples of 4.

| Token | Value | Usage |
|---|---|---|
| `--space-1` | 4px | Tight gaps (icon to label) |
| `--space-2` | 8px | Internal element spacing |
| `--space-3` | 12px | Compact component padding |
| `--space-4` | 16px | Standard padding, gap between form fields |
| `--space-5` | 20px | Card padding (mobile) |
| `--space-6` | 24px | Standard card padding |
| `--space-8` | 32px | Section spacing |
| `--space-10` | 40px | Large section separation |
| `--space-12` | 48px | Page-level separation |

### Rules
- Buttons must have at least `16px` margin between them vertically.
- Every form field group needs `20px` of bottom margin.
- Headings must have at least `8px` gap below them before body text.
- Body text must have at least `24px` gap before a button.

---

## 5. Border Radius

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | 8px | Small chips, tags |
| `--radius-md` | 12px | Inputs, small cards |
| `--radius-lg` | 16px | Standard cards, buttons |
| `--radius-xl` | 24px | Large feature cards |
| `--radius-2xl` | 32px | Modal overlays |
| `--radius-full` | 9999px | Pills, badges, avatars |

---

## 6. Shadow System

Small, purposeful shadows. Never large blurry Neumorphic shadows.

| Token | Value | Usage |
|---|---|---|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Default card border supplementation |
| `--shadow-md` | `0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)` | Hover state elevation |
| `--shadow-lg` | `0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)` | Floating elements (dock, modals) |
| `--shadow-red` | `0 4px 14px rgba(227,6,19,0.35)` | Primary red CTA buttons |

---

## 7. Components

### Buttons

| Class | Background | Text | Shadow | Usage |
|---|---|---|---|---|
| `.btn-primary` | `#E30613` | `#FFFFFF` | `--shadow-red` | Main CTA — one per view |
| `.btn-secondary` | `#F1F5F9` | `#1E293B` | none | Back / secondary action |
| `.btn-ghost` | transparent | `#E30613` | none | Tertiary / text-link actions |

**Size:** Height `52px` on mobile, `48px` on desktop. Width `100%` on mobile by default.  
**Spacing:** Minimum `16px` vertical gap between stacked buttons.  
**Disabled:** `opacity: 0.4`, `cursor: not-allowed`, no shadow.  
**Hover:** Primary darkens to `#C30511`, lifts `translateY(-1px)`.  
**Active:** Returns to `translateY(0)`.  
**Focus:** Visible red ring `box-shadow: 0 0 0 3px rgba(227,6,19,0.3)`.

### Inputs / Selects

- Height: `52px` on mobile
- Border: `1.5px solid #E2E8F0`
- Border-radius: `var(--radius-md)` = 12px
- Focus: border turns `#E30613`, red `0 0 0 4px rgba(227,6,19,0.1)` ring
- Label: uppercase, `13px`, `font-weight: 700`, `color: #475569`, `8px` below label before input
- Bottom margin per field group: `20px`

### Cards

- Background: `#FFFFFF`
- Border: `1px solid #E2E8F0`
- Border-radius: `var(--radius-xl)` = 24px
- Padding: `24px`
- Shadow: `var(--shadow-sm)`
- Hover: shadow upgrades to `var(--shadow-md)`, no layout shift

### Bottom Navigation Dock

- Fixed, `bottom: 24px`, `left: 16px`, `right: 16px`
- Background: `rgba(255,255,255,0.85)` + `backdrop-filter: blur(16px)`
- Border: `1px solid rgba(226,232,240,0.8)`
- Border-radius: `var(--radius-xl)` = 24px
- Shadow: `var(--shadow-lg)`
- Item height: `56px`, icon `20px`, label `10px / font-weight 700`
- Active item: background `#E30613`, color `white`, border-radius `var(--radius-md)`
- Inactive: color `#94A3B8`
- **App body:** `padding-bottom: 120px` to clear the dock

### Avatar

- Size: `40px` (default), `48px` (header)
- Border-radius: `50%`
- Background: `#E30613`, text: `white`, font-weight: `800`
- Never show first letter of email — always full_name[0]

---

## 8. Layout

### Container

```css
.container {
  width: 100%;
  max-width: 480px;    /* Mobile cap */
  margin: 0 auto;
  padding: 0 20px;
}

@media (min-width: 768px) {
  .container { max-width: 680px; }
}

@media (min-width: 1280px) {
  .container { max-width: 1200px; }
}
```

### App Shell (Mobile)

```
┌─────────────────────────────┐
│  App Bar (sticky, 72px)     │
├─────────────────────────────┤
│                             │
│  Main Content               │
│  (scrollable, pb: 120px)    │
│                             │
│                             │
├─────────────────────────────┤
│  Bottom Dock (fixed, 72px)  │
└─────────────────────────────┘
```

### Grid System

- Mobile: 1 column
- Tablet (≥768px): 2 columns
- Desktop (≥1024px): 3 or 4 columns max
- Gap: `20px` mobile, `24px` desktop

---

## 9. Icons

**Icon set:** [Lucide Icons](https://lucide.dev/) — consistent 24×24 viewBox, 2px stroke width.

**Rules:**
- All icons are inline SVG — never emoji, never font icons, never image tags for UI icons
- Stroke width: `1.5` for most icons, `2` for emphasis
- Icon color should match adjacent text color
- Minimum touch target for icon-only buttons: `44×44px`
- Every icon-only button must have `aria-label`

---

## 10. Motion & Animation

| Type | Duration | Easing | Usage |
|---|---|---|---|
| Micro-interaction | 150ms | `ease` | Button hover, focus ring |
| Component transition | 250ms | `cubic-bezier(0.4,0,0.2,1)` | Tab switch, card hover |
| Page slide | 300ms | `cubic-bezier(0.4,0,0.2,1)` | Step transitions |
| Entrance | 400ms | `cubic-bezier(0.16,1,0.3,1)` | Modal/card appear |

**Rules:**
- Always respect `prefers-reduced-motion`
- Use `transform` and `opacity` only — never animate `width`, `height`, or `margin`
- Page transitions: `slide X` (±20px) + `opacity`
- Never animate more than 3 elements simultaneously on mobile

---

## 11. Navigation

### On mobile
The app uses a **bottom dock** for primary navigation. No sidebar, no hamburger menu.  
Maximum 4–5 items.

### On desktop
The bottom dock stays centered and floats above the page. This preserves the mobile-app feel.  
The app bar stays sticky at the top.

---

## 12. Registration / Onboarding Flow

- White card (`--surface`) centered, `max-width: 480px`
- Progress bar: thin 4px line segments, one per step, compact above the form
- Steps slide horizontally (left→right = forward, right→left = back)
- One primary CTA per step (`btn-primary`, full-width)
- One secondary back action (`btn-secondary`, full-width, below primary, `16px` gap)
- Labels positioned as grey uppercase text above each field (`8px` gap)

---

## 13. Accessibility Checklist

- [ ] All text meets WCAG AA (4.5:1 contrast minimum)
- [ ] All clickable elements have `cursor: pointer`
- [ ] All icon-only buttons have `aria-label`
- [ ] All form inputs have matching `<label>` via `for` attribute
- [ ] Focus rings visible on all interactive elements
- [ ] `prefers-reduced-motion` respected in all animations
- [ ] No content hidden behind fixed elements (app bar / dock)
- [ ] Touch targets minimum `44×44px`

---

## 14. Do / Don't

| Do | Don't |
|---|---|
| Use Lucide SVG icons | Use emojis as icons |
| White text on red buttons | Dark text on red buttons |
| `16px+` spacing between stacked buttons | Buttons touching each other |
| Subtle `shadow-sm` on cards | Heavy Neumorphic double shadows |
| `#1E293B` for body text | `#94A3B8` for body text |
| 44×44px touch targets | Small icon taps below 44px |
| `cursor: pointer` on all interactive elements | No pointer feedback on cards |
| One primary CTA per screen | Two red CTA buttons side by side |
| Red focus ring on inputs | No focus state |

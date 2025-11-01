# LehrKI Educational Platform - Design Guidelines

## Design Approach

**Selected Approach:** Design System (Material Design 3) with Linear-inspired refinements for productivity interfaces

**Rationale:** LehrKI is a utility-focused, information-dense educational platform requiring clarity, efficiency, and trust. Material Design 3 provides robust patterns for data-heavy interfaces, forms, and dashboards, while Linear's clean aesthetic adds modern polish to productivity tools.

**Core Principles:**
- Clarity over decoration: Information hierarchy is paramount
- Purposeful density: Pack value without overwhelming
- Consistent patterns: Reduce cognitive load across complex features
- Trust through professionalism: Educational context demands credibility

---

## Typography

**Font Family:**
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for code, data, analytics)

**Scale & Hierarchy:**
- Hero/Landing: text-6xl (60px), font-bold
- Page Titles: text-4xl (36px), font-bold
- Section Headers: text-2xl (24px), font-semibold
- Card Titles: text-xl (20px), font-semibold
- Body Text: text-base (16px), font-normal
- Small Text/Captions: text-sm (14px), font-normal
- Micro Labels: text-xs (12px), font-medium

**Treatment:**
- Dashboard titles: tracking-tight for impact
- Body content: leading-relaxed (1.625) for readability
- Data labels: font-medium, tracking-wide for scannability

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24

**Page Structure:**
- Max container width: max-w-7xl (1280px)
- Dashboard padding: p-6 on mobile, p-8 on desktop
- Section spacing: mb-12 between major sections
- Card spacing: gap-6 in grids, p-6 for card interiors

**Grid Systems:**
- Dashboard layouts: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Analytics cards: grid-cols-2 lg:grid-cols-4 for metrics
- Content areas: Single column max-w-4xl for forms/reading
- Resource library: grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4

---

## Component Library

### Navigation
**Top Navigation Bar:**
- Fixed header with backdrop blur
- Logo left, navigation center, user menu + notifications right
- Height: h-16
- Role indicator badge next to user avatar
- Language selector and theme toggle in user dropdown

**Sidebar (Dashboard):**
- Collapsible on mobile (hamburger menu)
- Width: w-64 expanded, w-20 collapsed
- Icon + label navigation items
- Active state: filled background, left border accent
- Nested menu support for multi-level features

### Dashboard Cards
**Stat Cards:**
- Rounded corners: rounded-xl
- Padding: p-6
- Icon in top-left, value large (text-3xl font-bold), label below (text-sm)
- Subtle hover elevation

**Action Cards:**
- Title + description + primary button
- Quick action grid for teachers/admins
- Icon badges for AI-powered features

**Chart Containers:**
- Title bar with dropdown filters
- Chart.js or Recharts integration
- Loading skeletons for data fetching
- Export button in top-right

### Forms & Inputs
**Input Fields:**
- Outlined style with floating labels
- Height: h-12 for standard inputs
- Focus state: ring-2 with accent color
- Error state: red border + message below
- Helper text: text-sm, muted

**Quiz Builder:**
- Question cards with drag handles
- Inline editing with auto-save indicators
- Add question button prominent at bottom
- Question type selector as icon buttons

### Data Display
**Tables:**
- Zebra striping for large datasets
- Sticky header for scroll
- Row actions on hover (right-aligned icons)
- Pagination footer with rows-per-page selector

**Lists:**
- Avatar + title + metadata layout
- Dividers between items
- Hover background highlight
- Expandable rows for details

### AI Features
**AI Tool Panels:**
- Distinct visual treatment with gradient accent border
- "AI-Powered" badge in top-right
- Input area + generate button + results panel
- Token cost indicator before generation
- Loading states with animated gradient skeleton

**Chatbot Interface:**
- Bottom-right floating button (w-14 h-14)
- Expands to chat panel (w-96 h-[600px])
- Message bubbles: user (right-aligned), AI (left-aligned)
- Typing indicator with animated dots

### Modals & Overlays
**Dialog Modals:**
- Max width: max-w-2xl for forms, max-w-4xl for content
- Backdrop blur + dark overlay
- Padding: p-6
- Header with title + close button
- Footer with cancel + confirm actions

**Notifications:**
- Toast position: top-right
- Width: w-96
- Auto-dismiss after 5s
- Types: success (green accent), error (red), info (blue), warning (yellow)

---

## Landing & Marketing Pages

**Hero Section:**
- Full viewport height: min-h-screen
- Two-column layout: Text left (60%), Image/illustration right (40%)
- Large headline (text-6xl), subheading (text-xl), dual CTAs
- Background: Subtle gradient mesh or abstract education-themed illustration

**Features Section:**
- Grid of 6-9 feature cards (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Icon, title, brief description per card
- Hover: subtle lift effect

**Pricing Section:**
- Four-column comparison table
- Highlighted "Popular" plan with elevated card
- Feature checkmarks list
- "Start Free Trial" CTAs

**Social Proof:**
- Testimonial cards with avatar, quote, name, role
- Logo cloud of educational institutions
- Statistics bar: "X students", "Y quizzes", "Z hours saved"

**Footer:**
- Four-column layout: Product links, Resources, Company, Legal
- Newsletter signup form inline
- Social media icons
- Language selector at bottom

---

## Images

**Hero Image:**
- YES - Large hero image showing diverse students collaborating with AI tools
- Position: Right side of hero section
- Style: Modern, bright, diverse representation
- Treatment: Subtle shadow, rounded-2xl corners

**Additional Images:**
- Feature screenshots: Dashboard mockups, AI tools in action (60% width, centered in sections)
- Team section: Professional educator photos (circular crops, grid layout)
- Testimonial avatars: Small circular images (w-12 h-12)
- Resource library: Document thumbnails, video previews

**Image Treatments:**
- All images: object-cover, rounded-lg minimum
- Overlays on images: Use backdrop-blur-sm for button backgrounds
- Loading: Skeleton with shimmer animation

---

## Specific Page Layouts

**Student Dashboard:**
- Top row: 4 stat cards (progress, pending quizzes, tokens, streak)
- Middle: Assigned quizzes list + AI study assistant panel (2-column)
- Bottom: Recent performance chart

**Teacher Dashboard:**
- Quick actions grid (6 cards: Create Quiz, Grade Submissions, Generate Letter, etc.)
- Recent quizzes table
- Class analytics summary chart

**Admin Dashboard:**
- System health metrics (4-column stat cards)
- User growth chart + subscription breakdown
- Recent activity feed + user management quick links

**Quiz Taking Interface:**
- Single question per view (card-based, centered, max-w-3xl)
- Progress bar at top showing question number
- Previous/Next navigation at bottom
- Submit button on final question

**Resource Library:**
- Filter sidebar (left, w-64): Categories, subjects, types
- Main grid: Resource cards with thumbnail, title, metadata
- Upload button: fixed bottom-right

---

## Accessibility & Interactions

- All interactive elements: min touch target 44x44px
- Keyboard navigation: visible focus rings
- Form labels: always visible, never placeholder-only
- Color contrast: WCAG AA minimum (4.5:1 for text)
- Screen reader: aria-labels for icon-only buttons
- Loading states: Skeleton screens, not spinners alone
- Error states: Icon + color + text message

**Animations:** Minimal and purposeful
- Page transitions: 150ms fade
- Card hovers: 200ms transform scale(1.02)
- Modal entrance: 200ms slide-up + fade
- No auto-playing animations on dashboards
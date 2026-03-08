# Epcon Acceptance Flow

A front-end implementation of the Acceptance Flow interface for Epcon's Epi-control platform. Healthcare workers use this screen to review, accept, or decline assigned field activities (like TB screenings or vaccination campaigns) at specific locations.

Built with Angular 17 as a technical assessment for the Front-End Developer role at Epcon.

## Getting Started

```bash
# Clone the repo
git clone https://github.com/PietAlex/epcon-assessment.git
cd epcon-acceptance-flow

# Install dependencies
npm install

# Start the dev server
ng serve
```

Then open `http://localhost:4200`.

To see the mobile layout, open Chrome DevTools and toggle device mode (`Ctrl+Shift+M`), or just resize the browser below 768px.

## What It Does

A healthcare worker receives an email with a link. That link opens this interface, which shows a map with their assigned locations listed in a panel. For each location they can:

- Accept it (with the option to adjust the screenings target and deadline)
- Partially accept it (if they change the values, the button changes to orange to make it clear)
- Decline it with a confirmation step
- Decline all open locations at once

Locations that were already accepted or declined by someone else are shown as read-only with the relevant person's name and date. If a previous acceptor changed the original values, that's flagged with a warning icon and red text showing both the modified and original numbers.

Once the worker has made their choices, they hit "Confirm choices" to submit.

## How It's Built

### Tech Stack

- Angular 17 with standalone components (no NgModules)
- TypeScript with strict typing
- SCSS with BEM naming and CSS custom properties for design tokens
- Leaflet with OpenStreetMap tiles for the map background
- Angular Signals for reactive state management

### Project Structure

The app is a single-page interface, so the structure is kept flat and simple. No routing, no lazy loading, it's just one screen with a few view states.

| Path | What it does |
|------|-------------|
| `models/location.model.ts` | TypeScript interfaces for locations, metadata, work packages. |
| `services/acceptance.service.ts` | State management with Angular signals, mock data, all actions. |
| `components/map-background/` | Full-viewport Leaflet map, purely decorative. |
| `components/location-panel/` | Desktop sidebar — list view, detail view, footer actions. |
| `components/bottom-sheet/` | Mobile draggable sheet with peek/expand/collapse states. |
| `components/location-card/` | Single location row — name, status badge, screenings, deadline. |
| `components/location-detail/` | Full detail view with metadata sections and accept/decline buttons. |
| `components/accept-dialog/` | Accept modal with editable screenings, deadline, comments. |
| `components/decline-dialog/` | Simple decline confirmation modal. |

### Responsive Approach

The desktop and mobile layouts are fundamentally different interaction patterns, not just the same thing made smaller. On desktop (>768px), a left sidebar panel works well with a mouse. On mobile (<768px), a bottom sheet that you can swipe is more natural for thumb-based navigation. Both layouts share the same components and the same service, so no logic duplication.

The switch between them is a plain CSS media query on `display`. No JavaScript breakpoint detection needed.

### State Management

I went with Angular signals rather than NgRx or BehaviorSubjects. For a single-page flow managing around 5-10 locations, signals are the right size tool.

If this were part of a larger app with shared state across many routes and components, I'd consider NgRx. But for this scope, signals keep things simple and readable.

### Design Decisions

CSS custom properties for design tokens: colours, spacing, typography, shadows are all defined as variables in `styles.scss`. This means the design language is consistent and easy to update.

BEM naming for CSS classes: flat, predictable selectors like `.card__status-badge--accepted`. No deep nesting, no specificity wars. Anyone joining the project reads it immediately.

Standalone components: this is where Angular is heading. Each component declares its own imports, no need for shared modules or barrel files. Keeps things self-contained.

## What I'd Do With Bigger Scope

A few things I'd add if this were heading toward production:

- Unit tests: at minimum for the `AcceptanceService` (testing accept/decline/partial-accept state transitions) and the dialog components (testing the partial accept button colour logic).
- API integration: replace the mock data with actual HTTP calls.
- Map overlays: the Figma shows choropleth disease burden shading on the map. Using Leaflet GeoJSON overlays, I could add the coloured regions with a data layer.
- Error handling: loading states, error states for failed API calls, offline support for healthcare workers in areas with dodgy connectivity.
# Project memory

## Product intent & audience

- "Self-Reflecting Room": a single-page, year-in-review (2026) reflective experience in Indonesian, culminating in a live mirror (webcam) moment for self-talk.
- Audience: individual users seeking a quiet, personal, atmospheric reflection ritual; no data persistence, nothing recorded.

## Brand personality & voice

- Intimate, calm, poetic; casual-informal Indonesian ("lu", "nggak") blended with lyrical subtitles.
- Tone invites presence and imperfection: "no need to record, no need to be tidy."

## Visual design & UX direction

- Dark charcoal/obsidian background, soft off-white typography; ambient film grain + slow breathing glow for atmosphere.
- Zero page scroll; full-viewport slide deck of exactly 3 slides with horizontal transitions (slide left/right + fade-in text) tied to direction of travel.
- Slide 3 (mirror): camera dominates — frame fills leftover vertical space, stretches wide (max ~1100px). Main prompt is a small italic line, tiny faded secondary line. Mirrored via `scaleX(-1)`, rounded frame with soft vignette; camera stops cleanly on exit.
- Mirror slide actions: "Kembali" (calm, to intro slide) plus solid off-white pill "Mulai dari Awal" that returns directly to slide 1 (camera stops on exit, restarts on re-entry).
- Graceful, calm fallback UI for denied/unavailable camera.
- Navigation: pill buttons + left/right arrow keys; callbacks preferred over synthetic events.
- Audio: hidden YouTube embedded player as ambient background; subtle mute/unmute speaker icon bottom-right; quiet default volume, looping, no player chrome.
- Responsive: mirror shrinks proportionally on smaller screens without overflow.

## Decisions, constraints & rationale

- Vite + React + Tailwind + lucide-react only; no extra UI/icon packages (per `.bolt/prompt`).
- No backend or storage — privacy by design; camera stream is ephemeral.
- Background audio via YouTube IFrame embed (no downloading/extracting); playback deferred to first user interaction; graceful no-op if track becomes unavailable.
- `@/` path alias for module imports.
- Camera preview and audio can't be verified in the built-in preview browser; user must test in a real browser tab.

## Open questions & assumptions

- Assumes 2026 is the intended review year but copy should stay easily adaptable.
- No explicit brand assets, logo, or name yet beyond the concept title.
- Unverified: webcam behavior and audio playback in production browsers; transition timing/volume may need tuning after feedback.
- Full-bleed frameless mirror was offered but not chosen; may resurface as a future request.
- Dependency risk: soundtrack relies on the specific YouTube video staying live and embeds being allowed.
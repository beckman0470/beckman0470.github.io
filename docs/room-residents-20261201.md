# Room residents and image verification — 2026-12-01

- All eight interactive rooms share a scene-height-based resident size model. Adult, schoolchild and toddler proportions remain distinct, with a depth adjustment. Dining upper-body sprites use a seated multiplier; the living-room grandmother stands at floor level.
- Mouse Mom cycles through walking, choosing a purple comic and reading. Click Mom or the beanbag to jump to the seat; click Mom again to stand. Native buttons support Enter/Space. Pause, offscreen state and reduced-motion preference are respected.
- Existing room backgrounds and character identities are retained; Mouse Mom has a new four-pose transparent action sheet derived from her existing appearance.
- Imported article covers are served locally, extending the homepage cover fix to the article catalogue. Sync remains manual and uses the existing public Vocus source.

Validation: JavaScript syntax and diff whitespace checks; 348 unique image-resource responses across eight main pages, article covers and room assets (all successful, nonempty images). Browser checks cover eight interactive rooms at 390px, six main pages at 360px, the manga room at 768px, and desktop scene inspection. No horizontal overflow observed. Mouse Mom jump, seated reading, keyboard return, pause and mobile navigation expansion verified. This does not certify every individual game or historical article interaction.

## Follow-up mobile alignment check

Rechecked all eight rooms at actual CSS viewport widths 320px and 390px. Resident sprite rectangles stayed inside their stages. Fixed the study cat intercepting the pause control by moving mobile pause controls into a separate row with 44px minimum touch height. Moved living-room Dad inward to prevent right-edge clipping and normalized mobile sizes against both scene width and height. Dining Dodo's alternate name now retains child proportions. Mouse Mom jumps from her current position, retains an 8px horizontal safety margin, and seats on the existing beanbag. Seated sprites stayed entirely inside the scene at both tested widths, with more than 74px vertical clearance from the pause control; clicking pause worked. A later 430px sweep was interrupted by browser-service timeout and is not counted as passed.

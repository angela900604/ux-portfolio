# Haphy Christmas room

`references/christmas-living-room-concept.png` is the visual acceptance plate for the interactive portfolio. Match its layout, furniture placement, proportions, camera, lighting, materials, and Christmas atmosphere as closely as the real-time scene allows.

The plate is a reconstruction target. It is not a flat background, and it is not a Meshy `image_url`. Each furniture piece still needs its own isolated reference before a paid task is created. The interface pills and buttons painted into the plate are scene UI, not texture.

## Camera

Fixed elevated view, the same framing as the plate: bookshelf at the left, tree and window in the back, fireplace at the right, armchair beside it, round rug in the center, coffee table in the right foreground.

## What is modeled

- Meshy GLB furniture from the pipeline, at the spec in `pipeline/assets.mjs`.
- The existing rigged Haphy GLB at `character/haphy-rigged.glb`. Do not regenerate the character.
- Runtime effects, not baked textures: fireplace flames and embers, falling snow outside the window, twinkling tree and garland lights, flickering candles, steam from the mug.

## Interaction

- Idle: Haphy breathes, shifts naturally, turns her head, and wiggles her ears.
- Click the golden picture frame: Haphy hops to the bookshelf, the camera eases in, and About Me content opens. The frame is its own mesh, placed on the bookshelf’s middle shelf. It is not part of the bookshelf GLB.
- Click the blue hardcover book: Haphy hops to the wooden table, the camera eases in, and My Work content opens.
- Fireplace audio is a soft crackle while flames are playing.
- Sound toggle and an information button sit in the top-right corner.

## Still blocked

Paid image-to-3D stays off until the isolated files in `references/assets/` exist and the spend is approved. Do not stand in geometric placeholders for the final furniture.

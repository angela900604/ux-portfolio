# Haphy Christmas room

`references/christmas-living-room-concept.png` is the visual acceptance plate for the interactive portfolio. Match its layout, furniture placement, proportions, camera, lighting, materials, and Christmas atmosphere as closely as the real-time scene allows.

The plate is a reconstruction target. It is not a flat background, and it is not a Meshy `image_url`. Each furniture piece still needs its own isolated reference before a paid task is created. The interface pills and buttons painted into the plate are scene UI, not texture.

## Camera

Fixed elevated view, the same framing as the plate: bookshelf at the left, tree and window in the back, fireplace at the right, armchair beside it, round rug in the center, coffee table in the right foreground.

## What is modeled

- Meshy GLB furniture from the pipeline, at the spec in `pipeline/assets.mjs`.
- The existing rigged Haphy GLB at `character/haphy-rigged.glb`. Do not regenerate the character.
- Runtime effects, not baked textures: fireplace flames and embers inside the hollow opening, falling snow outside the window, twinkling tree and garland lights, flickering candles, steam from the mug. The fireplace mesh keeps unlit logs and no orange fire glow.

## Interaction

- Idle: Haphy breathes, shifts naturally, turns her head, and wiggles her ears.
- The golden frame is its own mesh on the bookshelf’s middle shelf, and it is the About Me entry. Its picture opening stays a blank panel so Haphy’s portrait is a separate texture, not part of the Meshy bake. During scene integration: a subtle gold outline at rest, a stronger glow on hover, and a floating About Me label. On click, Haphy hops to the bookshelf, the camera eases in on the frame, and About Me content opens.
- Click the blue hardcover book: Haphy hops to a waypoint beside the coffee table, the camera eases in, and My Work content opens. The table itself is not a click target.
- The round coffee table sits in the right foreground, as in the approved plate, with the same proportions. It has contact shadows, a subtle fire-light reflection, and a collision boundary so Haphy cannot walk through it. The empty top has separate anchors for the My Work book, the bunny mug, the candle lantern, and small Christmas decorations.
- Fireplace flames, glowing embers, and a soft crackle are added in the scene while the fire plays. They are not part of the fireplace GLB.
- The cream armchair sits to the right of the fireplace, as in the approved plate. The knit blanket, red plaid cushion, and cream bunny plush stay on the mesh. The scene gives it contact shadows and warm fire light. It has a collision boundary so Haphy cannot walk through it, and it is not a click target.
- The Christmas tree stands between the bookshelf and the window. Velvet bows, gold and red ornaments, and the gold star stay on the mesh. Each fairy light twinkles on its own in the scene rather than as one baked glow.
- Sound toggle and an information button sit in the top-right corner.

## Still blocked

Paid image-to-3D stays off until the isolated files in `references/assets/` exist and the spend is approved. Do not stand in geometric placeholders for the final furniture.

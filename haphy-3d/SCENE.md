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

- Idle: Haphy breathes, shifts naturally, turns her head, and wiggles her ears. Her default pose is near the centre of the rug, with her paws on the pile and a contact shadow under her.
- The cream rug is the circular walkable floor in the centre of the room. A click on that surface moves Haphy there, and the same surface connects to the About Me and My Work waypoints. Fibre detail comes from normal and roughness maps, not from modelled strands. Warm fire light and soft ambient shadow fall across it. If the mesh is too heavy or grows unrealistic fibres, the scene uses a simple circular surface with the rug’s PBR textile instead.
- The golden frame is its own mesh on the bookshelf’s middle shelf, and it is the About Me entry. Its picture opening stays a blank panel so Haphy’s portrait is a separate texture, not part of the Meshy bake. During scene integration: a subtle gold outline at rest, a stronger glow on hover, and a floating About Me label. On click, Haphy hops to the bookshelf, the camera eases in on the frame, and About Me content opens.
- The blue book lies flat on the coffee table, matching the approved plate, and it is its own mesh. Glow, the label, the camera, and Haphy’s hop are scene animation, not part of the GLB. At rest: a subtle warm gold outline, a gentle pulse, and a floating cream “My Work” label with a folder icon. On hover: a stronger outline, a little bloom, a pointer cursor, and a small motion on the label. On click, raycasting selects the book, further clicks are ignored until the transition ends, Haphy turns toward the table and hops to the waypoint beside it without passing through furniture, the camera eases onto the book, and the existing My Work portfolio opens. A Back to Room control restores the camera, returns Haphy to idle, and resumes the room. Keyboard, touch, and reduced motion are supported, and My Work can open without waiting for the hop. Project cards, case studies, links, and routes stay as they are.
- The round coffee table sits in the right foreground, as in the approved plate, with the same proportions. It has contact shadows, a subtle fire-light reflection, and a collision boundary so Haphy cannot walk through it. The empty top has separate anchors for the My Work book, the bunny mug, the candle lantern, and small Christmas decorations.
- Fireplace flames, glowing embers, and a soft crackle are added in the scene while the fire plays. They are not part of the fireplace GLB.
- The cream armchair sits to the right of the fireplace, as in the approved plate. The knit blanket, red plaid cushion, and cream bunny plush stay on the mesh. The scene gives it contact shadows and warm fire light. It has a collision boundary so Haphy cannot walk through it, and it is not a click target.
- The Christmas tree stands between the bookshelf and the window. Velvet bows, gold and red ornaments, and the gold star stay on the mesh. Each fairy light twinkles on its own in the scene rather than as one baked glow.
- The window sits on the back wall between the tree and the fireplace. The mesh is the frame, sill, rod, and tied-back curtains, and it is not a click target. The four openings stay clear. Glass is a separate transparent layer with a light reflection. Behind it is a winter night. Snow is a particle field outside only, with varied size, speed, depth, and drift, fewer flakes on small screens, and none when reduced motion is on. Cool moonlight comes through the glass and stays balanced with the warm fire and candles. The curtains can shift slightly with a light vertex animation. If the generated mesh fills an opening, that face is removed or the frame is rebuilt in the scene.
- The gift group sits under and around the Christmas tree, at the scale and colours of the approved plate. Boxes are separated for placement when the mesh allows it, then reused and rotated so extra gifts do not need another generation. They cast contact shadows, pick up a little fire light, and have collision only where a box would block a step. They stay off Haphy’s paths to the bookshelf and the coffee table, and none of them is a click target.
- Sound toggle and an information button sit in the top-right corner.

## Still blocked

Paid image-to-3D stays off until the isolated files in `references/assets/` exist and the spend is approved. Do not stand in geometric placeholders for the final furniture.

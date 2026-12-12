# Haphy Christmas Living Room

Approved direction: real-time 3D, elevated fixed three-quarter camera, warm detailed Christmas cottage, grey-and-white Holland lop. No static image or video substitution.

## Asset contract
- /haphy-3d/room.glb: textured room with named nodes AboutFrame, WorkBook, Fireplace, Window, TreeLights, AboutStand, WorkStand, RabbitSpawn. Stand nodes are floor-level targets with clear walkable routes.
- /haphy-3d/haphy.glb: rigged rabbit, clips Idle, Walk (in-place), optional Groom and Rest.
- /haphy-3d/fireplace.mp3: seamless licensed ambience.
These production assets are not yet available. Do not replace with primitive geometry.

## Interaction
Idle environment: fire and embers, flickering warm light, snowfall outside window, tree lights. User selects frame or book; rabbit turns and hops to target, camera approaches, then existing About or Work content opens. Back returns to room. Direct keyboard-accessible navigation and reduced motion are required. Audio starts only on explicit user gesture.

## Delivery
Keep main untouched. Preserve existing content and shared layouts. Build isolated scene first, verify assets and performance, then integrate homepage on this branch. Do not merge or deploy production without approval.

# Haphy 3D asset lab

This folder is a local Meshy pipeline for the Christmas living-room portfolio. The pipeline is not imported by the Next.js site. Approved GLBs are published as static copies in `public/haphy-3d/files/` for the isolated preview. The original pipeline files remain in this folder.

The rigged Haphy model is reused. It is not sent to Meshy. A local copy lives at `character/haphy-rigged.glb` and is tracked in this branch despite the ignore rule. Source file: `Meshy_AI_Flopsy_Gray_Bunny_20261212_animate.glb`.

The approved room is `references/christmas-living-room-concept.png`. That file is the visual acceptance plate for the interactive scene, described in `SCENE.md`. It replaces the earlier illustrated postcard. It is not a webpage background, and it is not a Meshy input. Each furniture task still needs its own isolated reference image under `references/assets/`. Sending the whole room photo would model the room, not one piece of furniture.

Paid generation stays off until those isolated images exist and the spend is approved.

## Commands

```bash
node haphy-3d/pipeline/cli.mjs check
node haphy-3d/pipeline/cli.mjs prepare vintage-wooden-bookshelf
```

`check` only calls `GET /openapi/v2/balance` and lists existing image-to-3d tasks. Both are free.

`prepare` writes `requests/<id>.preview.json` and prints the credit cost. It does not create a task.

`generate` is the paid path. It stays off unless you pass `--approve` and set `MESHY_ALLOW_PAID=1`. A matching image and settings fingerprint in `cache/tasks.json` is never submitted twice.

The API key is read from `.env.local`. That file is gitignored. The scripts do not print it.

## Spec

Image to 3D, Meshy 7.5, PBR (`enable_pbr` with texture model `meshy-7`), 2K textures, GLB, triangle remesh at 25,000 faces. Ultra geometry is left off so the 2K setting is the texture, not a +5 credit geometry pass.

Official pricing: https://docs.meshy.ai/en/api/pricing
Image to 3D: https://docs.meshy.ai/en/api/v2/image-to-3d

One furniture asset at this spec is 30 credits. Ten assets are 300 credits.

## Preview asset delivery

The nine approved GLBs are served directly by Next.js/Vercel static hosting at `/haphy-3d/files/<name>.glb`. The static `manifest.json` lists the ready files. No serverless function reads or bundles the GLBs. If a model is intentionally updated, sync its public copy and manifest in the same commit; no Meshy task is required for copying existing assets.

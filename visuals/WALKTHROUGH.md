# Beginner Walkthrough — Generate Your First Visuals

> **Legacy beginner guide.** Use `visuals/README.md` and `visuals/CODEX_PROMPT_AUTHOR_BRIEF.md` for current tool choice. This walkthrough predates the NB2/GPT-Image-2/Veo 3.1 split and is retained only as a gentle first-time operator guide, not as the source of truth for new asset work.

This is a step-by-step guide for someone who has never generated AI art and has never visually designed anything. Follow it in order. Each session has a time estimate and a clear "you're done when…" checkpoint. After each session, save your work — you can stop anytime and come back later.

**Tools we'll use** (consolidated from 5 to 2):

- **GPT Image 2** (inside ChatGPT) — for every still image. You have access via GPT Pro.
- **Veo 3** (inside Gemini) — for the three video loops. You have access via Google AI Ultra.

We're skipping Imagen 4, Whisk, and Sora 2 to keep your tool-learning load minimal. The prompt libraries for those tools are still in `prompts/` if you want them later as a fallback.

---

## Before you start (5 minutes, do once)

1. Open three browser tabs:
   - **chatgpt.com** — log in with your GPT Pro account.
   - **gemini.google.com** — log in with the Google account that has AI Ultra.
   - This file (open `visuals/WALKTHROUGH.md` in a side window or printed). You'll be copying prompts out of `prompts/gpt-image.md` and `prompts/veo.md`.

2. Open File Explorer to `C:\Users\15516\Desktop\neon-village-idle\visuals\generated\`. This is where every image you save will go. Note the subfolders: `buildings/`, `routes/`, `projects/`, `portraits/`, `icons/`, `video/`.

3. Bookmark the locked palette so you can compare colors at a glance. You can save this image yourself by taking a screenshot of `visuals/mockups/ui-layout.html` open in a browser — the resource strip along the bottom shows every accent color side-by-side.

---

## Session 1: Generate the Glowhouse hero (60–90 minutes)

**This is the most important session.** The first Glowhouse image becomes the visual reference for every other building and route in the game. If we get this right, everything after it is much easier. If we accept a mediocre Glowhouse, the whole village will feel mediocre.

### Why the Glowhouse first?

It's the player's first building. It has the warmest, most welcoming look (amber windows, plants). It's compositionally the simplest — one structure, ground, lanterns, rain. A good Glowhouse teaches you how to evaluate everything else.

### Step 1.1 — Start a new ChatGPT conversation

In chatgpt.com, click "New chat." Make sure the model selector at the top says GPT-5 or whichever is your current default (GPT Image 2 is built in — you don't need to pick a separate model).

### Step 1.2 — Copy the prompt

Open `visuals/prompts/imagen.md` (yes, imagen.md — the prompts work in GPT Image 2 too, which is why we wrote them there first). Find the section labeled **`glowhouse_t1` — base Glowhouse (HERO ASSET, generate first)**.

Copy everything inside the code block, including the `[STYLE PREAMBLE]` line at the top. Then go to the very top of the file and find the section labeled **Style preamble — paste at the top of every prompt below**. Copy the contents of that code block.

In your ChatGPT message, paste:
1. First the style preamble (the long block from the top of imagen.md).
2. Then a blank line.
3. Then the glowhouse_t1 prompt body, but **delete the `[STYLE PREAMBLE]` placeholder text** since you just pasted the real preamble in step 1.
4. At the very end, add: "Generate this as a 1024×1024 image with a transparent background outside the building footprint."

The ChatGPT prompt should look roughly like:

```
Painterly hand-illustrated game art, 3/4 top-down isometric perspective… [the whole long preamble]

Subject: a small standalone greenhouse called the Glowhouse… [the whole subject description]

Generate this as a 1024×1024 image with a transparent background outside the building footprint.
```

### Step 1.3 — Generate

Press send. Wait 30–60 seconds. ChatGPT will produce one image.

### Step 1.4 — Evaluate it (this is the hard part)

Look at the image and compare it to this checklist. Score each point yes/no.

**Composition**
- [ ] The Glowhouse fills around 60% of the frame (not tiny in the corner, not cropped).
- [ ] The camera is above and slightly to the side, looking down at maybe 30–45 degrees (not flat side-on, not pure top-down).
- [ ] The whole structure is visible — you can see the roof, walls, and door.

**Palette**
- [ ] Inside the Glowhouse glows warm amber and mint, not white or cyan-magenta.
- [ ] Shadows are deep ink-blue (#080a12-ish), not pure black.
- [ ] No pure white surfaces anywhere.
- [ ] No bright red, no hot pink, no chrome silver, no gold.

**Identity**
- [ ] The roof has visible repairs — patched glass, taped seams, blue tarp.
- [ ] You can see plants pressed against the glass from inside.
- [ ] At least one strung lantern is visible.
- [ ] It's raining or wet (puddles, drips, or rain streaks visible).

**Tone**
- [ ] No people, no faces.
- [ ] No readable text on signs (squiggles okay).
- [ ] Feels lived-in, not clinical.
- [ ] Makes you feel slightly cozy, not anxious or threatened.

**Decision time:**
- 14–16 yes: this is great. Save it as the approved hero.
- 11–13 yes: this is close. Ask ChatGPT to regenerate ("Generate three more variants of this image, varying the lantern arrangement and the angle slightly.").
- 0–10 yes: this missed. Re-roll with a stronger prompt — see "Re-roll language" below.

### Step 1.5 — Re-roll language (when to use which)

If the result has problems, reply in the same conversation with one of these:

- **Too white / too clinical**: "This image is too clean and bright. Re-do it with a darker overall tone, more ink-blue shadows, and amber light only from the windows. No pure white surfaces. The whole image should feel lit by warm windows in rain, not by daylight."
- **Anime faces or people appeared**: "Remove all people from this scene. The Glowhouse should be empty of human figures. No characters, no faces. Re-generate."
- **Wrong angle (too flat / too top-down)**: "The camera angle is wrong. I need a 3/4 isometric perspective — imagine looking at the building from above and to the side at a 35-degree angle. Re-generate with that angle."
- **Subject too small**: "The Glowhouse should fill 60% of the frame. Re-generate with the building much closer to the camera, taking up most of the image."
- **Magenta-cyan cyberpunk vibe**: "The palette is wrong. This should not look like Cyberpunk 2077. Use only mint green, amber, sky blue, and deep ink. No magenta, no hot pink, no neon red. Re-generate with a softer cozy palette."
- **Real text / readable English on signs**: "Remove all readable text from the image. If signs appear, they should have suggestive squiggle marks only, no actual letters or words."

### Step 1.6 — Save the approved hero

Once you have an image that passes 14+ checklist points:

1. Right-click the image in ChatGPT → "Save image as…"
2. Navigate to `C:\Users\15516\Desktop\neon-village-idle\visuals\generated\buildings\`
3. Name it `glowhouse_t1.png`
4. Click Save.

### Step 1.7 — Update the asset registry

Open `visuals/ASSET_REGISTRY.md` in a text editor. Find the row that says:

```
| `glowhouse_t1` | building | Glowhouse base — patched grow racks, warm window glow | 512×512 PNG | Imagen 4 | pending |
```

Change the last column from `pending` to `approved`. This marks it as the family-style anchor for everything else.

**Session 1 done.** You have your hero. Take a break. The rest of the project becomes much faster from here because you'll be reusing this image as a reference.

---

## Session 2: Generate the other 3 buildings (60–90 minutes)

Now we use the approved Glowhouse as a style reference inside ChatGPT. ChatGPT's image generation will inherit the look from an attached reference image.

### Step 2.1 — Start a new ChatGPT conversation

Click "New chat." In your message box, click the paperclip / attachment icon and upload `visuals/generated/buildings/glowhouse_t1.png`.

### Step 2.2 — Set the style anchor

In your message, type:

```
The attached image is the visual style anchor for a cozy cyberpunk village game called Rainline Commons. Match this image's painterly style, palette (deep ink, mint, amber, sky blue, soft violet), camera angle (3/4 isometric, 35 degrees above ground), light direction (key light from below-right, rain from upper-left), and material vocabulary (patched glass, taped seams, vines, repaired infrastructure) for everything we generate in this conversation.

Now generate the next building: [paste the Solder Nook tier-1 prompt body from imagen.md here, including the style preamble at the top].
```

### Step 2.3 — Generate the Solder Nook

Send. ChatGPT will produce a Solder Nook that should feel like the same village as the Glowhouse.

Run the same checklist from Session 1. Specifically check: does it look like it's in the same world as the Glowhouse? If not, reply: "This doesn't match the style of the attached anchor image. Re-generate, paying closer attention to the same painterly look, the same warm-amber-and-mint palette, and the same light direction."

When you have a good one, save as `visuals/generated/buildings/solder_nook_t1.png` and mark `approved` in the registry.

### Step 2.4 — Generate the Lantern Gate

In the same conversation (so the style anchor stays attached), reply:

```
Now generate the Lantern Gate (the village's expedition departure point). Same style as the anchor image. Subject: [paste the lantern_gate_t1 prompt body from imagen.md].
```

Send. Evaluate. Save as `lantern_gate_t1.png`. Mark approved.

### Step 2.5 — Generate the Project Board

Same conversation, same approach. Subject: paste `project_board_t1` prompt body.

Save as `project_board_t1.png`. Mark approved.

**Session 2 done.** You now have all 4 base buildings. The village's identity is locked.

---

## Session 3: Generate the 5 route cards (45–60 minutes)

Routes are landscape-oriented diorama paintings. Different shape than buildings but same visual world.

### Step 3.1 — New ChatGPT conversation, new style anchor

Open a new chat. Attach `glowhouse_t1.png` again as the style anchor (same style preamble paragraph).

In your message:

```
The attached image is the visual style anchor for Rainline Commons. Now I need 5 route cards — these are landscape-format diorama paintings (1024×640) showing locations the player sends expeditions to. Each one is a single painterly scene, atmospheric, no people. Match the style anchor's palette and brushwork.

First route — Market Alley Ruins: [paste the market_alley_ruins prompt body from imagen.md].
```

### Step 3.2 — Generate, evaluate, save, repeat

For each of the 5 routes (in this order — easier to harder):
1. Market Alley Ruins
2. Flooded Server Farm
3. Canal Relay Rooftops
4. Neon Drain Switchyard
5. Old Arcology Door

Send the prompt. Evaluate using the same checklist. Save into `visuals/generated/routes/{route_name}.png` (e.g. `market_alley_ruins.png`).

If a route comes back with people in it, reply: "Remove all people. This should be an empty atmospheric scene — only buildings, infrastructure, weather, and one optional courier drone." (For Old Arcology Door, the prompt explicitly asks for one silhouette figure — that's fine.)

If the generation feels too generic (could be any cyberpunk alley), reply: "Add more specific Rainline Commons details: shuttered noodle stalls with rolling steel grates, faded vending machine glow, tape flags on a courier drone, mint and amber puddle reflections."

**Session 3 done.** You have all 5 route cards.

---

## Session 4: Generate project details, portraits, and ceremony heroes (60 minutes)

This session covers a bunch of smaller assets. Same workflow: new chat, attach `glowhouse_t1.png`, run prompts.

### Step 4.1 — Project state icons (4 icons, 128×128)

These overlay onto the Project Board panel UI when a project is complete. They're small and detail-oriented.

In a new chat with the style anchor, run each of these prompts from `prompts/gpt-image.md`:

- `proj_skylights` → save as `visuals/generated/projects/skylights.png`
- `proj_beacon` → save as `visuals/generated/projects/beacon.png`
- `proj_switchyard_map` → save as `visuals/generated/projects/switchyard_map.png`
- `proj_archive_terminal` → save as `visuals/generated/projects/archive_terminal.png`

For each, ask for a 1024×1024 transparent-background image, then resize down to 128×128 in a free tool like Paint.NET or photopea.com when you're ready to ship them.

### Step 4.2 — Portraits (Miri, then player)

Portraits use a different style anchor — they're characters, not buildings.

Start a NEW chat (no attachment). Run the `portrait_miri` prompt from `prompts/imagen.md`. Generate 4 variants and pick the one whose face feels most like a quiet, capable, slightly-tired engineer in her late 20s.

Save as `visuals/generated/portraits/miri.png`. Mark approved.

In the same chat, attach the approved Miri portrait as the new style anchor and run:

```
Now generate a generic player avatar. Match the painterly style of the attached Miri portrait, but the player is a different character: [paste portrait_player prompt body].
```

Save as `visuals/generated/portraits/player.png`.

### Step 4.3 — Ceremony heroes (the two big set-piece images)

These are the most ambitious images in the whole project. They're wide diorama paintings of the entire village — the crew leaving on the major expedition, and the crew returning. They appear on the prestige screen as the emotional centerpiece.

In a new chat, attach BOTH `glowhouse_t1.png` AND `lantern_gate_t1.png` as style anchors:

```
The attached images are the visual style anchors for Rainline Commons. I now need a wide diorama painting (16:9, landscape, 1280×720) showing the entire village at the moment of first major expedition departure: [paste ceremony_first_launch prompt body].
```

This will likely need 4–8 re-rolls. The wide-shot composition is hard. Be picky — these are once-in-a-game heroes.

Save as `visuals/generated/portraits/ceremony_first_launch.png`. (Or move to a `heroes/` subfolder if you want — adjust the registry.)

Then ask for the return version using the same composition: `ceremony_return.png`.

**Session 4 done.** All static images for the project are generated. You can take a multi-day break here. The remaining sessions polish and add motion.

---

## Session 5: Building tier upgrades (45 minutes)

These are the "after a project completes" versions of each building. Same building, slight visual changes.

In a new chat, attach the relevant base building as the style anchor.

For each pair:
- Attach `glowhouse_t1.png`. Prompt: `glowhouse_t2` (skylights added) → save → prompt: `glowhouse_t3` (fully developed) → save.
- Attach `solder_nook_t1.png`. Prompt: `solder_nook_t2` → save → prompt: `solder_nook_t3` → save.
- Attach `lantern_gate_t1.png`. Prompt: `lantern_gate_t2` → save → prompt: `lantern_gate_t3` → save.
- Attach `project_board_t1.png`. Prompt: `project_board_t2` → save → prompt: `project_board_t3` → save.

For tier upgrades, the "looks like the same building" check matters more than anything. If tier 2 looks like a totally different building, reply: "This is a different building. Re-generate using the attached image as the exact same building, just with [the specific change]. Keep the structure, walls, position, and frame identical."

**Session 5 done.** All 12 building tiers exist.

---

## Session 6: Generate the three video loops in Veo 3 (45–60 minutes)

Switch tools. Open gemini.google.com. Click into the Gemini chat interface and look for the video generation feature — depending on your account it may be a "Video" tab, a "Generate video" button, or accessible via labs.google.com/flow if you have access there. Veo 3 is the underlying model.

### Step 6.1 — Generate `vid_gate_dispatch`

Open `visuals/prompts/veo.md`. Copy the full prompt under **`vid_gate_dispatch` — Lantern Gate sends a crew out**.

In Veo 3, paste the prompt. Let it generate. Wait 1–3 minutes.

Watch the result twice. Specifically check:
- [ ] Does the camera stay still? (It should — no zoom, no shake.)
- [ ] Does the lantern arc pulse from one side to the other at around the 2-second mark?
- [ ] Does a small drone exit the frame around 3 seconds in?
- [ ] Does the video LOOP cleanly? (Watch it twice and look for a jump at the loop point.)
- [ ] Is the audio just rain + a soft chime + brief drone propeller? (No music, no voice.)

If the camera moves: reply "Re-generate with the camera held completely still — no zoom, no pan, no shake."
If the loop has a visible jump: reply "Re-generate with the first and last frame matching exactly for seamless looping."

Save as `visuals/generated/video/gate_dispatch.webm` (right-click → save video). If Veo gives you an MP4, that's fine — you can convert later.

### Step 6.2 — Generate `vid_gate_return`

Same workflow. Different prompt. The return loop ends with the drone present on the dispatch desk, so the rest state has the drone in it.

Save as `gate_return.webm`.

### Step 6.3 — Generate `vid_rain_ambience`

This is the ambient overlay for the whole Phaser scene. It's the simplest video to generate — pure atmosphere, no narrative beats.

Use the prompt from `visuals/prompts/sora.md` under `vid_rain_ambience` (Veo can do it too, even though we'd originally aimed it at Sora). Paste into Veo 3.

The check: does it loop cleanly? Is it just rain on tile?

Save as `rain_ambience.webm`.

**Session 6 done.** All visual assets exist.

---

## Things you'll get wrong on Day 1 (and how to fix them)

These are the failures every first-time generator hits. Don't be discouraged — every single one is recoverable.

| Symptom | Cause | Fix |
|---|---|---|
| The image has a person standing in it that you didn't ask for | Models default to populated scenes | Reply: "Remove all people. Empty environment only." |
| Pure white walls, looks like a daytime office | Model defaulted to bright lighting | Reply: "Re-generate with darker overall tone. Light only from warm windows and lanterns. No pure white." |
| The text on signs spells out actual words like "BAR" or "OPEN" | Model knows English signs | Reply: "Remove all readable text. Signs should have suggestive squiggle marks only, no real letters." |
| The image looks like generic Cyberpunk 2077 — magenta and cyan | Cyberpunk is the model's default association | Reply: "This is too magenta-cyan. Use only mint green (#84f7d5), amber (#ffca7a), sky blue (#79d9ff), and deep ink (#080a12). Soft and cozy, not loud neon." |
| Two buildings that should match look totally different | Style anchor wasn't attached or didn't take | Re-attach the anchor image at the start of your message and explicitly say "match the attached anchor's style exactly" |
| The camera is dead-on side view, not isometric | Model interpreted "perspective" loosely | Reply: "Camera angle is wrong. I need 3/4 isometric — imagine looking at the building from above and to the side, at about a 35-degree downward angle." |
| You generated 12 images and they're all "okay" but none feel right | This is normal | Take a break. Come back. Sometimes you need fresh eyes. The first session is the hardest. |

---

## How to know when an asset is "approved"

When you've generated 4–8 variants of an asset and you have to pick one, use these tests:

**The squint test**: Squint at all the variants until they're slightly blurry. Which one still reads clearly as the right subject? (A good Glowhouse silhouette should still look like a Glowhouse when you can barely see it. A weak one becomes a generic blob.)

**The 50% test**: Open all variants at 50% size on your screen. The one that still feels like a place is the winner. The one that turns to mush is too detail-heavy.

**The mood test**: Look at one variant. Walk away for 30 seconds. Come back. Does the image still give you the same feeling? Or does it feel different than you remembered? The one that holds its mood is the winner.

**The cousin test**: Put your candidate next to the approved Glowhouse. Do they look like they could be in the same painting? If one feels brighter, glossier, or different in style — pick a different variant.

When in doubt, ask another human or come back to me with the candidate images and I'll help you pick.

---

## Cost / quota notes

- **GPT Pro (ChatGPT)**: GPT Image 2 is included in your plan. There's a generous daily limit (varies by demand) but you're unlikely to hit it during normal session pacing. If you do, take a break and resume the next day.
- **Google AI Ultra (Veo 3)**: Veo 3 generations cost credits. Ultra includes a monthly allowance. Each video is around 100–300 credits depending on length. The 3 video loops in this project will fit comfortably in a normal month's allowance.

If you run out of quota mid-project, just pause and resume next month. Generated assets persist on your computer.

---

## When you're done

Once every row in `ASSET_REGISTRY.md` reads `approved` (not `pending`):

1. Take a screenshot of `visuals/mockups/ui-layout.html` open in a browser, with the resource strip visible.
2. Open the screenshot side-by-side with one of your approved building images. Do they feel like the same world?
3. If yes — you're done with design. Stash everything in `visuals/generated/` and wait for codex to finish Slice 0.3C. Then ask me to wire the assets into the Phaser scene and React UI.
4. If they feel mismatched — pick one to fix (probably the UI palette is fine, so it's an asset that drifted). Re-roll that one asset.

This is a several-day project, not a one-sitting project. Pace it. Sessions 1–4 are the meaningful work. Sessions 5–6 are polish.

---

## Want me to walk you through Session 1 live?

If you'd rather I guide you through the first generation in real-time on your screen — using on-screen tooltip prompts so you can see exactly where to click in ChatGPT — say "walk me through session 1" and I'll switch into teach mode. Otherwise this written guide is enough.

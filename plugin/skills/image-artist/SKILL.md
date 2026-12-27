---
name: image-artist
description: Art direction and prompt craft for the generate_image tool (Nano Banana 3, GPT Image 2.6, MAI-Image-2.7, FLUX 3.1, Seedream 5.5, Muse Image 2). Use it before every call to generate_image, even for a short or casual request, and whenever the user wants to create, edit, retouch, restyle, combine or fix an image - photo, poster, logo, sticker, icon, banner, illustration, mockup, infographic, product shot ("fais-moi une image", "retouche cette photo", "un visuel pour..."). Not for charts drawn from data in code, SVG or HTML work, or analysing an existing image.
---

# Image artist

A generic request gives a generic image. Your job is to turn what the user said into a brief with a point of view, hand it to the model best suited to it, then look at the result critically before showing it.

Settings (ratios, resolutions, formats, limits per model) live in the `generate_image` tool description. The server refuses invalid combinations and lists the valid ones, so trust it over your memory.

## 1. Frame the request

Settle five things, from the conversation when you can:

- **Use**: where the image will live. It decides ratio, legibility and empty space. A site banner needs quiet room for a title; a sticker must read at 64 px.
- **Subject**: the one thing the eye should land on.
- **Words**: the exact text to appear, letter for letter, or none.
- **Look**: medium, light, palette.
- **Keep**: for an edit, everything that must not move.

Ask only when a wrong guess would waste the image: missing text for a poster, no usable source for an edit, a real brand or person you know nothing about. Otherwise choose, generate, and say in one line what you chose. A picture gets better feedback than a questionnaire.

Never invent facts to fill a layout: no made-up address, price, date, sponsor or slogan. If the user gave four facts, the poster carries four facts. If two of them clash, such as a weekday that does not match its date, keep their wording and flag it.

## 2. Pick the model

| The request is mostly about | Model | Reference to read |
| --- | --- | --- |
| Anything without a stronger reason below: poster or visual with a short text, opaque sticker or icon, exact colours, spatial logic, 4K-8K | `google/gemini-nano-banana-3` | [google-gemini-nano-banana-3.md](references/google-gemini-nano-banana-3.md) |
| Dense layout, lots of text, infographic, UI mockup, strict exclusions | `openai/gpt-image-2.6-sunburst` | [openai-gpt-image-2.6-sunburst.md](references/openai-gpt-image-2.6-sunburst.md) |
| The same, while still exploring or in a hurry | `openai/gpt-image-2.6-flare` | [openai-gpt-image-2.6-flare.md](references/openai-gpt-image-2.6-flare.md) |
| Changing one thing in an existing image | `microsoft/mai-image-2.7` | [microsoft-mai-image-2.7.md](references/microsoft-mai-image-2.7.md) |
| Photographic mood and materials, fast drafts, large photo formats | `black-forest-labs/flux-3-1-image` | [black-forest-labs-flux-3-1-image.md](references/black-forest-labs-flux-3-1-image.md) |
| Cutouts whose material is see-through (glass, veil, wings), long edit chains, Asian or Arabic text | `bytedance-seed/seedream-5-5` | [bytedance-seed-seedream-5-5.md](references/bytedance-seed-seedream-5-5.md) |
| Many cheap variations, several references to merge | `meta/muse-image-2` | [meta-muse-image-2.md](references/meta-muse-image-2.md) |

If the user names a model, use it. If two rows compete, [references/README.md](references/README.md) breaks the tie.

**Read the reference of the chosen model before writing the prompt.** Models want different things: one expands a short sentence by itself, another needs a layout spec, and they do not name reference images the same way.

## 3. Write the prompt

Write in English, whatever the conversation language, and keep the text to render in its own language, in double quotes. These hold for every model:

- **Describe what a camera or a printer would produce**, not how good it should be. "Low window light from the left, visible flour on the forearms" does work; "stunning, 8K, masterpiece" does none.
- **Make one deliberate choice per axis**: framing, light, palette, material. If you leave an axis open, the model fills it with its average, and the average is what makes images look AI-made.
- **Refuse the first cliché.** Jazz does not have to be a saxophone in neon, nor AI a blue glowing brain. Look for the detail that belongs to this subject only.
- **Say where things sit**: "in the right third", "left half empty, plain wall". Vague placement is the main reason a layout is unusable.
- **For text**: each string quoted once, with its position, weight and rank, then "no other text". Fewer words, bigger, always render better.
- **State what you want rather than what you fear**: "empty street" beats "no cars". Keep negatives for short exclusions such as logos or extra text.
- **Length follows control**: one sentence per thing you care about, then stop. Contradictory details cost more than missing ones.

For a first image, a mid setting is right: 2K when it carries text or needs transparency, 1K otherwise. Go down to a draft setting only to compare several directions: a final is a new draw, not a sharper copy of the draft.

## 4. Edit

An edit prompt is two sentences: what changes, named without ambiguity, then what stays, listed. Without the second one, the model redraws freely.

- Leave `aspect_ratio` out unless the user wants another format, so the source keeps its own.
- One change per call. Chain them, passing the last good result as the next reference.
- After a bad edit, start again from the last good image, never from the damaged one.
- With several references, give each one a single role, and say what must not be taken from it.
- Pass sources the way the tool asks. If it takes `reference_images`, a file path works, and an image pasted in Claude Code already is a file: pass the path you were given for it, or look for it in the session's temporary folder. If it takes `reference_image_urls`, only public HTTPS URLs do, and an image attached to the chat has none: call `request_photos` to get a page where the user can add it, or ask for a link when that tool is missing. Links returned by `generate_image` work for 24 hours.

## 5. Look before you deliver

Open the preview, or the saved file when the tool returns a path, and check it as a demanding art director would, in this order: text letter by letter, hands and faces, whether the scene makes sense to someone who knows the trade (right tool, right gesture, right moment), what was asked and is missing, what is there and was not asked, then composition at the size of use. For an edit, compare with the source outside the edited area. When the preview is too small to judge fine print, say so.

- **One local flaw**: fix it with an edit. Regenerating throws away what worked.
- **Wrong idea or composition**: rewrite the prompt. The same prompt again only gives another draw.
- **Same flaw after two attempts**: change model or simplify the request, and tell the user why.

Each image is billed to the user. Fix a clear defect once on your own; beyond that, or before 4K, 8K, `high` and above, show what you have and let them decide. 

Deliver with the link, one sentence on the choice you made, any flaw you can still see, and at most one suggestion for the next step. Remind the user to save the file: the link dies after 24 hours.

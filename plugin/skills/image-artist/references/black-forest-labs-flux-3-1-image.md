# FLUX 3.1 Image

`black-forest-labs/flux-3-1-image`. The fastest, and a photographer at heart: optics, materials, atmosphere, large formats.

## Structure

One or two sentences are enough. FLUX expands a short description by itself, so add detail only where you want control: position, appearance, light or text. Start with the kind of shot.

**shot type and viewpoint + subject + setting + light + medium**

> Ultra-wide cinematic shot of a fog-drenched coastal highway at dawn, cliffs on one side, turquoise sea on the other, a single vintage car with headlights on, soft golden rim light.

## What it responds to

- **Optics**: 24mm shows the place, 35mm reads as documentary, 85mm flatters a face, 135mm compresses the background; f/1.4 to f/2.8 blurs it, f/8 and above keeps everything sharp.
- **Real cameras and film stocks**: "Hasselblad X2D, 80mm", "Kodak Portra 400", "2000s digicam".
- **Light by source, direction and hardness**: overcast for even products, chiaroscuro for drama, practical light for lamps in frame.
- **Physical materials**: wet concrete, mohair, brushed steel, fogged glass.
- **HEX colours**, for one element at a time.
- **Composition terms**: negative space, leading lines, bird's-eye view, strong foreground.

## Drafts and finals

`quality: low` at 1K to check framing and light in a few seconds, then `high` for typography, fine texture, several references or large sizes. The final is a new draw: keep the prompt identical, and pass the draft as a reference if the composition must hold.

## Text

Good on a title and a few lines, in `high`. Quote the words and describe weight, case, colour and alignment. For non-Latin scripts or dense layouts, use another model.

## Edit

Write an instruction with a target, a position and a value:

> Change the colour of only the bird in the middle to #E01075. Keep the rest of the image exactly unchanged.

- References are "image 1", "image 2", same wording every time. Put the base photo first: it sets the ratio when none is given.
- Give roles and relations: "Put the bottle from image 3 on the counter in image 1, label facing the camera, lit by the window on the left."
- Say how a borrowed object fits: "adjust the lighting on the van to match image 1".
- Removing objects and very local retouching are not its strength: prefer MAI.

## Limits to know

No transparent background. The masks and bounding boxes found in FLUX documentation are not exposed by our tool: describe positions in words.

## Weak and strong

Weak: "Luxury perfume bottle, epic lighting, ultra detailed, award winning."

Strong: "Macro studio photograph of a square perfume bottle half buried in wet black sand, low hard light from camera right, water beading on the bevelled glass, 100mm macro, f/8. Bottle in the lower right third, dark empty space above. Blank label, no text."

## When it goes wrong

- It added a story you did not ask for: your prompt was too open. Pin the setting and the empty areas.
- Several similar objects and the wrong one changed: add position and a distinctive trait.

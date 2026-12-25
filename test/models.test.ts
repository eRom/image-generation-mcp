import { describe, expect, it } from 'vitest';

import { buildRequests, type GenerateInput, MODEL_IDS, MODELS, pixelSize } from '../src/models';

const base: GenerateInput = { prompt: 'a red panda', model: 'google/gemini-nano-banana-3', n: 1 };

describe('buildRequests', () => {
  it('sends only what was asked for', () => {
    expect(buildRequests(base)).toEqual([{ model: base.model, prompt: base.prompt }]);
  });

  it('uses one call when the model can return n images, several otherwise', () => {
    expect(buildRequests({ ...base, model: 'meta/muse-image-2', n: 4 })).toMatchObject([{ n: 4 }]);
    const fanOut = buildRequests({ ...base, n: 3 });
    expect(fanOut).toHaveLength(3);
    expect(fanOut[0]).not.toHaveProperty('n');
  });

  it('turns reference URLs into input_references', () => {
    const [request] = buildRequests({ ...base, reference_image_urls: ['https://example.com/a.png'] });
    expect(request?.input_references).toEqual([{ type: 'image_url', image_url: { url: 'https://example.com/a.png' } }]);
  });

  it('gives GPT Image a pixel size, because it ignores resolution', () => {
    const [request] = buildRequests({ ...base, model: 'openai/gpt-image-2.6-flare', resolution: '2K', aspect_ratio: '16:9' });
    expect(request).toMatchObject({ size: '2048x1152' });
    expect(request).not.toHaveProperty('resolution');
    expect(request).not.toHaveProperty('aspect_ratio');
    expect(() => buildRequests({ ...base, model: 'openai/gpt-image-2.6-flare', resolution: '2K' })).toThrow(/aspect_ratio/);
  });

  it('names the supported values when one is not', () => {
    expect(() => buildRequests({ ...base, model: 'black-forest-labs/flux-3-1-image', quality: 'medium' })).toThrow('Supported: low, high.');
    expect(() => buildRequests({ ...base, model: 'microsoft/mai-image-2.7', resolution: '2K' })).toThrow(/no resolution setting/);
    expect(() => buildRequests({ ...base, model: 'microsoft/mai-image-2.7', reference_image_urls: Array(6).fill('https://example.com/a.png') })).toThrow(/at most 5/);
  });

  it('treats "auto" as the default where the model has no such value', () => {
    const [request] = buildRequests({ ...base, model: 'black-forest-labs/flux-3-1-image', quality: 'auto', background: 'auto' });
    expect(request).toEqual({ model: 'black-forest-labs/flux-3-1-image', prompt: base.prompt });
  });

  it('refuses transparent JPEG and leaves output_format out for PNG-only models', () => {
    expect(() => buildRequests({ ...base, model: 'bytedance-seed/seedream-5-5', background: 'transparent', output_format: 'jpeg' })).toThrow(/JPEG/);
    expect(buildRequests({ ...base, output_format: 'png' })[0]).not.toHaveProperty('output_format');
  });

  it('keeps the ratios promised in the tool description on every model', () => {
    for (const id of MODEL_IDS) {
      expect(MODELS[id].aspectRatios).toEqual(expect.arrayContaining(['1:1', '3:2', '2:3', '4:3', '3:4', '16:9', '9:16']));
    }
  });
});

describe('pixelSize', () => {
  const ratios = MODELS['openai/gpt-image-2.6-sunburst'].aspectRatios.filter(ratio => ratio !== 'auto');
  it.each(ratios.flatMap(ratio => [2048, 3840].map(edge => [ratio, edge] as const)))('%s at %i respects the OpenAI limits', (ratio, edge) => {
    const [w = 0, h = 0] = pixelSize(ratio, edge).split('x').map(Number);
    const [rw = 0, rh = 0] = ratio.split(':').map(Number);
    expect(w % 16).toBe(0);
    expect(h % 16).toBe(0);
    expect(Math.max(w, h)).toBeLessThanOrEqual(3840);
    expect(Math.max(w, h) / Math.min(w, h)).toBeLessThanOrEqual(3);
    expect(w * h).toBeGreaterThanOrEqual(655_360);
    expect(w * h).toBeLessThanOrEqual(8_294_400);
    expect(w / h / (rw / rh)).toBeCloseTo(1, 1);
  });
});

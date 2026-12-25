# OpenAI: GPT Image 2.6 Flare (`openai/gpt-image-2.6-flare`)

> Retour à l'index comparatif et au guide commun : [README.md](./README.md)

## Carte d'identité

| Champ | Valeur |
| --- | --- |
| **Slug OpenRouter** | `openai/gpt-image-2.6-flare` *(variante batch -50 % : `openai/gpt-image-2.6-flare:batch`)* |
| **Nom complet** | OpenAI: GPT Image 2.6 Flare |
| **Éditeur** | OpenAI |
| **Provider(s) OpenRouter** | OpenAI (`provider_slug`: `openai`, mono-provider) |
| **Date de sortie** | 4 novembre 2026 |
| **Endpoint Image API** | `POST https://openrouter.ai/api/v1/images` |
| **Discovery endpoints** | `GET https://openrouter.ai/api/v1/images/models/openai/gpt-image-2.6-flare-20261104/endpoints` |
| **EU in-region routing** | Non disponible actuellement |
| **Positionnement** | Version **optimisée pour la vitesse** de GPT Image 2.6 (~3,7× plus rapide que Sunburst, P50 ~9 s), avec **exactement la même interface API** (`complexity`, `markup`, GIF animé, 16 références, édition multi-tour `openai-images-v1`, transparence). |

---

## Constantes définies & schéma de paramètres

### Tableau des paramètres supportés (`POST /api/v1/images`)

| Paramètre | Type | Valeurs / Bornes acceptées | Défaut | Notes |
| --- | --- | --- | --- | --- |
| `model` | `string` (requis) | `"openai/gpt-image-2.6-flare"` | — | Slug exact OpenRouter |
| `prompt` | `string` (requis) | Texte libre (min. 1 car.) | — | Contexte jusqu'à 400K tokens |
| `aspect_ratio` | `enum` | `"1:1"`, `"3:2"`, `"2:3"`, `"4:3"`, `"3:4"`, `"16:9"`, `"9:16"`, `"21:9"`, `"auto"`, `"4:5"`, `"5:4"`, `"2:1"`, `"1:2"`, `"3:1"`, `"1:3"` | `"auto"` (ex. `1536×1024`) | Ratio seul borné à `1536 px` sur le côté long (`1:1` → `1024×1024`, `16:9` → `1536×864`) |
| `size` | `string` (`WxH`) | Multiples de **16 px** (max `3840 px`/côté, ratio `1:3`–`3:1`, `655 360`–`8 294 400` px) | — | **`resolution` est ignoré.** Ne pas combiner `size` avec un `aspect_ratio` différent (`HTTP 400`). |
| `quality` | `enum` | `"auto"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`, `"max"` | `"auto"` | Fixer explicitement pour contrôler latence et coût |
| `output_format` | `enum` | `"png"`, `"jpeg"`, `"webp"`, `"gif"` | `"png"` | Supporte le GIF animé |
| `output_compression` | `integer` (range) | `0` à `100` | `100` | Uniquement pour `"jpeg"` et `"webp"` |
| `background` | `enum` | `"auto"`, `"transparent"`, `"opaque"` | `"auto"` | `"transparent"` exige `"png"` ou `"webp"` |
| `n` | `integer` (range) | `1` à `10` | `1` | Très adapté au génération de variations en lot (`n: 4`) grâce à la faible latence |
| `input_references` | `array` (range) | `0` à `16` images | `0` | URL HTTPS multi-GET ou data URL base64 |
| `markup` | `object` (`InputImageReference`) | PNG transparent aux mêmes dimensions que `input_references[0]` | — | Édition guidée par annotations dessinées (incompatible avec `gif`) |
| `image_edit_details` | `array` (max `1`) | `[{ type: "image_edit.encrypted", format: "openai-images-v1", data: "...", id?: "..." }]` | — | État chiffré d'édition multi-tour |
| `frame_count` | `integer` | `2` à `16` | `9` | Uniquement si `output_format: "gif"` |
| `frame_duration_ms` | `integer` | `20` à `2000` (pas de 10 ms) | `200` | Uniquement si `output_format: "gif"` |
| `stream` | `boolean` | `true` / `false` | `false` | SSE supporté *(émet uniquement l'événement final `image_generation.completed` + keepalives `:` sur la famille `gpt-image-2*`)* |
| `response_format` | `enum` | `"b64_json"`, `"url"` | `"b64_json"` | Fallback automatique `b64_json` si `stream: true` ou ZDR |

### Options passthrough (`provider.options.openai`)

| Clé passthrough | Type | Valeurs | Défaut | Description |
| --- | --- | --- | --- | --- |
| `moderation` | `string` | `"auto"` \| `"low"` | `"auto"` | Strictness de modération OpenAI (`"none"` refusé) |
| `complexity` | `string` | `"low"` \| `"medium"` \| `"high"` | `"high"` | Effort de planification pré-rendu (sans surcoût dédié). `"low"` maximise la réactivité interactive. |

### Constantes et types TypeScript (prêts pour MCP)

```ts
import type {
  ImageEditDetail,
  InputImageReference,
  OpenRouterImageRequestBase,
  ResponseFormat,
} from "./openrouter-client";
import {
  GPT_IMAGE_2_6_ASPECT_RATIOS,
  GPT_IMAGE_2_6_BACKGROUNDS,
  GPT_IMAGE_2_6_COMPLEXITIES,
  GPT_IMAGE_2_6_MODERATIONS,
  GPT_IMAGE_2_6_OUTPUT_FORMATS,
  GPT_IMAGE_2_6_QUALITIES,
  type GptImage26AspectRatio,
  type GptImage26Background,
  type GptImage26OutputFormat,
  type GptImage26ProviderOptions,
  type GptImage26Quality,
} from "./openai-gpt-image-2.6-sunburst";

export const GPT_IMAGE_2_6_FLARE_ID = "openai/gpt-image-2.6-flare" as const;

export const GPT_IMAGE_2_6_FLARE_CONFIG = {
  id: GPT_IMAGE_2_6_FLARE_ID,
  batchId: "openai/gpt-image-2.6-flare:batch" as const,
  datedEndpointSlug: "openai/gpt-image-2.6-flare-20261104",
  providerSlugs: ["openai"] as const,
  aspectRatios: GPT_IMAGE_2_6_ASPECT_RATIOS,
  outputFormats: GPT_IMAGE_2_6_OUTPUT_FORMATS,
  qualities: GPT_IMAGE_2_6_QUALITIES,
  backgrounds: GPT_IMAGE_2_6_BACKGROUNDS,
  complexities: GPT_IMAGE_2_6_COMPLEXITIES,
  moderations: GPT_IMAGE_2_6_MODERATIONS,
  ignoresResolutionField: true,
  sizeConstraints: {
    stepPx: 16,
    maxEdgePx: 3840,
    maxAspectRatio: 3,
    minTotalPixels: 655_360,
    maxTotalPixels: 8_294_400,
  },
  gifConstraints: {
    frameCount: { min: 2, max: 16, default: 9 },
    frameDurationMs: { min: 20, max: 2000, step: 10, default: 200 },
  },
  supportsTransparency: true,
  supportsMarkupEdit: true,
  supportsStreaming: true,
  supportsMultiTurnEditState: true,
  editStateFormat: "openai-images-v1" as const,
  n: { min: 1, max: 10, default: 1 },
  inputReferences: { min: 0, max: 16 },
  outputCompression: { min: 0, max: 100, default: 100 },
  passthroughParameters: ["moderation", "complexity"] as const,
  pricingPerMillionTokensUsd: {
    textInput: 5.0,
    imageInput: 8.0,
    cacheRead: 2.0,
    cacheWrite: 10.0,
    imageOutput: 30.0,
  },
} as const;

export interface GptImage26FlareRequest
  extends OpenRouterImageRequestBase<
    typeof GPT_IMAGE_2_6_FLARE_ID,
    GptImage26ProviderOptions
  > {
  aspect_ratio?: GptImage26AspectRatio;
  size?: `${number}x${number}`;
  quality?: GptImage26Quality;
  output_format?: GptImage26OutputFormat;
  output_compression?: number;
  background?: GptImage26Background;
  n?: number;
  input_references?: InputImageReference[];
  markup?: InputImageReference;
  image_edit_details?: [ImageEditDetail & { format: "openai-images-v1" }];
  frame_count?: number;
  frame_duration_ms?: number;
  stream?: boolean;
  response_format?: ResponseFormat;
}
```

---

## Tarification, performances & benchmarks

- **Facturation aux tokens (identique à Sunburst) :**
  - Text Input : **$5,00 / 1M tokens**
  - Image Input : **$8,00 / 1M tokens** (Cache Read : **$2,00 / 1M**, Cache Write : **$10,00 / 1M**)
  - Image Output : **$30,00 / 1M tokens**
  - *Attention :* bien que Flare soit ~3,7× plus rapide, le **tarif au token est identique** à Sunburst ; en mode `quality: "auto"`, Flare peut parfois consommer autant voire plus de tokens sur certaines scènes complexes ($0,025 en `low`, $0,044–$0,053 en `medium`, $0,13–$0,21 en `high`/`max`). Fixer `quality: "low"` ou `"medium"` est essentiel pour l'itération économique.
  - Variante `:batch` (`openai/gpt-image-2.6-flare:batch`) : **-50 %** (`$4 / $15` par 1M).
- **Latence observée sur OpenRouter (1 semaine) :**
  - P50 : **8,2 – 9,0 s** · P75 : **10,3 s** · P90 : **14,4 s** · P95 : **18,6 s** · P99 : **35,3 s**.
- **Disponibilité :** Uptime 3 j **100 %**, Disponibilité inférence **99,92 %**.
- **Benchmarks :**
  - OpenRouter Image Checks : **66 / 81** (9e sur 68 en précision, **22e en vitesse** vs 56e pour Sunburst).
  - Artificial Analysis AA-Image-Editing v2.1 : **1 205 Elo** (à seulement 6 points de Sunburst pour une latence divisée par ~3,7).

---

## Comment l'appeler (TypeScript — OpenRouter Image API)

### 1. Exploration rapide de concepts (`n: 4`, `quality: "medium"`, `complexity: "low"`)

```ts
import {
  generateOpenRouterImage,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  GPT_IMAGE_2_6_FLARE_ID,
  type GptImage26FlareRequest,
} from "./openai-gpt-image-2.6-flare";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
  title: "image-generation-mcp",
};

const request: GptImage26FlareRequest = {
  model: GPT_IMAGE_2_6_FLARE_ID,
  prompt:
    "Minimalist SaaS hero illustration showing modular geometric cards floating over a clean warm-ivory studio backdrop, soft rim shadows, editorial tech style.",
  aspect_ratio: "16:9",
  quality: "medium",
  output_format: "webp",
  output_compression: 85,
  n: 4,
  response_format: "url",
  provider: {
    options: {
      openai: {
        complexity: "low",
        moderation: "auto",
      },
    },
  },
};

const { result } = await generateOpenRouterImage(request, config);
for (const [i, item] of result.data.entries()) {
  console.log(`Variation #${i + 1}:`, item.url ?? `[base64 ${item.b64_json?.length} chars]`);
}
```

### 2. Appel en streaming SSE (`stream: true`) pour éviter les timeouts proxy

```ts
import { OPENROUTER_IMAGES_API } from "./openrouter-client";
import {
  GPT_IMAGE_2_6_FLARE_ID,
  type GptImage26FlareRequest,
} from "./openai-gpt-image-2.6-flare";

async function generateFlareStream(payload: Omit<GptImage26FlareRequest, "model" | "stream">) {
  const res = await fetch(OPENROUTER_IMAGES_API.GENERATE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY!}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...payload,
      model: GPT_IMAGE_2_6_FLARE_ID,
      stream: true,
    } satisfies GptImage26FlareRequest),
  });

  if (!res.ok || !res.body) {
    throw new Error(`Stream failed (HTTP ${res.status}): ${await res.text()}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) continue; // ignore keepalives ":"
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      const event = JSON.parse(data) as {
        type: "image_generation.partial_image" | "image_generation.completed" | "error";
        b64_json?: string;
        media_type?: string;
        usage?: { cost?: number };
        error?: { message?: string };
      };
      if (event.type === "error") {
        throw new Error(event.error?.message ?? "Streaming generation error");
      }
      if (event.type === "image_generation.completed") {
        console.log("Image reçue:", event.media_type, "Cost:", event.usage?.cost);
      }
    }
  }
}
```

---

## Gestion des images de référence & édition

- **Capacités identiques à Sunburst :** jusqu'à **16 images** dans `input_references`, édition multi-tour via `image_edit_details` (`format: "openai-images-v1"`), annotations visuelles via `markup` (PNG transparent de mêmes dimensions que `input_references[0]`), transparence alpha (`background: "transparent"` en `png`/`webp`) et GIF animés (`2–16` frames).
- **Différence pratique avec Sunburst en édition :** Flare réagit ~3,7× plus vite pour des éditions simples (suppression de personne/objet, placement produit, changement de décor), mais peut légèrement moins bien préserver les micro-détails sur de longues séries de 4+ références ou de retouches successives ; dans un workflow MCP en 2 temps, itérez avec **Flare** puis lancez le rendu final sur **Sunburst** avec le même payload.

---

## Guide de prompting, cas d'usage & forces/limites

### Bonnes pratiques de prompting
- **Workflow 2 étages Flare → Sunburst :** utilisez les mêmes prompts et types TypeScript ; explorez rapidement avec `openai/gpt-image-2.6-flare` (`quality: "low"` ou `"medium"`, `complexity: "low"`), puis basculez uniquement `model` sur `openai/gpt-image-2.6-sunburst` pour le master final.
- **Économie de bande passante MCP :** utilisez `output_format: "webp"` + `output_compression: 85` (ou `response_format: "url"`) pour des prévisualisations interactives ultra-légères.

### Cas d'usage recommandés
- Agents conversationnels et outils MCP interactifs où l'utilisateur attend une image en moins de 10 secondes.
- Storyboarding, exploration de variantes (`n: 4` à `10`), prototypage d'UI ou de GIF animés.
- Éditions rapides en langage naturel ou guidées par `markup`.

### Forces et limites
- **Forces :** latence P50 de ~9 s (~3,7× plus rapide que Sunburst), compatibilité totale de schéma avec Sunburst, 16 références, `markup`, multi-tour, transparence, GIF animé, excellent taux de disponibilité (99,92 %).
- **Limites :** **même grille tarifaire au token que Sunburst** (donc moins économique que Muse Image 2 ou FLUX 3.1 `low`), légèrement en retrait de Sunburst sur les compositions ultra-denses et la cohérence sur 4+ références, `resolution` ignoré (utiliser `size`).

---

## Liens de référence officiels

- Page modèle OpenRouter : https://openrouter.ai/openai/gpt-image-2.6-flare
- Spécification machine OpenRouter (`llms.txt`) : https://openrouter.ai/openai/gpt-image-2.6-flare/llms.txt
- Endpoints & capacités OpenRouter (JSON) : https://openrouter.ai/api/v1/images/models/openai/gpt-image-2.6-flare-20261104/endpoints
- Documentation OpenRouter Image API : https://openrouter.ai/docs/guides/overview/multimodal/image-generation
- Documentation constructeur OpenAI Image Generation : https://developers.openai.com/api/docs/guides/image-generation
- Guide de prompting officiel OpenAI Images : https://developers.openai.com/api/docs/guides/image-prompting

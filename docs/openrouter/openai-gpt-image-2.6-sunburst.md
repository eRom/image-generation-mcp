# OpenAI: GPT Image 2.6 Sunburst (`openai/gpt-image-2.6-sunburst`)

> Retour à l'index comparatif et au guide commun : [README.md](./README.md)

## Carte d'identité

| Champ | Valeur |
| --- | --- |
| **Slug OpenRouter** | `openai/gpt-image-2.6-sunburst` *(variante batch -50 % : `openai/gpt-image-2.6-sunburst:batch`)* |
| **Nom complet** | OpenAI: GPT Image 2.6 Sunburst |
| **Éditeur** | OpenAI |
| **Provider(s) OpenRouter** | OpenAI (`provider_slug`: `openai`, mono-provider) |
| **Date de sortie** | 4 novembre 2026 |
| **Endpoint Image API** | `POST https://openrouter.ai/api/v1/images` |
| **Discovery endpoints** | `GET https://openrouter.ai/api/v1/images/models/openai/gpt-image-2.6-sunburst-20261104/endpoints` |
| **EU in-region routing** | Non disponible actuellement |
| **Positionnement** | Modèle de précision ultime d'OpenAI : compositions denses, mises en page riches en texte, éditions multi-tours cohérentes (`image_edit_details`), éditions guidées par **annotations PNG (`markup`)**, **GIF animés**, contrôle de planification (`complexity`) et jusqu'à **16 images de référence**. |

---

## Constantes définies & schéma de paramètres

### Tableau des paramètres supportés (`POST /api/v1/images`)

| Paramètre | Type | Valeurs / Bornes acceptées | Défaut | Notes |
| --- | --- | --- | --- | --- |
| `model` | `string` (requis) | `"openai/gpt-image-2.6-sunburst"` | — | Slug exact OpenRouter |
| `prompt` | `string` (requis) | Texte libre (min. 1 car.) | — | Contexte jusqu'à 400K tokens |
| `aspect_ratio` | `enum` | `"1:1"`, `"3:2"`, `"2:3"`, `"4:3"`, `"3:4"`, `"16:9"`, `"9:16"`, `"21:9"`, `"auto"`, `"4:5"`, `"5:4"`, `"2:1"`, `"1:2"`, `"3:1"`, `"1:3"` | `"auto"` (ex. `1536×1024`) | Un ratio seul borne le côté long à `1536 px` (`1:1` → `1024×1024`, `16:9` → `1536×864`) |
| `size` | `string` (`WxH`) | Dimensions explicites multiples de **16 px** (max `3840 px`/côté, ratio max `3:1`, total `655 360`–`8 294 400` px) | — | **Utiliser `size` pour dépasser 1536 px** (`resolution` est ignoré !). Ne pas combiner avec un `aspect_ratio` différent (`HTTP 400`). Au-delà de `2560×1440` : expérimental. |
| `quality` | `enum` | `"auto"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`, `"max"` | `"auto"` | Contrôle le rendu et le volume de tokens de sortie (donc le coût). **Fixez-la explicitement** pour maîtriser le budget. |
| `output_format` | `enum` | `"png"`, `"jpeg"`, `"webp"`, `"gif"` | `"png"` | `"gif"` active la génération de GIF animé (sprite sheet interne) |
| `output_compression` | `integer` (range) | `0` à `100` | `100` | Uniquement pour `"jpeg"` et `"webp"` ; rejeté/ignoré avec `"png"` |
| `background` | `enum` | `"auto"`, `"transparent"`, `"opaque"` | `"auto"` | `"transparent"` exige `"png"` ou `"webp"` |
| `n` | `integer` (range) | `1` à `10` | `1` | Jusqu'à 10 images en un appel |
| `input_references` | `array` (range) | `0` à `16` images | `0` | Plus haute capacité de références du comparatif |
| `markup` | `object` (`InputImageReference`) | Overlay PNG transparent (mêmes dimensions que `input_references[0]`) | — | Édition guidée par annotations (flèches, cercles, zones dessinées). Incompatible avec `output_format: "gif"`. |
| `image_edit_details` | `array` (max `1`) | `[{ type: "image_edit.encrypted", format: "openai-images-v1", data: "...", id?: "..." }]` | — | État chiffré d'édition multi-tour retourné dans `data[i].image_edit_details` |
| `frame_count` | `integer` | `2` à `16` *(plage OpenAI 2.6 ; API OpenRouter 2–64)* | `9` | Uniquement si `output_format: "gif"` |
| `frame_duration_ms` | `integer` | `20` à `2000` (arrondi à 10 ms) | `200` | Uniquement si `output_format: "gif"` |
| `stream` | `boolean` | `true` / `false` | `false` | SSE supporté *(note : les modèles `gpt-image-2*` n'émettent que l'événement final `image_generation.completed` + keepalives `:`, pas d'images partielles intermédiaires ; incompatible avec `gif`)* |
| `response_format` | `enum` | `"b64_json"`, `"url"` | `"b64_json"` | Fallback automatique en `b64_json` si `stream: true` ou ZDR |

> **Piège important :** `resolution` (`"1K"`, `"2K"`, `"4K"`) est **ignoré** par tous les modèles OpenAI GPT Image. Pour obtenir une image plus grande que 1536 px de côté, passez `size: "2048x1152"` (multiples de 16) **sans** `aspect_ratio` conflictuel.

### Options passthrough (`provider.options.openai`)

| Clé passthrough | Type | Valeurs | Défaut | Description |
| --- | --- | --- | --- | --- |
| `moderation` | `string` | `"auto"` \| `"low"` | `"auto"` | Niveau de filtrage OpenAI (`"low"` = moins restrictif ; `"none"` refusé) |
| `complexity` | `string` | `"low"` \| `"medium"` \| `"high"` | `"high"` | Temps de planification avant rendu. `"low"` pour éditions simples/rapides, `"high"` pour texte dense et scènes complexes. **Aucun surcoût dédié.** |

### Constantes et types TypeScript (prêts pour MCP)

```ts
import type {
  ImageEditDetail,
  InputImageReference,
  OpenRouterImageRequestBase,
  ResponseFormat,
} from "./openrouter-client";

export const GPT_IMAGE_2_6_SUNBURST_ID = "openai/gpt-image-2.6-sunburst" as const;

export const GPT_IMAGE_2_6_ASPECT_RATIOS = [
  "1:1",
  "3:2",
  "2:3",
  "4:3",
  "3:4",
  "16:9",
  "9:16",
  "21:9",
  "auto",
  "4:5",
  "5:4",
  "2:1",
  "1:2",
  "3:1",
  "1:3",
] as const;

export const GPT_IMAGE_2_6_OUTPUT_FORMATS = ["png", "jpeg", "webp", "gif"] as const;
export const GPT_IMAGE_2_6_QUALITIES = ["auto", "low", "medium", "high", "xhigh", "max"] as const;
export const GPT_IMAGE_2_6_BACKGROUNDS = ["auto", "transparent", "opaque"] as const;
export const GPT_IMAGE_2_6_COMPLEXITIES = ["low", "medium", "high"] as const;
export const GPT_IMAGE_2_6_MODERATIONS = ["auto", "low"] as const;

export type GptImage26AspectRatio = (typeof GPT_IMAGE_2_6_ASPECT_RATIOS)[number];
export type GptImage26OutputFormat = (typeof GPT_IMAGE_2_6_OUTPUT_FORMATS)[number];
export type GptImage26Quality = (typeof GPT_IMAGE_2_6_QUALITIES)[number];
export type GptImage26Background = (typeof GPT_IMAGE_2_6_BACKGROUNDS)[number];
export type GptImage26Complexity = (typeof GPT_IMAGE_2_6_COMPLEXITIES)[number];
export type GptImage26Moderation = (typeof GPT_IMAGE_2_6_MODERATIONS)[number];

export interface GptImage26ProviderOptions {
  openai?: {
    moderation?: GptImage26Moderation;
    complexity?: GptImage26Complexity;
  };
}

export const GPT_IMAGE_2_6_SUNBURST_CONFIG = {
  id: GPT_IMAGE_2_6_SUNBURST_ID,
  batchId: "openai/gpt-image-2.6-sunburst:batch" as const,
  datedEndpointSlug: "openai/gpt-image-2.6-sunburst-20261104",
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
    maxAspectRatio: 3, // 1:3 à 3:1
    minTotalPixels: 655_360,
    maxTotalPixels: 8_294_400, // ex. 3840x2160 (expérimental > 2560x1440)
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

export interface GptImage26SunburstRequest
  extends OpenRouterImageRequestBase<
    typeof GPT_IMAGE_2_6_SUNBURST_ID,
    GptImage26ProviderOptions
  > {
  /** Utiliser aspect_ratio OU size (jamais les deux en contradiction). */
  aspect_ratio?: GptImage26AspectRatio;
  /** Dimensions exactes "WxH" multiples de 16 (ex. "2048x1152"). */
  size?: `${number}x${number}`;
  quality?: GptImage26Quality;
  output_format?: GptImage26OutputFormat;
  /** 0-100, uniquement pour jpeg ou webp. */
  output_compression?: number;
  background?: GptImage26Background;
  /** 1 à 10 images. */
  n?: number;
  /** 0 à 16 images de référence. */
  input_references?: InputImageReference[];
  /** Overlay PNG transparent aux mêmes dimensions que input_references[0]. */
  markup?: InputImageReference;
  /** État chiffré du tour précédent (format "openai-images-v1"). */
  image_edit_details?: [ImageEditDetail & { format: "openai-images-v1" }];
  /** 2 à 16 frames (uniquement avec output_format: "gif"). */
  frame_count?: number;
  /** 20 à 2000 ms (uniquement avec output_format: "gif"). */
  frame_duration_ms?: number;
  stream?: boolean;
  response_format?: ResponseFormat;
}
```

---

## Tarification, performances & benchmarks

- **Facturation aux tokens (OpenAI) :**
  - Text Input : **$5,00 / 1M tokens**
  - Image Input : **$8,00 / 1M tokens** (Cache Read : **$2,00 / 1M**, Cache Write : **$10,00 / 1M**)
  - Image Output : **$30,00 / 1M tokens**
- **Ordres de grandeur par image observés sur OpenRouter :**
  - Qualité `low` / `medium` (1024×1024) : **~$0,025 – $0,053**
  - Qualité `high` (`1536×864`) : **~$0,08 – $0,13**
  - Qualité `max` / haute résolution / multi-références : jusqu'à **~$0,21+**
  - Variante `:batch` (`openai/gpt-image-2.6-sunburst:batch`) : **-50 %** (`$4 / $15` par 1M).
- **Latence observée sur OpenRouter (1 semaine) :**
  - P50 : **30,2 – 33,3 s** · P75 : **38,5 s** · P90 : **49,3 s** · P95 : **69,1 s** · P99 : **107,9 s** (jusqu'à ~120 s sur des prompts très denses en `high`/`max`).
  - *Conseil MCP :* privilégiez **`POST /api/v1/images/jobs`** ou `stream: true` (avec keepalives SSE) pour éviter les timeouts HTTP sur `high`/`xhigh`/`max`.
- **Disponibilité :** Uptime 3 j **100 %**, Disponibilité inférence **99,83 %**.
- **Benchmarks :**
  - OpenRouter Image Checks : **68 / 81** (**6e sur 68** en précision globale, 1er ex æquo sur les consignes contre-intuitives strictes comme le zèbre uni et Times Square sans aucun texte).
  - Artificial Analysis AA-Image-Editing v2.1 : **1 211 Elo** (à égalité au sommet avec MAI-Image-2.7).

---

## Comment l'appeler (TypeScript — OpenRouter Image API)

### 1. Génération haute précision (taille personnalisée + `complexity` + job async)

```ts
import {
  runOpenRouterImageJob,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  GPT_IMAGE_2_6_SUNBURST_ID,
  type GptImage26SunburstRequest,
} from "./openai-gpt-image-2.6-sunburst";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
  title: "image-generation-mcp",
};

const request: GptImage26SunburstRequest = {
  model: GPT_IMAGE_2_6_SUNBURST_ID,
  prompt:
    'Editorial product photograph of an artisan espresso machine on brushed stainless steel, crisp engraved metal plate reading "MILANO 1962", warm morning side-light, subtle steam, 85mm studio lens.',
  size: "2048x1152", // multiple de 16 ; ne pas passer aspect_ratio en plus
  quality: "high",
  output_format: "png",
  provider: {
    options: {
      openai: {
        complexity: "high",
        moderation: "auto",
      },
    },
  },
};

const job = await runOpenRouterImageJob(request, config, {
  pollIntervalMs: 3000,
  timeoutMs: 180_000,
});
console.log("Image URLs:", job.urls, "Cost USD:", job.usage?.cost);
```

### 2. Édition multi-tour chiffrée (`image_edit_details`) + annotation `markup`

```ts
import {
  generateOpenRouterImage,
  localFileToReference,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  GPT_IMAGE_2_6_SUNBURST_ID,
  type GptImage26SunburstRequest,
} from "./openai-gpt-image-2.6-sunburst";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
  title: "image-generation-mcp",
};

// Tour 1 : génération initiale
const turn1 = await generateOpenRouterImage<GptImage26SunburstRequest>(
  {
    model: GPT_IMAGE_2_6_SUNBURST_ID,
    prompt: "Studio portrait of a cyclist wearing a blue helmet and dark jacket.",
    aspect_ratio: "3:4",
    quality: "medium",
    response_format: "url",
  },
  config,
);

const firstImage = turn1.result.data[0];
const editState = firstImage?.image_edit_details?.find(
  (d) => d.format === "openai-images-v1",
);

// Tour 2 : édition ciblée guidée par un calque PNG transparent (markup) + état chiffré
const markupOverlay = await localFileToReference("./assets/helmet-annotation.png");
const sourceUrl = firstImage?.url
  ? firstImage.url
  : `data:${firstImage?.media_type ?? "image/png"};base64,${firstImage?.b64_json}`;

const turn2 = await generateOpenRouterImage<GptImage26SunburstRequest>(
  {
    model: GPT_IMAGE_2_6_SUNBURST_ID,
    prompt: "Replace the circled helmet with a matte crimson knit beanie. Keep lighting and face identical.",
    input_references: [{ type: "image_url", image_url: { url: sourceUrl } }],
    markup: markupOverlay,
    ...(editState ? { image_edit_details: [editState as typeof editState & { format: "openai-images-v1" }] } : {}),
    quality: "medium",
    provider: { options: { openai: { complexity: "low" } } },
    response_format: "url",
  },
  config,
);

console.log("Tour 2 URL:", turn2.result.data[0]?.url);
```

### 3. Génération d'un GIF animé

```ts
import {
  generateOpenRouterImage,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  GPT_IMAGE_2_6_SUNBURST_ID,
  type GptImage26SunburstRequest,
} from "./openai-gpt-image-2.6-sunburst";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
};

const { result } = await generateOpenRouterImage<GptImage26SunburstRequest>(
  {
    model: GPT_IMAGE_2_6_SUNBURST_ID,
    prompt:
      'Seamless looping pixel-art animation of a cozy storefront at blue hour with a softly flickering neon sign reading "OpenRouter" and gently falling snow.',
    output_format: "gif",
    aspect_ratio: "1:1",
    quality: "high",
    frame_count: 9,
    frame_duration_ms: 200,
    response_format: "url",
  },
  config,
);

console.log("GIF URL:", result.data[0]?.url, "MIME:", result.data[0]?.media_type);
```

---

## Gestion des images de référence & édition

- **Nombre d'images en entrée :** jusqu'à **`16`** images dans `input_references` (le maximum de l'API OpenRouter).
- **Édition multi-tour (`image_edit_details`) :** OpenAI retourne un état chiffré (`format: "openai-images-v1"`) dans `data[i].image_edit_details`. Le renvoyer inchangé au tour suivant (avec l'image dans `input_references`) préserve finement l'identité, le cadrage et les textures sur de longues chaînes d'éditions.
- **Édition guidée par `markup` :** passez un PNG transparent aux **mêmes dimensions exactes** que `input_references[0]` contenant des flèches, cercles ou annotations visuelles. Le modèle suit les repères dessinés et les supprime du rendu final. *(Non supporté avec `output_format: "gif"`.)*
- **Transparence alpha :** `background: "transparent"` avec `output_format: "png"` ou `"webp"`.
- **Contraintes GIF :** toutes les frames sont rendues sur une sprite sheet unique au budget pixels fixe ; un simple `aspect_ratio` s'adapte automatiquement (ex. `1:1` sur 9 frames → `928×928`), tandis qu'une `size` explicite trop grande peut être rejetée par OpenAI. Le streaming SSE n'est pas supporté pour les GIF.

---

## Guide de prompting, cas d'usage & forces/limites

### Bonnes pratiques de prompting
- **Choisir `complexity` selon la tâche :** utilisez `complexity: "low"` pour les retouches localisées (changement de couleur, remplacement d'enseigne) afin d'éviter des réinterprétations non désirées et d'accélérer le rendu ; gardez `complexity: "high"` pour les infographies, affiches riches en texte et compositions multi-sujets.
- **Toujours expliciter `quality` :** laisser `quality: "auto"` laisse OpenAI choisir le palier et le coût en tokens. Fixer `medium` ou `high` rend les coûts prévisibles dans un serveur MCP.
- **Contraintes négatives explicites :** Sunburst suit remarquablement bien les interdictions strictes (*« no letters, no logos, plain solid colour fields only »*).

### Cas d'usage recommandés
- Visuels publicitaires et éditoriaux finaux exigeant un niveau de détail maximal.
- Affiches, packaging, UI mockups et mises en page denses en typographie.
- Chaînes d'édition itératives complexes (avec `image_edit_details` et/ou `markup` annoté).
- Génération directe de micro-animations en **GIF**.

### Forces et limites
- **Forces :** fidélité d'instruction exceptionnelle (#6 checks OpenRouter, 1 211 Elo édition), 16 références max, `markup`, multi-tour chiffré, GIF animé, tailles pixels personnalisées au pas de 16 px, `n` jusqu'à 10, `background: "transparent"`, `output_compression`.
- **Limites :** **le plus lent** du panel (P50 ~33 s, jusqu'à >100 s en P99), coût élevé sur `high`/`max` ($0,08–$0,21+), `resolution` ignoré (il faut calculer `size`), les streams SSE n'envoient pas d'aperçus intermédiaires sur la famille `gpt-image-2*`, et OpenAI applique un filigrane interne sur les sorties. Pour de l'itération rapide, préférez [`openai/gpt-image-2.6-flare`](./openai-gpt-image-2.6-flare.md).

---

## Liens de référence officiels

- Page modèle OpenRouter : https://openrouter.ai/openai/gpt-image-2.6-sunburst
- Spécification machine OpenRouter (`llms.txt`) : https://openrouter.ai/openai/gpt-image-2.6-sunburst/llms.txt
- Endpoints & capacités OpenRouter (JSON) : https://openrouter.ai/api/v1/images/models/openai/gpt-image-2.6-sunburst-20261104/endpoints
- Documentation OpenRouter Image API : https://openrouter.ai/docs/guides/overview/multimodal/image-generation
- Documentation constructeur OpenAI Image Generation : https://developers.openai.com/api/docs/guides/image-generation
- Guide de prompting officiel OpenAI Images : https://developers.openai.com/api/docs/guides/image-prompting

# Google: Nano Banana 3 (`google/gemini-nano-banana-3`)

> Retour à l'index comparatif et au guide commun : [README.md](./README.md)

## Carte d'identité

| Champ | Valeur |
| --- | --- |
| **Slug OpenRouter** | `google/gemini-nano-banana-3` *(variante batch -50 % : `google/gemini-nano-banana-3:batch` ; variante rapide : `google/gemini-nano-banana-3:nitro`)* |
| **Nom complet** | Google: Nano Banana 3 (Gemini Nano Banana 3) |
| **Éditeur** | Google DeepMind |
| **Provider(s) OpenRouter** | **2 providers** avec failover automatique : Google AI Studio (`google-ai-studio`, ~65,5 % trafic, P50 13,3 s) et Google Vertex (`google-vertex`, ~34,5 % trafic, P50 18,6 s) |
| **Date de sortie** | 8 décembre 2026 |
| **Endpoint Image API** | `POST https://openrouter.ai/api/v1/images` |
| **Discovery endpoints** | `GET https://openrouter.ai/api/v1/images/models/google/gemini-nano-banana-3-20261208/endpoints` |
| **EU in-region routing** | Non disponible actuellement |
| **Positionnement** | Le **seul modèle 8K natif** du panel, avec **transparence alpha PNG native** (sprites/jeux 2D/UI), décomposition en calques et segmentation sur fond transparent, jusqu'à **14 images de référence**, édition multi-tour (`google-gemini-v1`) et **haute disponibilité multi-provider (99,98 %)**. |

---

## Constantes définies & schéma de paramètres

### Tableau des paramètres supportés (`POST /api/v1/images`)

| Paramètre | Type | Valeurs / Bornes acceptées | Défaut | Notes |
| --- | --- | --- | --- | --- |
| `model` | `string` (requis) | `"google/gemini-nano-banana-3"` | — | Slug exact OpenRouter |
| `prompt` | `string` (requis) | Texte libre (min. 1 car.) | — | Fenêtre de contexte 131 072 tokens |
| `resolution` | `enum` | `"1K"`, `"2K"`, `"4K"`, `"8K"` | `"1K"` (ex. `1408×768` ou `1376×768` en `16:9`) | `4K` en `16:9` produit par ex. `5440×3060` ; `8K` est le plus haut palier du catalogue |
| `aspect_ratio` | `enum` | `"1:1"`, `"1:4"`, `"1:8"`, `"2:3"`, `"3:2"`, `"3:4"`, `"4:1"`, `"4:3"`, `"4:5"`, `"5:4"`, `"8:1"`, `"9:16"`, `"16:9"`, `"21:9"` | Choix modèle | 14 ratios, dont les formats ultra-panoramiques **`1:8`**, **`8:1`**, **`1:4`**, **`4:1`** et **`21:9`** |
| `background` | `enum` | `"auto"`, `"transparent"`, `"opaque"` | `"auto"` | `"transparent"` génère un vrai canal alpha PNG (`alpha === 0` sur le fond), idéal pour sprites, calques parallax et stickers |
| `n` | `integer` (range) | `1` uniquement (`1–1`) | `1` | Rejette `n > 1` |
| `input_references` | `array` (range) | `0` à `14` images | `0` | **En édition multi-tour, placez toujours l'image portant `image_edit_details` en premier (`index 0`)** |
| `image_edit_details` | `array` (max `1`) | `[{ type: "image_edit.encrypted", format: "google-gemini-v1", data: "...", id?: "..." }]` | — | Transporte la `thoughtSignature` Gemini pour l'édition multi-tour fidèle |
| `response_format` | `enum` | `"b64_json"`, `"url"` | `"b64_json"` | URL signée valable 24 h (fallback `b64_json` sous ZDR) |

> **Comportement de `size` :** sur les modèles Gemini Image via OpenRouter, une `size` explicite (`"WxH"`) est convertie vers le palier `resolution` et l'`aspect_ratio` les plus proches. Il est préférable d'utiliser explicitement `resolution` + `aspect_ratio`.

**Paramètres non exposés sur `/api/v1/images` :** `quality`, `output_format` (sortie PNG native avec support RGBA), `output_compression`, `stream`, `markup`, `frame_count`, `frame_duration_ms`.

### Options passthrough (`provider.options`) & Routage multi-provider

| Provider (`provider_slug`) | Clés passthrough | Comportement |
| --- | --- | --- |
| `google-ai-studio` | `cachedContent` | Permet de réutiliser un contexte mis en cache côté Google AI Studio |
| `google-vertex` | *(aucune clé listée)* | Endpoint Vertex AI (même tarif, latence P50 ~18,6 s vs ~13,3 s sur AI Studio) |

> **Routage recommandé :** laissez OpenRouter équilibrer automatiquement (`Balanced`), utilisez `google/gemini-nano-banana-3:nitro` ou `provider: { sort: "latency" }` pour privilégier Google AI Studio, ou épinglez un provider précis avec `provider: { only: ["google-ai-studio"], allow_fallbacks: false }`.

### Constantes et types TypeScript (prêts pour MCP)

```ts
import type {
  ImageEditDetail,
  InputImageReference,
  OpenRouterImageRequestBase,
  ResponseFormat,
} from "./openrouter-client";

export const GEMINI_NANO_BANANA_3_ID = "google/gemini-nano-banana-3" as const;

export const GEMINI_NANO_BANANA_3_RESOLUTIONS = ["1K", "2K", "4K", "8K"] as const;

export const GEMINI_NANO_BANANA_3_ASPECT_RATIOS = [
  "1:1",
  "1:4",
  "1:8",
  "2:3",
  "3:2",
  "3:4",
  "4:1",
  "4:3",
  "4:5",
  "5:4",
  "8:1",
  "9:16",
  "16:9",
  "21:9",
] as const;

export const GEMINI_NANO_BANANA_3_BACKGROUNDS = [
  "auto",
  "transparent",
  "opaque",
] as const;

export const GEMINI_NANO_BANANA_3_PROVIDERS = [
  "google-ai-studio",
  "google-vertex",
] as const;

export type GeminiNanoBanana3Resolution =
  (typeof GEMINI_NANO_BANANA_3_RESOLUTIONS)[number];
export type GeminiNanoBanana3AspectRatio =
  (typeof GEMINI_NANO_BANANA_3_ASPECT_RATIOS)[number];
export type GeminiNanoBanana3Background =
  (typeof GEMINI_NANO_BANANA_3_BACKGROUNDS)[number];
export type GeminiNanoBanana3ProviderSlug =
  (typeof GEMINI_NANO_BANANA_3_PROVIDERS)[number];

export interface GeminiNanoBanana3ProviderOptions {
  "google-ai-studio"?: {
    cachedContent?: string;
  };
}

export const GEMINI_NANO_BANANA_3_CONFIG = {
  id: GEMINI_NANO_BANANA_3_ID,
  batchId: "google/gemini-nano-banana-3:batch" as const,
  nitroId: "google/gemini-nano-banana-3:nitro" as const,
  datedEndpointSlug: "google/gemini-nano-banana-3-20261208",
  providerSlugs: GEMINI_NANO_BANANA_3_PROVIDERS,
  resolutions: GEMINI_NANO_BANANA_3_RESOLUTIONS,
  aspectRatios: GEMINI_NANO_BANANA_3_ASPECT_RATIOS,
  backgrounds: GEMINI_NANO_BANANA_3_BACKGROUNDS,
  supportsQuality: false,
  supportsTransparency: true,
  supportsStreaming: false,
  supportsMultiTurnEditState: true,
  editStateFormat: "google-gemini-v1" as const,
  n: { min: 1, max: 1, default: 1 },
  inputReferences: { min: 0, max: 14 },
  passthroughParameters: {
    "google-ai-studio": ["cachedContent"] as const,
  },
  pricingPerMillionTokensUsd: {
    input: 1.5,
    textOutput: 7.5,
    imageOutput: 30.0,
    webSearchPer1kCalls: 14.0,
  },
  estimatedImageCostUsdByResolution: {
    "1K": { tokens: 1120, usd: 0.0336 },
    "2K": { tokens: 1680, usd: 0.0504 },
    "4K": { tokens: 3780, usd: 0.113 },
    "8K": { tokens: 11340, usd: 0.3402 },
  },
} as const;

export interface GeminiNanoBanana3Request
  extends OpenRouterImageRequestBase<
    typeof GEMINI_NANO_BANANA_3_ID,
    GeminiNanoBanana3ProviderOptions
  > {
  resolution?: GeminiNanoBanana3Resolution;
  aspect_ratio?: GeminiNanoBanana3AspectRatio;
  background?: GeminiNanoBanana3Background;
  n?: 1;
  /** Jusqu'à 14 références. Si image_edit_details est fourni, mettre l'image source en index 0 ! */
  input_references?: InputImageReference[];
  /** État chiffré Gemini (thoughtSignature) retourné par le tour précédent. */
  image_edit_details?: [ImageEditDetail & { format: "google-gemini-v1" }];
  response_format?: ResponseFormat;
}
```

---

## Tarification, performances & benchmarks

- **Facturation aux tokens (identique sur Google AI Studio & Google Vertex) :**
  - Input (texte & images) : **$1,50 / 1M tokens**
  - Output texte / raisonnement : **$7,50 / 1M tokens**
  - **Image Output : $30,00 / 1M tokens**
- **Coût estimé par image générée (tarif standard vs `:batch` -50 %) :**
  - **`1K`** (~1 120 tokens image) : **$0,0336** *(batch : $0,0168)* — coût réel observé avec prompt/pensée : ~$0,038–$0,054
  - **`2K`** (~1 680 tokens image) : **$0,0504** *(batch : $0,0252)*
  - **`4K`** (~3 780 tokens image) : **$0,113** *(batch : $0,0565)* — ex. `5440×3060` observé à ~$0,127
  - **`8K`** (~11 340 tokens image) : **$0,3402** *(batch : $0,1701)*
- **Latence observée sur OpenRouter (1 semaine) :**
  - Google AI Studio : P50 **13,3 s** (moy. 13,8 s)
  - Google Vertex : P50 **18,6 s** (moy. 17,5 s)
  - *Conseil MCP :* utiliser `POST /api/v1/images/jobs` pour les rendus `4K` et `8K`.
- **Disponibilité :** Uptime 3 j **100 %**, Disponibilité globale **99,98 %** grâce au failover automatique AI Studio ↔ Vertex (la plus haute fiabilité du panel).
- **Benchmarks :**
  - OpenRouter Image Checks : **69 / 81** (meilleur score brut de checks du panel, 11e sur 68 ; 1er ex æquo sur les cartes/dés, 3 doigts, verre plein, multilingue, occlusion, miroir, suppression d'objet, placement produit).
  - Design Arena : **1 372 Elo** (Image, Top 21 %) et **1 388 Elo** (Image Editing, **Top 8 %**, 67,0 % Win Rate).

---

## Comment l'appeler (TypeScript — OpenRouter Image API)

### 1. Génération d'un sprite / asset PNG transparent natif (`background: "transparent"`)

```ts
import {
  generateOpenRouterImage,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  GEMINI_NANO_BANANA_3_ID,
  type GeminiNanoBanana3Request,
} from "./google-gemini-nano-banana-3";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
  title: "image-generation-mcp",
};

const spriteRequest: GeminiNanoBanana3Request = {
  model: GEMINI_NANO_BANANA_3_ID,
  prompt:
    "2D side-scroller game hero sprite in idle stance, wearing a cobalt windbreaker and silver visor, crisp clean cel-shaded linework, full body centered with generous margin, isolated on a pure transparent background.",
  resolution: "2K",
  aspect_ratio: "1:1",
  background: "transparent",
  n: 1,
  response_format: "url",
  provider: {
    order: ["google-ai-studio", "google-vertex"],
    allow_fallbacks: true,
  },
};

const { result, providerName } = await generateOpenRouterImage(spriteRequest, config);
console.log("Served by:", providerName, "URL:", result.data[0]?.url);
```

### 2. Édition multi-tour fidèle (`google-gemini-v1`) + référence supplémentaire

```ts
import {
  generateOpenRouterImage,
  localFileToReference,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  GEMINI_NANO_BANANA_3_ID,
  type GeminiNanoBanana3Request,
} from "./google-gemini-nano-banana-3";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
};

// Supposons que turn1Result provient d'un appel précédent à google/gemini-nano-banana-3
async function refineNanoBanana3Image(
  previousImageUrl: string,
  previousEditDetail: { type: "image_edit.encrypted"; format: "google-gemini-v1"; data: string; id?: string },
  stylePalettePath: string,
) {
  const paletteRef = await localFileToReference(stylePalettePath);

  const followUp: GeminiNanoBanana3Request = {
    model: GEMINI_NANO_BANANA_3_ID,
    prompt:
      "Recolor only the hero's jacket in image 1 to match the burnt-amber swatch from image 2. Keep the exact pose, proportions, face, lighting, and transparent background.",
    // RÈGLE CRITIQUE GEMINI : l'image qui possède image_edit_details DOIT être en index 0 !
    input_references: [
      { type: "image_url", image_url: { url: previousImageUrl } },
      paletteRef,
    ],
    image_edit_details: [previousEditDetail],
    resolution: "2K",
    background: "transparent",
    response_format: "url",
  };

  return generateOpenRouterImage(followUp, config);
}
```

### 3. Rendu 8K asynchrone (`POST /api/v1/images/jobs`)

```ts
import {
  runOpenRouterImageJob,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  GEMINI_NANO_BANANA_3_ID,
  type GeminiNanoBanana3Request,
} from "./google-gemini-nano-banana-3";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
};

const job = await runOpenRouterImageJob<GeminiNanoBanana3Request>(
  {
    model: GEMINI_NANO_BANANA_3_ID,
    prompt:
      "Ultra-wide architectural panoramic photograph of a misty Nordic fjord village at dawn, timber boathouses reflected in mirror-still water, medium-format sharpness.",
    resolution: "8K",
    aspect_ratio: "21:9",
    background: "opaque",
  },
  config,
  { pollIntervalMs: 3000, timeoutMs: 240_000 },
);

console.log("8K Image URL:", job.urls?.[0], "Cost USD:", job.usage?.cost);
```

---

## Gestion des images de référence & édition

- **Nombre d'images en entrée :** jusqu'à **`14`** images dans `input_references` (dont coût d'entrée très faible à `$1,50 / 1M tokens`).
- **Règle d'ordre obligatoire en multi-tour (`google-gemini-v1`) :** lorsque vous renvoyez `image_edit_details` (contenant la `thoughtSignature` Gemini), **l'image générée au tour précédent à laquelle appartient cet état DOIT être placée en première position (`input_references[0]`)**.
- **Transparence alpha native (`background: "transparent"`) :** Nano Banana 3 génère un véritable canal RGBA (`alpha === 0` sur le fond) — utilisable directement pour des sprites 2D, plans parallax, UI, logos et détourages d'objets sans post-traitement.
- **Segmentation et décomposition en calques :** le modèle sait isoler un objet sur fond transparent ou extraire des calques propres guidés par le prompt (cf. cookbook 2D Game Generator d'OpenRouter).
- **Upsampling direct :** il est possible de réinjecter une image `1K` dans `input_references` et de demander `resolution: "4K"` ou `"8K"` pour monter en résolution tout en préservant composition et ratio.

---

## Guide de prompting, cas d'usage & forces/limites

### Bonnes pratiques de prompting
- **Exploiter la compréhension visuelle et le raisonnement :** Nano Banana 3 excelle sur les consignes spatiales complexes (occlusion, réflexions miroir, comptage précis d'éléments comme des cartes ou des doigts). Décrivez la scène de manière structurée : *sujet → géométrie/positions relatives → style/optique → éclairage → contraintes de fond*.
- **Sprites & séries cohérentes :** pour un jeu 2D ou un design system, générez d'abord une référence de style/personnage, puis passez-la dans `input_references` pour toutes les poses suivantes en verrouillant explicitement la palette et l'épaisseur de trait.
- **Maîtrise du budget 8K :** réservez `8K` ($0,34/img) aux impressions grand format ou aux visuels hero définitifs ; utilisez `1K` ($0,034) pour itérer puis `2K`/`4K` ou upsampling direct pour la livraison.

### Cas d'usage recommandés
- **Assets transparents prêts pour la production** : sprites de jeux 2D, couches parallax RGBA, stickers, icônes, détourage d'objets.
- **Rendus ultra-haute définition (`4K` et `8K`)** et bannières panoramiques extrêmes (`8:1`, `1:8`, `21:9`).
- **Production critique exigeant un SLA élevé** : seul modèle du panel servi par **2 providers** (`google-ai-studio` + `google-vertex`, 99,98 % de disponibilité).
- Éditions multi-tours fidèles (`image_edit_details`) avec de nombreuses références (jusqu'à 14).

### Forces et limites
- **Forces :** **seul modèle 8K** du panel, vraie transparence RGBA native, 14 références à très bas coût d'entrée ($1,50/M), meilleur score brut OpenRouter Checks (69/81), Top 8 % Design Arena Editing (1 388 Elo), ratios extrêmes `1:8`–`8:1`, failover 2 providers, multi-tour chiffré.
- **Limites :** `n` limité à `1`, pas de choix de format `jpeg`/`webp`/`gif` via `/api/v1/images`, pas de `quality` ni de `markup` dédié, pas de streaming SSE sur `/api/v1/images`, coût important en `8K` ($0,34/img), et légèrement moins infaillible que Muse Image 2 / MAI-Image-2.7 sur les très longues chaînes de texte exact.

---

## Liens de référence officiels

- Page modèle OpenRouter : https://openrouter.ai/google/gemini-nano-banana-3
- Spécification machine OpenRouter (`llms.txt`) : https://openrouter.ai/google/gemini-nano-banana-3/llms.txt
- Endpoints & capacités OpenRouter (JSON) : https://openrouter.ai/api/v1/images/models/google/gemini-nano-banana-3-20261208/endpoints
- Documentation OpenRouter Image API : https://openrouter.ai/docs/guides/overview/multimodal/image-generation
- Cookbook OpenRouter — 2D Game Generator avec Nano Banana 3 : https://openrouter.ai/docs/cookbook/gaming/2d-game-generator
- Présentation Google DeepMind Nano Banana 3 : https://deepmind.google/models/nano-banana/nano-banana-3/
- Guide officiel Google AI Studio (Nano Banana 3) : https://aistudio.google.com/docs/models/gemini-nano-banana-3
- Guide de prompting officiel Google Cloud : https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana

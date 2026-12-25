# ByteDance Seed: Seedream 5.5 (`bytedance-seed/seedream-5-5`)

> Retour à l'index comparatif et au guide commun : [README.md](./README.md)

## Carte d'identité

| Champ | Valeur |
| --- | --- |
| **Slug OpenRouter** | `bytedance-seed/seedream-5-5` |
| **Nom complet** | ByteDance Seed: Seedream 5.5 |
| **Éditeur** | ByteDance Seed |
| **Provider(s) OpenRouter** | Seed (`provider_slug`: `seed`, mono-provider) |
| **Date de sortie** | 12 novembre 2026 |
| **Endpoint Image API** | `POST https://openrouter.ai/api/v1/images` |
| **Discovery endpoints** | `GET https://openrouter.ai/api/v1/images/models/bytedance-seed/seedream-5-5-20261112/endpoints` |
| **EU in-region routing** | Non disponible actuellement |
| **Positionnement** | Modèle polyvalent de génération, d'édition multi-références (jusqu'à 10 images), de **PNG transparents natifs** et de **décomposition automatique en calques** (`layer_decomposition`). |

---

## Constantes définies & schéma de paramètres

### Tableau des paramètres supportés (`POST /api/v1/images`)

| Paramètre | Type | Valeurs / Bornes acceptées | Défaut | Notes |
| --- | --- | --- | --- | --- |
| `model` | `string` (requis) | `"bytedance-seed/seedream-5-5"` | — | Slug exact OpenRouter |
| `prompt` | `string` (requis) | Texte libre (min. 1 car.) | — | Description de la scène ou consigne d'édition |
| `resolution` | `enum` | `"1K"`, `"1.5K"`, `"2K"` | `"2K"` (`2048×2048` par défaut famille Seedream) | Influe directement sur le tarif |
| `aspect_ratio` | `enum` | `"1:1"`, `"1:2"`, `"2:1"`, `"2:3"`, `"3:2"`, `"3:4"`, `"4:3"`, `"4:5"`, `"5:4"`, `"9:16"`, `"16:9"`, `"9:19.5"`, `"19.5:9"`, `"9:20"`, `"20:9"`, `"9:21"`, `"21:9"`, `"auto"` | `"auto"` | 17 ratios explicites + `"auto"` (`16:9` en `2K` = `2048×1152`) |
| `output_format` | `enum` | `"png"`, `"jpeg"` | `"png"` | Utiliser `"png"` pour la transparence (`background: "transparent"`) |
| `background` | `enum` | `"auto"`, `"transparent"`, `"opaque"` | `"auto"` | `"transparent"` requiert `output_format: "png"` |
| `n` | `integer` (range) | `1` uniquement (`1–1`) | `1` | Rejette `n > 1` |
| `input_references` | `array` (range) | `0` à `10` images | `0` | Facturé en supplément à `$0,008` par image d'entrée |
| `response_format` | `enum` | `"b64_json"`, `"url"` | `"b64_json"` | URL signée 24 h (fallback `b64_json` sous ZDR) |

**Paramètres non supportés :** `quality`, `output_compression`, `stream`, `markup`, `frame_count`, `frame_duration_ms`, `image_edit_details`.

### Options passthrough (`provider.options.seed`)

| Clé passthrough | Type | Description |
| --- | --- | --- |
| `layer_decomposition` | `boolean` | Active la décomposition de l'image en calques PNG transparents séparés + arrière-plan propre. *(Incompatible avec `POST /api/v1/images/jobs`, utiliser `POST /api/v1/images`.)* |
| `layer_decomposition_options` | `object` | Options de décomposition, notamment `{ max_images?: number }` (plafond du nombre de calques retournés). |

> **Watermark :** aucun paramètre `watermark` n'est exposé sur OpenRouter ; les endpoints Seedream désactivent par défaut le filigrane (`watermark: false` côté upstream).

### Constantes et types TypeScript (prêts pour MCP)

```ts
import type {
  InputImageReference,
  OpenRouterImageRequestBase,
  ResponseFormat,
} from "./openrouter-client";

export const SEEDREAM_5_5_ID = "bytedance-seed/seedream-5-5" as const;

export const SEEDREAM_5_5_RESOLUTIONS = ["1K", "1.5K", "2K"] as const;

export const SEEDREAM_5_5_ASPECT_RATIOS = [
  "1:1",
  "1:2",
  "2:1",
  "2:3",
  "3:2",
  "3:4",
  "4:3",
  "4:5",
  "5:4",
  "9:16",
  "16:9",
  "9:19.5",
  "19.5:9",
  "9:20",
  "20:9",
  "9:21",
  "21:9",
  "auto",
] as const;

export const SEEDREAM_5_5_OUTPUT_FORMATS = ["png", "jpeg"] as const;
export const SEEDREAM_5_5_BACKGROUNDS = ["auto", "transparent", "opaque"] as const;

export type Seedream55Resolution = (typeof SEEDREAM_5_5_RESOLUTIONS)[number];
export type Seedream55AspectRatio = (typeof SEEDREAM_5_5_ASPECT_RATIOS)[number];
export type Seedream55OutputFormat = (typeof SEEDREAM_5_5_OUTPUT_FORMATS)[number];
export type Seedream55Background = (typeof SEEDREAM_5_5_BACKGROUNDS)[number];

export interface Seedream55ProviderOptions {
  seed?: {
    /** Décompose l'image en calques PNG transparents (sync POST /api/v1/images uniquement). */
    layer_decomposition?: boolean;
    layer_decomposition_options?: {
      /** Nombre maximal de calques/images à retourner. */
      max_images?: number;
    };
  };
}

export const SEEDREAM_5_5_CONFIG = {
  id: SEEDREAM_5_5_ID,
  datedEndpointSlug: "bytedance-seed/seedream-5-5-20261112",
  providerSlugs: ["seed"] as const,
  resolutions: SEEDREAM_5_5_RESOLUTIONS,
  aspectRatios: SEEDREAM_5_5_ASPECT_RATIOS,
  outputFormats: SEEDREAM_5_5_OUTPUT_FORMATS,
  backgrounds: SEEDREAM_5_5_BACKGROUNDS,
  supportsQuality: false,
  supportsTransparency: true,
  supportsStreaming: false,
  supportsMultiTurnEditState: false,
  supportsLayerDecomposition: true,
  n: { min: 1, max: 1, default: 1 },
  inputReferences: { min: 0, max: 10 },
  nativePixelBounds: {
    minSize: "1280x720",
    maxSize: "2880x2880",
  },
  passthroughParameters: [
    "layer_decomposition",
    "layer_decomposition_options",
  ] as const,
  pricing: {
    unit: "image" as const,
    standardOutputUsd: 0.02,
    highResOutputUsd: 0.035,
    ultraHighResOutputUsd: 0.079,
    inputReferenceUsd: 0.008,
  },
} as const;

export interface Seedream55Request
  extends OpenRouterImageRequestBase<typeof SEEDREAM_5_5_ID, Seedream55ProviderOptions> {
  resolution?: Seedream55Resolution;
  aspect_ratio?: Seedream55AspectRatio;
  output_format?: Seedream55OutputFormat;
  background?: Seedream55Background;
  n?: 1;
  /** Jusqu'à 10 images de référence (+$0,008 / image d'entrée). */
  input_references?: InputImageReference[];
  response_format?: ResponseFormat;
}
```

---

## Tarification, performances & benchmarks

- **Facturation par palier + entrée (OpenRouter / provider `seed`) :**
  - Image Output (standard) : **$0,02 / image**
  - High-Resolution Image Output : **$0,035 / image**
  - Ultra-High-Resolution Image Output : **$0,079 / image**
  - **Image Input (`input_references`) : +$0,008 / image de référence** (ex. une génération HR à `$0,035` + 4 références = `$0,035 + 4 × $0,008 = $0,067`).
- **Latence observée sur OpenRouter (1 semaine) :**
  - P50 : **21,9 – 22,2 s** · P75 : **26,7 s** · P90 : **33,8 s** · P95 : **42,7 s** · P99 : **68,3 s**.
  - *Conseil MCP :* utiliser `POST /api/v1/images/jobs` pour les tâches standard non-interactives (sauf si `layer_decomposition: true`, qui impose `POST /api/v1/images`).
- **Disponibilité :** Uptime 3 j **100 %**, Disponibilité inférence **99,21 % – 99,56 %**.
- **Benchmarks :**
  - OpenRouter Image Checks : **61 / 81** (34e sur 68), très fort sur le texte long exact, les 4 langues (latin/japonais/coréen/arabe), l'occlusion, les reflets miroir et le placement produit.
  - Artificial Analysis AA-Image-Editing v2.1 : **1 160 Elo** (~$28 / 1 000 images).

---

## Comment l'appeler (TypeScript — OpenRouter Image API)

### 1. Génération d'un sticker PNG à fond transparent

```ts
import {
  generateOpenRouterImage,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  SEEDREAM_5_5_ID,
  type Seedream55Request,
} from "./bytedance-seed-seedream-5-5";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
  title: "image-generation-mcp",
};

const stickerRequest: Seedream55Request = {
  model: SEEDREAM_5_5_ID,
  prompt:
    'Circular die-cut sticker badge with a cozy glowing neon storefront icon and crisp bold text "OpenRouter", clean white sticker border, flat modern vector-style illustration, vibrant high contrast, isolated on a transparent background.',
  resolution: "1.5K",
  aspect_ratio: "1:1",
  output_format: "png",
  background: "transparent",
  n: 1,
  response_format: "url",
};

const { result } = await generateOpenRouterImage(stickerRequest, config);
console.log("Sticker URL:", result.data[0]?.url, "Cost:", result.usage?.cost);
```

### 2. Édition d'image + décomposition en calques (`layer_decomposition`)

```ts
import {
  generateOpenRouterImage,
  localFileToReference,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  SEEDREAM_5_5_ID,
  type Seedream55Request,
} from "./bytedance-seed-seedream-5-5";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
  title: "image-generation-mcp",
};

const posterRef = await localFileToReference("./assets/poster.png");

const decomposeRequest: Seedream55Request = {
  model: SEEDREAM_5_5_ID,
  prompt:
    "Decompose this poster into clean RGBA foreground layers (title typography, main product, badges) and a clean background layer.",
  input_references: [posterRef],
  resolution: "2K",
  output_format: "png",
  response_format: "b64_json", // obligatoire / recommandé pour la décomposition en calques
  provider: {
    options: {
      seed: {
        layer_decomposition: true,
        layer_decomposition_options: {
          max_images: 4,
        },
      },
    },
  },
};

const { result } = await generateOpenRouterImage(decomposeRequest, config);
console.log(`Calques retournés : ${result.data.length}`);
```

---

## Gestion des images de référence & édition

- **Nombre d'images en entrée :** de `0` à `10` images via `input_references`.
- **Impact coût :** contrairement à Muse Image 2 ou FLUX 3.1, chaque image de référence est facturée **`+$0,008`** en entrée. Pensez à limiter les références redondantes dans votre serveur MCP.
- **Format d'entrée :** URL HTTPS multi-GET ou data URL base64 (`png`, `jpeg`).
- **Édition multi-tour :** **stateless** (`image_edit_details` non supporté). Pour des retouches séquentielles, réinjectez la sortie précédente dans `input_references`.
- **Transparence alpha :** support natif via `background: "transparent"` + `output_format: "png"`.
- **Décomposition en calques :** activable via `provider.options.seed.layer_decomposition: true` (et `layer_decomposition_options.max_images`). Ne pas utiliser `POST /api/v1/images/jobs` pour la décomposition en calques (OpenRouter renvoie `400 Bad Request` — utilisez `POST /api/v1/images`).

---

## Guide de prompting, cas d'usage & forces/limites

### Bonnes pratiques de prompting
- **Stickers, icônes et détourages :** combinez `background: "transparent"`, `output_format: "png"` et des termes explicites dans le prompt (*« isolated on a transparent background, clean silhouette »*).
- **Texte multilingue :** excelle sur les textes exacts en anglais, CJK (chinois/japonais/coréen) et arabe ; entourez le texte exact de guillemets doubles.
- **Résolution 1.5K vs 1K :** lorsque le budget le permet, `1.5K` offre un net gain de finesse par rapport à `1K` sur les détails typographiques.

### Cas d'usage recommandés
- Génération d'assets détourés (stickers, badges, packshots PNG transparents).
- **Décomposition d'une image existante en calques RGBA** pour réintégration dans Figma, Photoshop ou un moteur 2D.
- Édition de scènes éditoriales (changement d'ambiance, de saison, placement de produit) avec conservation du texte existant.
- Formats mobiles verticaux étendus (`9:19.5`, `9:20`, `9:21`).

### Forces et limites
- **Forces :** transparence PNG native, décomposition en calques unique sur ce segment de prix, 17 ratios incluant les écrans smartphones modernes (`9:19.5`, `9:20`, `9:21`), jusqu'à 10 références, bonne gestion du texte multilingue.
- **Limites :** `n` limité à `1`, pas de `4K` (plafonné à `2K`), latence P50 modérée (~22 s), surcoût explicite par image d'entrée (`+$0,008`/réf), pas de streaming SSE ni de multi-tour chiffré, et un peu moins précis que Sunburst ou Muse Image 2 sur les scènes complexes de comptage ou de suppression sélective d'objets proches.

---

## Liens de référence officiels

- Page modèle OpenRouter : https://openrouter.ai/bytedance-seed/seedream-5-5
- Spécification machine OpenRouter (`llms.txt`) : https://openrouter.ai/bytedance-seed/seedream-5-5/llms.txt
- Endpoints & capacités OpenRouter (JSON) : https://openrouter.ai/api/v1/images/models/bytedance-seed/seedream-5-5-20261112/endpoints
- Documentation OpenRouter Image API : https://openrouter.ai/docs/guides/overview/multimodal/image-generation
- Documentation constructeur BytePlus ModelArk (Seedream 5.5) : https://docs.byteplus.com/en/docs/modelark/seedream-5-5

# Black Forest Labs: FLUX 3.1 Image (`black-forest-labs/flux-3-1-image`)

> Retour à l'index comparatif et au guide commun : [README.md](./README.md)

## Carte d'identité

| Champ | Valeur |
| --- | --- |
| **Slug OpenRouter** | `black-forest-labs/flux-3-1-image` |
| **Nom complet** | Black Forest Labs: FLUX 3.1 Image |
| **Éditeur** | Black Forest Labs (BFL) |
| **Provider(s) OpenRouter** | Black Forest Labs (`provider_slug`: `black-forest-labs`, mono-provider) |
| **Date de sortie** | 3 décembre 2026 |
| **Endpoint Image API** | `POST https://openrouter.ai/api/v1/images` |
| **Discovery endpoints** | `GET https://openrouter.ai/api/v1/images/models/black-forest-labs/flux-3-1-image-20261203/endpoints` |
| **EU in-region routing** | Non disponible actuellement |
| **Positionnement** | Le modèle le **plus rapide du panel** (P50 **~5,8 s**) avec le **contrôle spatial le plus avancé** : **masques peints (`mask`)**, **mise en page/édition par boîtes englobantes (`bounding_boxes`, 1 à 32 boîtes)**, 6 paliers jusqu'à **4K (16 MP)**, double mode vitesse/qualité (`low` / `high`) et ancrage web (`grounding`). |

---

## Constantes définies & schéma de paramètres

### Tableau des paramètres supportés (`POST /api/v1/images`)

| Paramètre | Type | Valeurs / Bornes acceptées | Défaut | Notes |
| --- | --- | --- | --- | --- |
| `model` | `string` (requis) | `"black-forest-labs/flux-3-1-image"` | — | Slug exact OpenRouter |
| `prompt` | `string` (requis) | Texte libre (min. 1 car., contexte ~47K tokens) | — | Référence les images via `image 1`, `image 2`… et les boîtes via `<box_id>` |
| `resolution` | `enum` | `"1K"`, `"1.5K"`, `"2K"`, `"2.5K"`, `"3.5K"`, `"4K"` | `"1K"` *(sur OpenRouter ; 1 MP à 16 MP)* | Correspondance MP : `1K`=1MP, `1.5K`=2MP, `2K`=4MP, `2.5K`=8MP, `3.5K`=12MP, `4K`=16MP (ex. `5333×3000` en `16:9`) |
| `aspect_ratio` | `enum` | `"21:9"`, `"2:1"`, `"16:9"`, `"3:2"`, `"7:5"`, `"4:3"`, `"5:4"`, `"1:1"`, `"4:5"`, `"3:4"`, `"5:7"`, `"2:3"`, `"9:16"`, `"1:2"`, `"9:21"`, `"auto"` | `"auto"` (ex. `1360×768` en 1K `16:9`) | 15 ratios explicites + `"auto"` |
| `quality` | `enum` | `"low"`, `"high"` **uniquement** | `"high"` | **`"low"` = mode Fast**, **`"high"` = mode Quality**. **Toute autre valeur (`"auto"`, `"medium"`, `"max"`, etc.) renvoie une erreur `HTTP 400` !** |
| `output_format` | `enum` | `"jpeg"`, `"png"` | `"jpeg"` | Pas de `webp`, `gif` ni `svg` |
| `n` | `integer` (range) | `1` uniquement (`1–1`) | `1` | Rejette `n > 1` |
| `input_references` | `array` (range) | `0` à `10` images *(max `9` lorsqu'un `mask` est fourni)* | `0` | Max 20 Mo par image ; inclus dans le forfait (aucun surcoût) |
| `response_format` | `enum` | `"b64_json"`, `"url"` | `"b64_json"` | URL signée valable 24 h (fallback `b64_json` sous ZDR) |

> **Pièges HTTP 400 critiques sur OpenRouter :**
> 1. Ne passez **jamais** `size: "WIDTHxHEIGHT"` explicite (la famille FLUX 3 sur OpenRouter rejette `size` en pixels avec **`HTTP 400`** ; utilisez exclusivement `resolution` + `aspect_ratio`).
> 2. Ne passez **jamais** `quality: "auto"` ou `quality: "medium"` : seules `"low"` et `"high"` sont acceptées (**`HTTP 400`** sinon).

### Options passthrough (`provider.options["black-forest-labs"]`)

| Clé passthrough | Type | Valeurs / Format | Défaut | Description |
| --- | --- | --- | --- | --- |
| `safety_tolerance` | `integer` | `0` à `4` *(0 = le plus strict, 4 = le plus permissif)* | `2` | Seuil de modération Black Forest Labs *(certaines opérations d'édition peuvent plafonner plus bas)* |
| `grounding` | `string` | `"off"` \| `"auto"` \| `"force"` | `"off"` | Recherche web de références réelles (monuments, espèces, objets nommés). `"auto"` laisse le modèle décider ; `"force"` tente toujours une recherche (fallback gracieux). Aucun surcoût. |
| `mask` | `string` | URL HTTPS ou data URL base64 (OpenRouter convertit automatiquement en base64 brut) | — | Masque noir et blanc au **même ratio que `input_references[0]`** : zones **blanches** modifiées, zones **noires** préservées intactes. Réduit la limite d'`input_references` à 9. |
| `bounding_boxes` | `array` (1–32 objets) | Coordonnées normalisées `[y_min, x_min, y_max, x_max]` entre `0` et `1` | — | Placement précis d'éléments/textes en génération (`id`, `desc`, `bbox`) ou édition ciblée par boîte (`from`: `"ref_image_0"` \| `"target"`, `src_bbox`, `tgt_bbox` ou `null` pour supprimer). |
| `version` | `string` | Version explicite BFL (optionnel) | — | Épingle une révision spécifique du modèle côté Black Forest Labs si nécessaire. |

### Constantes et types TypeScript (prêts pour MCP)

```ts
import type {
  InputImageReference,
  OpenRouterImageRequestBase,
  ResponseFormat,
} from "./openrouter-client";

export const FLUX_3_1_IMAGE_ID = "black-forest-labs/flux-3-1-image" as const;

export const FLUX_3_1_IMAGE_RESOLUTIONS = [
  "1K",
  "1.5K",
  "2K",
  "2.5K",
  "3.5K",
  "4K",
] as const;

export const FLUX_3_1_IMAGE_ASPECT_RATIOS = [
  "21:9",
  "2:1",
  "16:9",
  "3:2",
  "7:5",
  "4:3",
  "5:4",
  "1:1",
  "4:5",
  "3:4",
  "5:7",
  "2:3",
  "9:16",
  "1:2",
  "9:21",
  "auto",
] as const;

export const FLUX_3_1_IMAGE_OUTPUT_FORMATS = ["jpeg", "png"] as const;

/** ATTENTION : seules "low" (fast) et "high" (quality) sont acceptées (400 sinon). */
export const FLUX_3_1_IMAGE_QUALITIES = ["low", "high"] as const;

export const FLUX_3_1_IMAGE_GROUNDING_MODES = ["off", "auto", "force"] as const;

export type Flux31ImageResolution = (typeof FLUX_3_1_IMAGE_RESOLUTIONS)[number];
export type Flux31ImageAspectRatio = (typeof FLUX_3_1_IMAGE_ASPECT_RATIOS)[number];
export type Flux31ImageOutputFormat = (typeof FLUX_3_1_IMAGE_OUTPUT_FORMATS)[number];
export type Flux31ImageQuality = (typeof FLUX_3_1_IMAGE_QUALITIES)[number];
export type Flux31ImageGrounding = (typeof FLUX_3_1_IMAGE_GROUNDING_MODES)[number];

/** Coordonnées normalisées [y_min, x_min, y_max, x_max] entre 0 et 1 (origine en haut à gauche). */
export type NormalizedBBox = [yMin: number, xMin: number, yMax: number, xMax: number];

export interface Flux31LayoutBoundingBox {
  /** Identifiant référencé dans le prompt sous la forme <id>, ex. <title_1>. */
  id: string;
  desc: string;
  bbox: NormalizedBBox;
}

export interface Flux31EditBoundingBox {
  id?: string;
  desc?: string;
  /** "ref_image_0" (garder/déplacer/supprimer) ou "target" (ajouter/remplacer). */
  from: `ref_image_${number}` | "target";
  src_bbox?: NormalizedBBox;
  /** null pour supprimer l'objet de src_bbox et reconstruire le fond. */
  tgt_bbox?: NormalizedBBox | null;
}

export type Flux31BoundingBox = Flux31LayoutBoundingBox | Flux31EditBoundingBox;

export interface Flux31ImageProviderOptions {
  "black-forest-labs"?: {
    /** 0 (strictest) à 4 (permissif), défaut 2. */
    safety_tolerance?: 0 | 1 | 2 | 3 | 4;
    /** Recherche web de références réelles : "off" (défaut), "auto" ou "force". */
    grounding?: Flux31ImageGrounding;
    /** Masque N&B (blanc = éditer, noir = conserver), même ratio que input_references[0]. */
    mask?: string;
    /** 1 à 32 boîtes englobantes pour mise en page ou édition structurée. */
    bounding_boxes?: Flux31BoundingBox[];
    version?: string;
  };
}

export const FLUX_3_1_IMAGE_CONFIG = {
  id: FLUX_3_1_IMAGE_ID,
  datedEndpointSlug: "black-forest-labs/flux-3-1-image-20261203",
  providerSlugs: ["black-forest-labs"] as const,
  resolutions: FLUX_3_1_IMAGE_RESOLUTIONS,
  megapixelsByResolution: {
    "1K": 1,
    "1.5K": 2,
    "2K": 4,
    "2.5K": 8,
    "3.5K": 12,
    "4K": 16,
  },
  aspectRatios: FLUX_3_1_IMAGE_ASPECT_RATIOS,
  outputFormats: FLUX_3_1_IMAGE_OUTPUT_FORMATS,
  qualities: FLUX_3_1_IMAGE_QUALITIES,
  defaultQuality: "high" as const,
  defaultResolution: "1K" as const,
  rejectsExplicitPixelSize: true,
  supportsTransparency: false,
  supportsStreaming: false,
  supportsMultiTurnEditState: false,
  supportsMask: true,
  supportsBoundingBoxes: { min: 1, max: 32 },
  n: { min: 1, max: 1, default: 1 },
  inputReferences: { min: 0, max: 10, maxWithMask: 9, maxFileSizeMb: 20 },
  safetyTolerance: { min: 0, max: 4, default: 2 },
  passthroughParameters: [
    "safety_tolerance",
    "grounding",
    "version",
    "bounding_boxes",
    "mask",
  ] as const,
  /** Tarifs forfaitaires par image (USD) — références, masques, boxes et grounding inclus ($0). */
  pricingPerImageUsd: {
    /** Tarif catalogue standard (hors promo lancement -25 % jusqu'au 31/12/2026). */
    standard: {
      low: { "1K": 0.015, "1.5K": 0.024, "2K": 0.04, "2.5K": 0.066, "3.5K": 0.089, "4K": 0.11 },
      high: { "1K": 0.03, "1.5K": 0.042, "2K": 0.06, "2.5K": 0.13, "3.5K": 0.203, "4K": 0.28 },
    },
    /** Tarif promotionnel -25 % actif sur OpenRouter fin décembre 2026. */
    promo25Off: {
      low: { "1K": 0.01125, "1.5K": 0.018, "2K": 0.03, "2.5K": 0.0495, "3.5K": 0.06675, "4K": 0.0825 },
      high: { "1K": 0.0225, "1.5K": 0.0315, "2K": 0.045, "2.5K": 0.0975, "3.5K": 0.15225, "4K": 0.21 },
    },
  },
} as const;

export interface Flux31ImageRequest
  extends OpenRouterImageRequestBase<
    typeof FLUX_3_1_IMAGE_ID,
    Flux31ImageProviderOptions
  > {
  resolution?: Flux31ImageResolution;
  aspect_ratio?: Flux31ImageAspectRatio;
  output_format?: Flux31ImageOutputFormat;
  /** Uniquement "low" (fast) ou "high" (quality, défaut). */
  quality?: Flux31ImageQuality;
  n?: 1;
  /** 0 à 10 références (0 à 9 si mask est fourni). */
  input_references?: InputImageReference[];
  response_format?: ResponseFormat;
}
```

---

## Tarification, performances & benchmarks

- **Facturation forfaitaire par image (mode × résolution) — références, masques, `bounding_boxes` et `grounding` inclus ($0 de surcoût) :**

| Palier (`resolution`) | Mégapixels | `quality: "low"` (Fast) — Promo -25 % *(Normal)* | `quality: "high"` (Quality, défaut) — Promo -25 % *(Normal)* |
| --- | --- | --- | --- |
| **`1K`** *(défaut)* | 1 MP | **$0,01125** *($0,015)* | **$0,0225** *($0,030)* |
| **`1.5K`** | 2 MP | **$0,018** *($0,024)* | **$0,0315** *($0,042)* |
| **`2K`** | 4 MP | **$0,030** *($0,040)* | **$0,045** *($0,060)* |
| **`2.5K`** | 8 MP | **$0,0495** *($0,066)* | **$0,0975** *($0,130)* |
| **`3.5K`** | 12 MP | **$0,06675** *($0,089)* | **$0,15225** *($0,203)* |
| **`4K`** | 16 MP | **$0,0825** *($0,110)* | **$0,210** *($0,280)* |

> *Note :* la remise de lancement de 25 % s'applique jusqu'au 31 décembre 2026 ; vérifiez toujours `GET /api/v1/images/models/black-forest-labs/flux-3-1-image-20261203/endpoints` pour le tarif actif à date.

- **Latence observée sur OpenRouter (1 semaine) :**
  - P50 : **5,8 s** · P75 : **7,2 s** · P90 : **9,2 s** · P95 : **11,0 s** · P99 : **19,6 s** (**le plus rapide du panel**, ~18 s en 4K `5333×3000`).
- **Disponibilité :** Uptime 3 j **100 %**, Disponibilité inférence **99,87 %**.
- **Benchmarks :**
  - OpenRouter Image Checks : **60 / 81** (27e sur 68 en checks, **6e le plus rapide**, **8e le moins cher** ; 1er ex æquo sur texte long exact, parapluies fermés, occlusion, miroir et placement produit).

---

## Comment l'appeler (TypeScript — OpenRouter Image API)

### 1. Génération 4K avec `grounding: "force"` et mise en page `bounding_boxes`

```ts
import {
  generateOpenRouterImage,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  FLUX_3_1_IMAGE_ID,
  type Flux31ImageRequest,
} from "./black-forest-labs-flux-3-1-image";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
  title: "image-generation-mcp",
};

const posterRequest: Flux31ImageRequest = {
  model: FLUX_3_1_IMAGE_ID,
  prompt:
    'Exhibition poster on warm bone cotton paper with bold Swiss serif headline "MONOLITH" <title_1> above a fluted terracotta architectural arch <arch_1> and crisp exhibition dates "OCT 12 — DEC 20" <footer_1>.',
  resolution: "2K",
  aspect_ratio: "3:4",
  quality: "high",
  output_format: "png",
  n: 1,
  response_format: "url",
  provider: {
    options: {
      "black-forest-labs": {
        safety_tolerance: 2,
        grounding: "off",
        bounding_boxes: [
          { id: "title_1", desc: 'Bold headline "MONOLITH"', bbox: [0.06, 0.08, 0.22, 0.92] },
          { id: "arch_1", desc: "Fluted terracotta arch", bbox: [0.26, 0.2, 0.78, 0.8] },
          { id: "footer_1", desc: 'Exhibition dates "OCT 12 — DEC 20"', bbox: [0.84, 0.08, 0.93, 0.92] },
        ],
      },
    },
  },
};

const { result } = await generateOpenRouterImage(posterRequest, config);
console.log("Poster URL:", result.data[0]?.url, "Cost:", result.usage?.cost);
```

### 2. Inpainting / édition locale par masque peint (`mask`)

```ts
import {
  generateOpenRouterImage,
  localFileToReference,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  FLUX_3_1_IMAGE_ID,
  type Flux31ImageRequest,
} from "./black-forest-labs-flux-3-1-image";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
};

const sourcePhoto = await localFileToReference("./assets/living-room.jpg");
const maskRef = await localFileToReference("./assets/sofa-mask-bw.png");
const fabricRef = await localFileToReference("./assets/olive-velvet-swatch.jpg");

const maskedEditRequest: Flux31ImageRequest = {
  model: FLUX_3_1_IMAGE_ID,
  prompt:
    "Replace the sofa inside the masked region of image 1 with a tufted mid-century sofa upholstered in the olive velvet fabric from image 2. Match the room lighting and floor shadows seamlessly.",
  // Max 9 références quand un mask est fourni ; le mask s'applique toujours à input_references[0]
  input_references: [sourcePhoto, fabricRef],
  resolution: "2K",
  aspect_ratio: "16:9",
  quality: "high",
  output_format: "png",
  response_format: "url",
  provider: {
    options: {
      "black-forest-labs": {
        mask: maskRef.image_url.url, // OpenRouter normalise la data URL vers base64 brut pour BFL
        safety_tolerance: 2,
      },
    },
  },
};

const { result } = await generateOpenRouterImage(maskedEditRequest, config);
console.log("Edited URL:", result.data[0]?.url);
```

---

## Gestion des images de référence & édition

- **Nombre d'images en entrée :** jusqu'à **`10`** références (ou **`9`** lorsqu'un `mask` est joint), jusqu'à **20 Mo** par image (URL HTTPS ou data URL base64), **sans surcoût tarifaire**.
- **Rôle spécial de `input_references[0]` (`image 1`) :** c'est sur `image 1` que s'appliquent le `mask` et les coordonnées `from: "ref_image_0"` des `bounding_boxes`.
- **Masque peint (`provider.options["black-forest-labs"].mask`) :** image noir et blanc au **même ratio d'aspect que `input_references[0]`** — le **blanc** autorise la modification, le **noir** verrouille les pixels d'origine. OpenRouter normalise automatiquement une `data:image/...;base64,...` en base64 brut avant envoi à BFL.
- **Édition boîte par boîte (`bounding_boxes`, 1 à 32 boîtes) :** coordonnées normalisées `[y_min, x_min, y_max, x_max]` entre `0` et `1` :
  - **Conserver :** `{ from: "ref_image_0", src_bbox, tgt_bbox: src_bbox }`
  - **Déplacer / redimensionner :** `{ from: "ref_image_0", src_bbox, tgt_bbox: newBox }`
  - **Ajouter / remplacer :** `{ from: "target", desc: "...", tgt_bbox }`
  - **Supprimer + reconstruire le fond :** `{ from: "ref_image_0", src_bbox, tgt_bbox: null }`
- **Édition multi-tour :** **stateless** (`image_edit_details` non supporté) ; réinjectez la sortie en `input_references[0]` pour le tour suivant.
- **Transparence :** pas de paramètre `background: "transparent"` (sorties `jpeg` ou `png` opaques).

---

## Guide de prompting, cas d'usage & forces/limites

### Bonnes pratiques de prompting
- **Itérer en `low` / `1K` puis finaliser en `high` / `2K`–`4K` :** le mode `quality: "low"` à `1K` (~$0,011–$0,015 en ~4–6 s) est parfait pour valider le cadrage et la lumière avant de passer en `quality: "high"` pour la typographie fine, les textures 4K et les scènes multi-références.
- **Utiliser `grounding: "auto"` ou `"force"` pour les sujets réels :** indispensable pour les monuments, espèces botaniques/animales, véhicules ou événements précis afin d'éviter toute hallucination visuelle.
- **Balises `<id>` avec `bounding_boxes` :** nommez chaque boîte (`<title_1>`, `<arch_1>`) directement dans la phrase du prompt pour ancrer la sémantique à sa géométrie.
- **Style photographique et matière :** FLUX 3.1 réagit particulièrement bien aux descriptions de matières physiques, d'optiques (*medium-format film*, *macro studio*) et d'éclairage naturel.

### Cas d'usage recommandés
- **Génération ultra-rapide et pipelines temps réel / haut volume** (P50 ~5,8 s, dès $0,01125 en `low`/1K).
- **Mises en page graphiques et retouches contrôlées géométriquement** (masques d'inpainting + `bounding_boxes` pour déplacer/redimensionner/supprimer au pixel près).
- **Rendus 4K ultra-détaillés (16 MP)** : photographie macro, architecture, planches naturalistes, affiches haute résolution.
- **Sujets réels ancrés sur le web** via `grounding`.

### Forces et limites
- **Forces :** **le plus rapide** du comparatif (P50 ~5,8 s), 6 paliers jusqu'à 4K (16 MP), double mode `low`/`high` très clair, boîte à outils spatiale inégalée (`mask` + 32 `bounding_boxes`), `grounding` web gratuit, 10 références incluses sans surcoût, excellente disponibilité (99,87 %).
- **Limites :** pas de fond transparent natif (`background` non supporté), `size` explicite rejeté (`400`) sur OpenRouter, `quality` strictement limitée à `"low" | "high"` (`400` sinon), `n` limité à `1`, pas de multi-tour chiffré ni de streaming SSE, et moins performant que Muse Image 2 / Nano Banana 3 / MAI-Image-2.7 sur les scripts non latins complexes (CJK/arabe simultanés) ou la suppression d'objets sans masque.

---

## Liens de référence officiels

- Page modèle OpenRouter : https://openrouter.ai/black-forest-labs/flux-3-1-image
- Spécification machine OpenRouter (`llms.txt`) : https://openrouter.ai/black-forest-labs/flux-3-1-image/llms.txt
- Endpoints & capacités OpenRouter (JSON) : https://openrouter.ai/api/v1/images/models/black-forest-labs/flux-3-1-image-20261203/endpoints
- Documentation OpenRouter Image API : https://openrouter.ai/docs/guides/overview/multimodal/image-generation
- Documentation officielle Black Forest Labs — FLUX 3.1 Image : https://docs.bfl.ai/flux_3_1/flux31_image_overview
- Guide Édition & Masques BFL : https://docs.bfl.ai/flux_3_1/flux31_image_edit
- Guide Bounding Boxes BFL : https://docs.bfl.ai/flux_3_1/flux31_image_bounding_boxes
- Tarifs officiels Black Forest Labs : https://docs.bfl.ai/quick_start/pricing

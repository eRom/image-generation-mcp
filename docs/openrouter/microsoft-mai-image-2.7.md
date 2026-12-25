# Microsoft AI: MAI-Image-2.7 (`microsoft/mai-image-2.7`)

> Retour à l'index comparatif et au guide commun : [README.md](./README.md)

## Carte d'identité

| Champ | Valeur |
| --- | --- |
| **Slug OpenRouter** | `microsoft/mai-image-2.7` *(variante rapide/économique : `microsoft/mai-image-2.7-flash`)* |
| **Nom complet** | Microsoft AI: MAI-Image-2.7 |
| **Éditeur** | Microsoft AI |
| **Provider(s) OpenRouter** | Azure (`provider_slug`: `azure`, mono-provider) |
| **Date de sortie** | 17 novembre 2026 *(version Foundry `2026-11-02`)* |
| **Endpoint Image API** | `POST https://openrouter.ai/api/v1/images` |
| **Discovery endpoints** | `GET https://openrouter.ai/api/v1/images/models/microsoft/mai-image-2.7-20261117/endpoints` |
| **EU in-region routing** | Non disponible actuellement |
| **Positionnement** | Palier précision de la famille MAI-Image-2.7 : **#1 en édition d'image sur Artificial Analysis (1 215 Elo)** pour **~1/5e du coût** de GPT Image 2.6 Sunburst `max`, avec fond transparent natif, rendu design-ready et ancrage web Bing (`web_grounding`). |

---

## Constantes définies & schéma de paramètres

### Tableau des paramètres supportés (`POST /api/v1/images`)

| Paramètre | Type | Valeurs / Bornes acceptées | Défaut | Notes |
| --- | --- | --- | --- | --- |
| `model` | `string` (requis) | `"microsoft/mai-image-2.7"` | — | Slug exact OpenRouter |
| `prompt` | `string` (requis) | Texte libre (min. 1 car., contexte ~4K tokens) | — | Garder des prompts concis et structurés |
| `aspect_ratio` | `enum` | `"1:1"`, `"4:3"`, `"3:4"`, `"16:9"`, `"9:16"`, `"3:2"`, `"2:3"`, `"auto"` | `"auto"` (par défaut `1024×1024` sans sizing) | `16:9` donne typiquement `1360×768` ; `"auto"` laisse le modèle choisir le cadrage adapté au prompt |
| `background` | `enum` | `"opaque"`, `"transparent"` | `"opaque"` | Sortie PNG native avec vrai fond transparent en `"transparent"` *(note : `"auto"` n'est pas listé dans l'enum OpenRouter pour ce modèle)* |
| `n` | `integer` (range) | `1` uniquement (`1–1`) | `1` | Rejette `n > 1` |
| `input_references` | `array` (range) | `0` à `5` images | `0` | Combine jusqu'à 5 images (personnes, produits, styles, décors) |
| `response_format` | `enum` | `"b64_json"`, `"url"` | `"b64_json"` | URL signée 24 h (fallback `b64_json` sous ZDR) |

> **Comportement de `size` :** l'API MAI accepte une taille explicite `WxH` qui est automatiquement bornée aux limites du modèle (jusqu'à `2048×2048`), mais OpenRouter expose officiellement `aspect_ratio` comme seul paramètre de dimensionnement pour `microsoft/mai-image-2.7`. `resolution` n'est pas exposé.

**Paramètres non supportés :** `resolution`, `quality`, `output_format` (sortie PNG native), `output_compression`, `stream`, `markup`, `frame_count`, `frame_duration_ms`, `image_edit_details`.

### Options passthrough (`provider.options.azure`)

| Clé passthrough | Type | Défaut | Description |
| --- | --- | --- | --- |
| `web_grounding` | `boolean` | `false` | Autorise Azure/MAI à effectuer une recherche web Bing avant génération pour ancrer des sujets réels, monuments, produits ou faits actuels. |

### Constantes et types TypeScript (prêts pour MCP)

```ts
import type {
  InputImageReference,
  OpenRouterImageRequestBase,
  ResponseFormat,
} from "./openrouter-client";

export const MAI_IMAGE_2_7_ID = "microsoft/mai-image-2.7" as const;

export const MAI_IMAGE_2_7_ASPECT_RATIOS = [
  "1:1",
  "4:3",
  "3:4",
  "16:9",
  "9:16",
  "3:2",
  "2:3",
  "auto",
] as const;

export const MAI_IMAGE_2_7_BACKGROUNDS = ["opaque", "transparent"] as const;

export type MaiImage27AspectRatio = (typeof MAI_IMAGE_2_7_ASPECT_RATIOS)[number];
export type MaiImage27Background = (typeof MAI_IMAGE_2_7_BACKGROUNDS)[number];

export interface MaiImage27ProviderOptions {
  azure?: {
    /** Active l'ancrage par recherche web Bing avant génération. */
    web_grounding?: boolean;
  };
}

export const MAI_IMAGE_2_7_CONFIG = {
  id: MAI_IMAGE_2_7_ID,
  flashSiblingId: "microsoft/mai-image-2.7-flash" as const,
  datedEndpointSlug: "microsoft/mai-image-2.7-20261117",
  providerSlugs: ["azure"] as const,
  aspectRatios: MAI_IMAGE_2_7_ASPECT_RATIOS,
  backgrounds: MAI_IMAGE_2_7_BACKGROUNDS,
  contextWindowTokens: 4096,
  supportsResolutionTier: false,
  supportsQuality: false,
  supportsTransparency: true,
  supportsStreaming: false,
  supportsMultiTurnEditState: false,
  n: { min: 1, max: 1, default: 1 },
  inputReferences: { min: 0, max: 5 },
  passthroughParameters: ["web_grounding"] as const,
  pricingPerMillionTokensUsd: {
    textInput: 5.0,
    imageInput: 8.0,
    imageOutput: 34.0,
  },
  estimatedCostPerImageUsd: {
    textToImage1024: 0.035,
    singleReferenceEdit: 0.043,
    fourReferenceComposite: 0.066,
  },
} as const;

export interface MaiImage27Request
  extends OpenRouterImageRequestBase<
    typeof MAI_IMAGE_2_7_ID,
    MaiImage27ProviderOptions
  > {
  aspect_ratio?: MaiImage27AspectRatio;
  background?: MaiImage27Background;
  n?: 1;
  /** De 0 à 5 images de référence. */
  input_references?: InputImageReference[];
  response_format?: ResponseFormat;
}
```

---

## Tarification, performances & benchmarks

- **Facturation aux tokens (Azure) :**
  - Text Input : **$5,00 / 1M tokens**
  - Image Input : **$8,00 / 1M tokens**
  - Image Output : **$34,00 / 1M tokens**
- **Coûts réels constatés par image sur OpenRouter :**
  - Génération Text-to-Image standard (`1024×1024` ou `1360×768`) : **~$0,035 / image** (~$34,80 / 1 000 images)
  - Édition avec 1 image de référence : **~$0,041 – $0,043 / image**
  - Composition avec 4 images de référence : **~$0,066 / image**
  - *(Note : pour du haut débit économique, `microsoft/mai-image-2.7-flash` descend à ~$0,010 / image.)*
- **Latence observée sur OpenRouter (1 semaine) :**
  - P50 : **23,6 – 24,3 s** · P75 : **26,1 s** · P90 : **28,3 s** · P95 : **30,4 s** · P99 : **37,5 s** *(variance très faible et prévisible !)*.
- **Disponibilité :** Uptime 3 j **100 %**, Disponibilité inférence **99,93 %**.
- **Benchmarks :**
  - **#1 Artificial Analysis AA-Image-Editing v2.1 : 1 215 Elo** (devant GPT Image 2.6 Sunburst `max` à 1 211 Elo, pour ~1/6e du prix au palier max).
  - Design Arena : **1 399 Elo** en Image Generation (**Top 11 %**) et **1 344 Elo** en Image Editing (Top 15 %).
  - OpenRouter Image Checks : **65 / 81** (14e sur 68), 1er ex æquo sur la typographie longue exacte, les 4 langues, l'occlusion, le miroir, la suppression d'objet/personne (avec ombres et reflets) et le placement produit.

---

## Comment l'appeler (TypeScript — OpenRouter Image API)

### 1. Génération avec ancrage web (`web_grounding`) et transparence

```ts
import {
  generateOpenRouterImage,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  MAI_IMAGE_2_7_ID,
  type MaiImage27Request,
} from "./microsoft-mai-image-2.7";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
  title: "image-generation-mcp",
};

const request: MaiImage27Request = {
  model: MAI_IMAGE_2_7_ID,
  prompt:
    "Clean studio packshot of a quilted terracotta-orange nylon daypack isolated on a pure transparent background, crisp stitching, soft studio top-left key light, ready for e-commerce.",
  aspect_ratio: "1:1",
  background: "transparent",
  n: 1,
  response_format: "url",
  provider: {
    options: {
      azure: {
        web_grounding: false, // passer à true pour un monument, une espèce ou un produit réel précis
      },
    },
  },
};

const { result } = await generateOpenRouterImage(request, config);
console.log("PNG transparent URL:", result.data[0]?.url, "Cost:", result.usage?.cost);
```

### 2. Combinaison de scènes et de sujets multi-références (jusqu'à 5 images)

```ts
import {
  generateOpenRouterImage,
  localFileToReference,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  MAI_IMAGE_2_7_ID,
  type MaiImage27Request,
} from "./microsoft-mai-image-2.7";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
};

const cafePhoto = await localFileToReference("./assets/cafe-dusk.png");
const dogPhoto = await localFileToReference("./assets/dog-portrait.png");

const combineRequest: MaiImage27Request = {
  model: MAI_IMAGE_2_7_ID,
  prompt:
    "A close-up portrait of the dog from photo 2 at dusk, framed from the chest up, sitting on the wet sidewalk directly in front of the cafe from photo 1, right next to the parked bicycle. Camera at the dog's eye level, warm window light catching its fur and eyes, cool blue dusk sky. Keep the dog's exact face, fur coloring, and collar.",
  input_references: [cafePhoto, dogPhoto],
  aspect_ratio: "16:9",
  background: "opaque",
  n: 1,
  response_format: "url",
};

const { result } = await generateOpenRouterImage(combineRequest, config);
console.log("Composite URL:", result.data[0]?.url);
```

---

## Gestion des images de référence & édition

- **Nombre d'images en entrée :** de `0` à **`5`** images dans `input_references` (le plafond le plus bas du panel, mais suffisant pour la majorité des workflows produit/scène/personnage/style).
- **Convention de référencement dans le prompt :** désignez simplement les images par leur ordre (`photo 1`, `photo 2`, ou `the first image`, `the second image`) en précisant explicitement les attributs à préserver (visage, texture, logo, cadrage) et ceux à adapter (éclairage ambiant, reflets).
- **Édition itérative :** bien que l'API soit **stateless** (`image_edit_details` non supporté), MAI-Image-2.7 a été spécifiquement entraîné pour préserver la cohérence visuelle à travers des éditions successives (ex. déclinaisons de couleurs et de matières sur un même packshot e-commerce sans dérive géométrique).
- **Transparence alpha native :** supportée via `background: "transparent"` (sortie PNG RGBA prête à l'emploi pour logos, icônes, stickers et packshots).
- **Contexte texte limité (4K tokens) :** évitez les prompts excessivement longs ; gardez des instructions directes et denses.

---

## Guide de prompting, cas d'usage & forces/limites

### Bonnes pratiques de prompting
- **Éditions de matières et de coloris (SKU e-commerce) :** MAI-Image-2.7 excelle à modifier une seule propriété (ex. *« change nylon to corduroy, change orange to burgundy »*) tout en préservant l'éclairage, les plis et la typographie du logo.
- **Photographie éditoriale et typographie d'affiche :** décrivez le procédé graphique ou photographique (*« screenprinted poster »*, *« 35mm flash photo »*, *« editorial architectural photograph »*) et mettez les textes exacts entre guillemets.
- **Activer `web_grounding: true` uniquement quand nécessaire :** utile pour des lieux réels, architectures connues ou objets spécifiques ; laissez-le désactivé par défaut pour des créations purement fictives ou des retouches de photos fournies.

### Cas d'usage recommandés
- **Édition de précision au meilleur rapport qualité/prix** (catalogue produit, déclinaisons SKU, retouche photo, changement de texte sur affiche).
- **Visuels design-ready sur fond transparent** (packshots, logos, stickers, illustrations vectorielles propres).
- Composition jusqu'à 5 images avec intégration lumineuse très réaliste.

### Forces et limites
- **Forces :** #1 en Elo d'édition Artificial Analysis (1 215 Elo) pour ~$0,035/image, latence très régulière (P50 ~24 s, P99 ~37 s), transparence PNG native, `web_grounding` Bing, excellente préservation des détails en retouche localisée, très bon rendu typographique multilingue, disponibilité 99,93 %.
- **Limites :** limité à **5 images de référence** (vs 10 à 16 chez les concurrents), pas de sélection de palier `2K`/`4K`/`8K` ni de choix `jpeg`/`webp`, seulement 7 ratios fixes + `auto` (pas de `21:9` ni de `4:5`), `n` limité à `1`, pas de multi-tour chiffré ni de masques/bounding boxes, fenêtre de prompt de 4K tokens.

---

## Liens de référence officiels

- Page modèle OpenRouter : https://openrouter.ai/microsoft/mai-image-2.7
- Spécification machine OpenRouter (`llms.txt`) : https://openrouter.ai/microsoft/mai-image-2.7/llms.txt
- Endpoints & capacités OpenRouter (JSON) : https://openrouter.ai/api/v1/images/models/microsoft/mai-image-2.7-20261117/endpoints
- Documentation OpenRouter Image API : https://openrouter.ai/docs/guides/overview/multimodal/image-generation
- Annonce & benchmarks officiels Microsoft AI : https://microsoft.ai/news/introducing-mai-image-2-7/
- Page modèle Microsoft AI : https://microsoft.ai/models/mai-image-2-7/
- Documentation Microsoft Foundry (MAI Image) : https://learn.microsoft.com/en-us/azure/foundry/foundry-models/how-to/use-foundry-models-mai-image

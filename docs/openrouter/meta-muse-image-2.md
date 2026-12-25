# Meta: Muse Image 2 (`meta/muse-image-2`)

> Retour à l'index comparatif et au guide commun : [README.md](./README.md)

## Carte d'identité

| Champ | Valeur |
| --- | --- |
| **Slug OpenRouter** | `meta/muse-image-2` |
| **Nom complet** | Meta: Muse Image 2 (`muse-image-2.0` côté Meta) |
| **Éditeur** | Meta AI |
| **Provider(s) OpenRouter** | Meta (`provider_slug`: `meta`, mono-provider) |
| **Date de sortie** | 16 décembre 2026 |
| **Endpoint Image API** | `POST https://openrouter.ai/api/v1/images` |
| **Discovery endpoints** | `GET https://openrouter.ai/api/v1/images/models/meta/muse-image-2-20261216/endpoints` |
| **EU in-region routing** | Non disponible actuellement |
| **Rétention des données** | Zero Data Retention (ZDR) couvert nativement côté Meta |
| **Positionnement** | Meilleur rapport qualité/vitesse/prix du catalogue : forfait unique **$0,01/image**, génération en ~10 s, et édition multi-références ultra-fiable jusqu'à 10 images. |

---

## Constantes définies & schéma de paramètres

### Tableau des paramètres supportés (`POST /api/v1/images`)

| Paramètre | Type | Valeurs / Bornes acceptées | Défaut | Notes |
| --- | --- | --- | --- | --- |
| `model` | `string` (requis) | `"meta/muse-image-2"` | — | Slug exact OpenRouter |
| `prompt` | `string` (requis) | Texte libre (min. 1 car.) | — | Supporte les références nommées `@Image1` … `@Image10` |
| `resolution` | `enum` | `"512"`, `"768"`, `"1K"`, `"1.5K"`, `"2K"`, `"2.5K"`, `"3.5K"`, `"4K"` | Choix modèle (~2,6 MP) | Dimensions exactes résolues par Meta selon le ratio |
| `aspect_ratio` | `enum` | `"1:1"`, `"1:2"`, `"1:3"`, `"1:4"`, `"2:1"`, `"2:3"`, `"3:1"`, `"2.35:1"`, `"3:2"`, `"3:4"`, `"4:1"`, `"4:3"`, `"4:5"`, `"5:2"`, `"5:4"`, `"5:7"`, `"7:5"`, `"9:16"`, `"16:9"`, `"9:19.5"`, `"19.5:9"`, `"9:20"`, `"20:9"`, `"9:21"`, `"21:9"` | Choix modèle (ex. `1920×1280`) | `16:9` seul donne `2048×1152` ; plage Meta de `1:4` à `4:1` |
| `size` | `boolean` (supporté) | Tier (`"2K"`) ou `"WxH"` (ex. `"1536x1024"`) | — | Via OpenRouter, `size` explicite est interprété principalement comme ratio (Muse choisit les pixels ; plage native Meta : 262 144 à 4 608 000 px, ratio `1:4`–`4:1`) |
| `output_format` | `enum` | `"png"`, `"jpeg"`, `"webp"` | `"webp"` (côté Meta) | Pas de support `gif` ni `svg` |
| `n` | `integer` (range) | `1` à `10` | `1` | Permet de générer jusqu'à 10 variations en un seul appel |
| `input_references` | `array` (range) | `0` à `10` images | `0` | URL HTTPS multi-GET ou data URL base64 |
| `response_format` | `enum` | `"b64_json"`, `"url"` | `"b64_json"` | URL signée valable 24 h (fallback `b64_json` sous ZDR) |

**Paramètres non supportés :** `quality`, `background` (pas de transparence alpha native), `output_compression`, `stream`, `markup`, `frame_count`, `frame_duration_ms`, `image_edit_details`.

**Options passthrough (`provider.options`) :** aucune clé passthrough exposée sur OpenRouter pour `meta/muse-image-2`.

### Constantes et types TypeScript (prêts pour MCP)

```ts
import type {
  InputImageReference,
  OpenRouterImageRequestBase,
  ResponseFormat,
} from "./openrouter-client"; // socle commun défini dans README.md

export const META_MUSE_IMAGE_2_ID = "meta/muse-image-2" as const;

export const META_MUSE_IMAGE_2_RESOLUTIONS = [
  "512",
  "768",
  "1K",
  "1.5K",
  "2K",
  "2.5K",
  "3.5K",
  "4K",
] as const;

export const META_MUSE_IMAGE_2_ASPECT_RATIOS = [
  "1:1",
  "1:2",
  "1:3",
  "1:4",
  "2:1",
  "2:3",
  "3:1",
  "2.35:1",
  "3:2",
  "3:4",
  "4:1",
  "4:3",
  "4:5",
  "5:2",
  "5:4",
  "5:7",
  "7:5",
  "9:16",
  "16:9",
  "9:19.5",
  "19.5:9",
  "9:20",
  "20:9",
  "9:21",
  "21:9",
] as const;

export const META_MUSE_IMAGE_2_OUTPUT_FORMATS = ["png", "jpeg", "webp"] as const;

export type MetaMuseImage2Resolution = (typeof META_MUSE_IMAGE_2_RESOLUTIONS)[number];
export type MetaMuseImage2AspectRatio = (typeof META_MUSE_IMAGE_2_ASPECT_RATIOS)[number];
export type MetaMuseImage2OutputFormat = (typeof META_MUSE_IMAGE_2_OUTPUT_FORMATS)[number];

export const META_MUSE_IMAGE_2_CONFIG = {
  id: META_MUSE_IMAGE_2_ID,
  datedEndpointSlug: "meta/muse-image-2-20261216",
  providerSlugs: ["meta"] as const,
  resolutions: META_MUSE_IMAGE_2_RESOLUTIONS,
  aspectRatios: META_MUSE_IMAGE_2_ASPECT_RATIOS,
  outputFormats: META_MUSE_IMAGE_2_OUTPUT_FORMATS,
  supportsSizeShorthand: true,
  supportsQuality: false,
  supportsTransparency: false,
  supportsStreaming: false,
  supportsMultiTurnEditState: false,
  n: { min: 1, max: 10, default: 1 },
  inputReferences: { min: 0, max: 10 },
  nativePixelBounds: {
    minTotalPixels: 262_144, // 512x512
    maxTotalPixels: 4_608_000, // ~2144x2144 ou 2848x1600 en 16:9
    minRatio: "1:4",
    maxRatio: "4:1",
  },
  passthroughParameters: [] as const,
  pricing: {
    unit: "image" as const,
    outputImageUsd: 0.01,
    inputReferenceUsd: 0,
  },
} as const;

export interface MetaMuseImage2Request
  extends OpenRouterImageRequestBase<typeof META_MUSE_IMAGE_2_ID, Record<string, never>> {
  resolution?: MetaMuseImage2Resolution;
  aspect_ratio?: MetaMuseImage2AspectRatio;
  /** Attention : ne pas combiner une taille pixels explicite avec un aspect_ratio différent (HTTP 400). */
  size?: MetaMuseImage2Resolution | `${number}x${number}`;
  output_format?: MetaMuseImage2OutputFormat;
  /** Entre 1 et 10 images par appel. */
  n?: number;
  /** Jusqu'à 10 images de référence. */
  input_references?: InputImageReference[];
  response_format?: ResponseFormat;
}
```

---

## Tarification, performances & benchmarks

- **Facturation :** **$0,01 / image générée** (forfait plat, indépendant de la résolution, de la longueur du prompt et du nombre d'images de référence).
- **Coût pour un batch de `n: 4` :** `$0,04` au total.
- **Latence observée sur OpenRouter (1 semaine) :**
  - P50 : **9,6 – 10,5 s** · P75 : **12,8 s** · P90 : **16,1 s** · P95 : **18,8 s** · P99 : **31,6 s**.
- **Disponibilité :** Uptime 3 j **100 %**, Disponibilité inférence **99,43 % – 99,87 %**.
- **Benchmarks :**
  - OpenRouter Image Checks : **68 / 81** (8e sur 68 en précision, **5e le moins cher**, **9e le plus rapide**).
  - Excellent en suppression d'objets/personnes (ombres + reflets), placement de produits, textes exacts longs et signalétique multilingue (latin, japonais, coréen, arabe).

---

## Comment l'appeler (TypeScript — OpenRouter Image API)

### 1. Génération Text-to-Image (plusieurs variations)

```ts
import {
  generateOpenRouterImage,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  META_MUSE_IMAGE_2_ID,
  type MetaMuseImage2Request,
} from "./meta-muse-image-2";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
  title: "image-generation-mcp",
};

const request: MetaMuseImage2Request = {
  model: META_MUSE_IMAGE_2_ID,
  prompt:
    'A retro travel poster of Lisbon at dusk, warm terracotta rooftops, yellow tram climbing a steep cobbled street, with the words "Lisboa" in bold serif type.',
  aspect_ratio: "2:3",
  resolution: "2K",
  output_format: "webp",
  n: 2,
  response_format: "url",
  user: "hashed-end-user-id", // recommandé en production (mapping safety_identifier)
};

const { result, generationId } = await generateOpenRouterImage(request, config);
console.log("Generation ID:", generationId, "Cost USD:", result.usage?.cost);

for (const [idx, img] of result.data.entries()) {
  if (img.url) {
    console.log(`Image #${idx + 1} URL (expire à ${result.expires_at}):`, img.url);
  } else if (img.b64_json) {
    console.log(`Image #${idx + 1} base64 (${img.media_type}): ${img.b64_json.length} chars`);
  }
}
```

### 2. Combinaison & édition multi-références avec `@Image1`, `@Image2`

```ts
import {
  generateOpenRouterImage,
  localFileToReference,
  type OpenRouterClientConfig,
} from "./openrouter-client";
import {
  META_MUSE_IMAGE_2_ID,
  type MetaMuseImage2Request,
} from "./meta-muse-image-2";

const config: OpenRouterClientConfig = {
  apiKey: process.env.OPENROUTER_API_KEY!,
  title: "image-generation-mcp",
};

const portraitRef = await localFileToReference("./assets/portrait.png");
const jacketRef = await localFileToReference("./assets/jacket.png");
const cafeRef = {
  type: "image_url" as const,
  image_url: { url: "https://example.com/cafe-interior.webp" },
};

const editRequest: MetaMuseImage2Request = {
  model: META_MUSE_IMAGE_2_ID,
  prompt:
    "The woman from @Image1 wearing the rust-orange canvas jacket from @Image2, seated at the wooden table in the sunlit café from @Image3. Preserve her face, hair, and the jacket fabric and stitching exactly. Soft natural afternoon light, 50mm lens.",
  input_references: [portraitRef, jacketRef, cafeRef],
  aspect_ratio: "16:9",
  output_format: "png",
  response_format: "url",
};

const { result } = await generateOpenRouterImage(editRequest, config);
console.log(result.data[0]?.url ?? "Returned inline base64");
```

---

## Gestion des images de référence & édition

- **Nombre d'images en entrée :** de `0` à `10` entrées dans `input_references`.
- **Format d'entrée :** URL HTTPS accessible en multi-GET ou data URL base64 (`data:image/png;base64,...`, `jpeg`, `webp`).
- **Convention de nommage dans le prompt :** Muse Image 2 reconnaît nativement les balises **`@Image1`**, **`@Image2`**, …, **`@Image10`** correspondant à l'ordre du tableau `input_references` (index 0 → `@Image1`). Mentionner explicitement le rôle de chaque référence améliore fortement la fidélité.
- **Édition multi-tour :** le modèle est **stateless** (`image_edit_details` non supporté). Pour raffiner une image en plusieurs étapes, renvoyez simplement l'image générée au tour précédent comme `@Image1` dans `input_references` avec la nouvelle consigne ciblée.
- **Dimensions en édition :** lorsqu'une seule image source est envoyée sans `aspect_ratio` ni `size`, Muse Image 2 conserve généralement le ratio de l'image source à taille équivalente ou supérieure.
- **Transparence & masques :** pas de canal alpha natif (`background: "transparent"` non supporté) et pas de paramètre `mask` dédié — les éditions localisées se pilotent uniquement en langage naturel.
- **Modération :** les célébrités A-list, personnalités politiques nationales et personnages protégés de grands studios sont bloqués (`HTTP 400`, `content_policy_violation`).

---

## Guide de prompting, cas d'usage & forces/limites

### Bonnes pratiques de prompting
- **Texte dans l'image :** placez toujours la chaîne exacte entre guillemets doubles (`"Lisboa"`), en précisant le style typographique et l'emplacement.
- **Éditions chirurgicales :** énoncez ce qui change **et** ce qui doit rester strictement identique (*« Remove only the person in the yellow coat, including their shadow and reflection; keep everything else unchanged »*).
- **Cohérence de série / vidéo :** idéal pour créer des *character sheets*, des décors et des premières images clés (keyframes 16:9) à réinjecter dans un pipeline vidéo ou multi-scènes.

### Cas d'usage recommandés
- Pipelines à haut volume ou budget serré ($0,01/image quel que soit le nombre de références).
- Variations publicitaires / e-commerce (placement produit fidèle, changements de décor/lumière).
- Prototypage rapide en lot (`n: 4` à `n: 10` en une requête).
- Retouche photo en langage naturel (suppression d'objets/personnes, changement de saison/heure).

### Forces et limites
- **Forces :** tarif imbattable ($0,01), très rapide (~10 s), 25 ratios supportés, jusqu'à 10 références avec syntaxe `@ImageN`, `n` jusqu'à 10, ZDR natif, très forte fidélité sur les éditions multi-références et la typographie multilingue.
- **Limites :** pas de fond transparent natif (`background`), pas de masque binaire ni d'annotations `markup`, pas de `image_edit_details` multi-tour, pas de streaming SSE, non disponible en EU in-region routing, et un peu moins fiable que GPT Image 2.6 sur les consignes contre-intuitives extrêmes (ex. zèbre sans rayures) ou le contrôle de comptage complexe.

---

## Liens de référence officiels

- Page modèle OpenRouter : https://openrouter.ai/meta/muse-image-2
- Spécification machine OpenRouter (`llms.txt`) : https://openrouter.ai/meta/muse-image-2/llms.txt
- Endpoints & capacités OpenRouter (JSON) : https://openrouter.ai/api/v1/images/models/meta/muse-image-2-20261216/endpoints
- Documentation OpenRouter Image API : https://openrouter.ai/docs/guides/overview/multimodal/image-generation
- Documentation constructeur Meta Model API (Muse Image 2) : https://dev.meta.ai/docs/muse-image
- Présentation produit Meta Muse Image 2 : https://dev.meta.ai/models/muse-image

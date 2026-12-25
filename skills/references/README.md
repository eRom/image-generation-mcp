# Références OpenRouter Image API — Modèles de génération & d'édition d'images

Ce dossier regroupe les fiches de référence techniques pour appeler **7 modèles de génération et d'édition d'images** via l'**API dédiée OpenRouter Images** (`POST https://openrouter.ai/api/v1/images`), avec des constantes typées et des exemples **TypeScript** prêts à être intégrés dans le serveur MCP `image-generation-mcp`.

> **Date de référence des spécifications et tarifs :** décembre 2026. Les tarifs et paramètres disponibles par provider peuvent évoluer ; utilisez les endpoints de découverte (`GET /api/v1/images/models` et `/endpoints`) pour vérifier les valeurs en temps réel au démarrage ou en cache.

---

## Index des fiches modèles

| Modèle | Slug OpenRouter | Fiche de référence |
| --- | --- | --- |
| **Meta: Muse Image 2** | `meta/muse-image-2` | [meta-muse-image-2.md](./meta-muse-image-2.md) |
| **ByteDance Seed: Seedream 5.5** | `bytedance-seed/seedream-5-5` | [bytedance-seed-seedream-5-5.md](./bytedance-seed-seedream-5-5.md) |
| **OpenAI: GPT Image 2.6 Sunburst** | `openai/gpt-image-2.6-sunburst` | [openai-gpt-image-2.6-sunburst.md](./openai-gpt-image-2.6-sunburst.md) |
| **OpenAI: GPT Image 2.6 Flare** | `openai/gpt-image-2.6-flare` | [openai-gpt-image-2.6-flare.md](./openai-gpt-image-2.6-flare.md) |
| **Google: Nano Banana 3** | `google/gemini-nano-banana-3` | [google-gemini-nano-banana-3.md](./google-gemini-nano-banana-3.md) |
| **Microsoft AI: MAI-Image-2.7** | `microsoft/mai-image-2.7` | [microsoft-mai-image-2.7.md](./microsoft-mai-image-2.7.md) |
| **Black Forest Labs: FLUX 3.1 Image** | `black-forest-labs/flux-3-1-image` | [black-forest-labs-flux-3-1-image.md](./black-forest-labs-flux-3-1-image.md) |

---

## Tableau comparatif global

| Critère | Muse Image 2 | Seedream 5.5 | GPT Image 2.6 Sunburst | GPT Image 2.6 Flare | Nano Banana 3 | MAI-Image-2.7 | FLUX 3.1 Image |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Slug** | `meta/muse-image-2` | `bytedance-seed/seedream-5-5` | `openai/gpt-image-2.6-sunburst` | `openai/gpt-image-2.6-flare` | `google/gemini-nano-banana-3` | `microsoft/mai-image-2.7` | `black-forest-labs/flux-3-1-image` |
| **Provider(s)** | Meta (`meta`) | Seed (`seed`) | OpenAI (`openai`) | OpenAI (`openai`) | Google AI Studio (`google-ai-studio`), Google Vertex (`google-vertex`) | Azure (`azure`) | Black Forest Labs (`black-forest-labs`) |
| **Date de sortie** | 16 déc. 2026 | 12 nov. 2026 | 4 nov. 2026 | 4 nov. 2026 | 8 déc. 2026 | 17 nov. 2026 | 3 déc. 2026 |
| **Contrôle taille** | `resolution`, `aspect_ratio`, `size` | `resolution`, `aspect_ratio` | `aspect_ratio`, `size` (`WxH`, ×16) | `aspect_ratio`, `size` (`WxH`, ×16) | `resolution`, `aspect_ratio` | `aspect_ratio` | `resolution`, `aspect_ratio` |
| **Résolutions (`resolution`)** | `512`, `768`, `1K`, `1.5K`, `2K`, `2.5K`, `3.5K`, `4K` | `1K`, `1.5K`, `2K` | *(ignoré — utiliser `size`)* | *(ignoré — utiliser `size`)* | `1K`, `2K`, `4K`, `8K` | *(non exposé — ~1K/2K via ratio)* | `1K`, `1.5K`, `2K`, `2.5K`, `3.5K`, `4K` |
| **Ratios (`aspect_ratio`)** | 25 ratios (`1:4` à `4:1`, `21:9`, etc.) | 17 ratios + `auto` (`1:2` à `21:9`) | 14 ratios + `auto` (`1:3` à `3:1`, `21:9`) | 14 ratios + `auto` (`1:3` à `3:1`, `21:9`) | 14 ratios (`1:8` à `8:1`, `21:9`) | 7 ratios + `auto` (`1:1` à `16:9`) | 15 ratios + `auto` (`21:9` à `9:21`) |
| **Formats (`output_format`)** | `png`, `jpeg`, `webp` | `png`, `jpeg` | `png`, `jpeg`, `webp`, `gif` | `png`, `jpeg`, `webp`, `gif` | PNG natif (alpha inclus) | PNG natif (alpha inclus) | `jpeg`, `png` |
| **Qualité (`quality`)** | Non | Non | `auto`, `low`, `medium`, `high`, `xhigh`, `max` | `auto`, `low`, `medium`, `high`, `xhigh`, `max` | Non | Non | `low` (fast), `high` (quality, défaut) |
| **Transparence (`background`)** | Non | `auto`, `transparent`, `opaque` | `auto`, `transparent`, `opaque` | `auto`, `transparent`, `opaque` | `auto`, `transparent`, `opaque` | `opaque`, `transparent` | Non |
| **Nb images / appel (`n`)** | `1–10` | `1` | `1–10` | `1–10` | `1` | `1` | `1` |
| **Références max (`input_references`)** | `0–10` | `0–10` | `0–16` | `0–16` | `0–14` | `0–5` | `0–10` (`0–9` avec masque) |
| **Édition multi-tour (`image_edit_details`)** | Non (stateless) | Non (stateless) | Oui (`openai-images-v1`) | Oui (`openai-images-v1`) | Oui (`google-gemini-v1`) | Non (stateless) | Non (stateless) |
| **Streaming SSE (`stream`)** | Non | Non | Oui *(final event uniquement)* | Oui *(final event uniquement)* | Non | Non | Non |
| **Options passthrough (`provider.options`)** | Aucune | `seed`: `layer_decomposition`, `layer_decomposition_options` | `openai`: `moderation`, `complexity` | `openai`: `moderation`, `complexity` | `google-ai-studio`: `cachedContent` | `azure`: `web_grounding` | `black-forest-labs`: `safety_tolerance`, `grounding`, `version`, `bounding_boxes`, `mask` |
| **Spécialités édition / sortie** | Tags `@Image1..10`, ZDR natif, ultra économique | Décomposition en calques PNG transparents | `markup` PNG, GIF animé (`2–16` frames), `complexity` | Même boîte à outils que Sunburst, ~3.7× plus rapide | 8K natif, alpha natif, calques/segmentation, failover 2 providers | Précision d'édition #1 qualité/prix, `web_grounding` | Masques peints, `bounding_boxes` (1–32), `grounding`, 4K 16 MP |
| **Latence médiane P50** | **~10,5 s** | ~22,2 s | ~33,3 s | **~9,0 s** | ~13,3 s (AI Studio) / ~18,6 s (Vertex) | ~23,6 s | **~5,8 s** |
| **Score Checks OpenRouter** | 68/81 (8e) | 61/81 (34e) | 68/81 (6e) | 66/81 (9e) | 69/81 (11e) | 65/81 (14e) | 60/81 (27e) |
| **EU in-region routing** | Non | Non | Non | Non | Non | Non | Non |

---

## Comparatif détaillé des coûts (USD)

OpenRouter facture **sans marge** sur le tarif du provider (pay-as-you-go). Deux modèles de facturation coexistent parmi ces 7 modèles : **forfait par image** (Meta, Seedream, FLUX 3.1) et **facturation aux tokens** (OpenAI, Google, Microsoft). Les requêtes échouées (`502` / modérées upstream) ne sont pas facturées.

| Modèle | Unité de facturation | Tarif affiché OpenRouter | Coût typique par image (1K / standard) | Coût haute résolution / haute qualité | Surcoût images de référence |
| --- | --- | --- | --- | --- | --- |
| **Muse Image 2** | Forfait / image | **$0,01 / image** | **$0,010** | **$0,010** (forfait unique) | Inclus ($0) |
| **FLUX 3.1 Image** | Forfait / image (mode × résolution) | **dès $0,01125 / image** *(promo -25 % jusqu'au 31/12/2026 ; tarif normal dès $0,015)* | **$0,01125** (`low`/1K) / **$0,0225** (`high`/1K) *(normal : $0,015 / $0,030)* | **$0,0825** (`low`/4K) / **$0,210** (`high`/4K) *(normal : $0,110 / $0,280)* | Inclus ($0) |
| **Seedream 5.5** | Forfait / image + entrée | **$0,02 / image** (1K/1.5K), **$0,035** (HR), **$0,079** (UHR) | **$0,020 – $0,035** | **$0,035 – $0,079** | **+$0,008 / image** d'entrée |
| **MAI-Image-2.7** | Tokens | Texte in `$5/M`, Image in `$8/M`, Image out `$34/M` | **~$0,035** *(~1 024 tokens out)* | **~$0,04 – $0,07** (avec références) | $8/M tokens image (~$0,006–$0,008/réf) |
| **Nano Banana 3** | Tokens | Input `$1,50/M`, Output texte `$7,50/M`, **Image out `$30/M`** | **$0,0336** (1K, 1 120 tok) | **$0,0504** (2K) · **$0,113** (4K) · **$0,3402** (8K) | $1,50/M tokens (très faible) |
| **GPT Image 2.6 Flare** | Tokens | Texte in `$5/M`, Image in `$8/M`, Cache read `$2/M`, Cache write `$10/M`, **Image out `$30/M`** | **~$0,025 – $0,053** (`low`/`medium`) | **~$0,13 – $0,21** (`high`/`max` ou 1536×864+) | $8/M tokens image |
| **GPT Image 2.6 Sunburst** | Tokens | Texte in `$5/M`, Image in `$8/M`, Cache read `$2/M`, Cache write `$10/M`, **Image out `$30/M`** | **~$0,025 – $0,053** (`low`/`medium`) | **~$0,13 – $0,21** (`high`/`max` ou 1536×864+) | $8/M tokens image |

> **Variantes `:batch` :** OpenAI (`openai/gpt-image-2.6-sunburst:batch`, `openai/gpt-image-2.6-flare:batch`) et Google (`google/gemini-nano-banana-3:batch`) disposent de variantes batch à **-50 %** via la Batch API OpenRouter (`/v1/images/generations` dans les lots).

---

## Guide de sélection rapide (routage MCP)

- **Budget minimal / prototypage massif / excellente édition multi-réf** → `meta/muse-image-2` ($0,01 fixe, ~10 s, 10 réf., `n` jusqu'à 10)
- **Vitesse extrême + contrôle géométrique (masques, bounding boxes, 4K)** → `black-forest-labs/flux-3-1-image` (~5,8 s, `quality: "low"` à $0,01125–$0,015, masques + 32 `bounding_boxes` + `grounding`)
- **Détail maximal, typographie dense, édition guidée par annotations (`markup`), GIF animé** → `openai/gpt-image-2.6-sunburst` (jusqu'à 16 réf., multi-tour, `complexity`, `markup`, `gif`)
- **Même richesse fonctionnelle que Sunburst en mode interactif rapide** → `openai/gpt-image-2.6-flare` (~9 s vs ~33 s)
- **Ultra-haute résolution 8K, transparence alpha native (sprites/assets jeu), failover 2 providers** → `google/gemini-nano-banana-3` (1K→8K, 14 réf., multi-tour, AI Studio + Vertex)
- **Meilleur rapport qualité/prix en édition précise design-ready + ancrage web** → `microsoft/mai-image-2.7` (#1 Elo édition Artificial Analysis à ~$0,035/img, transparence native, `web_grounding`)
- **Décomposition automatique en calques PNG transparents + édition multi-réf abordable** → `bytedance-seed/seedream-5-5` (`layer_decomposition`, transparence native, 10 réf.)

---

## Guide commun OpenRouter Image API (`/api/v1/images`)

### 1. Endpoints disponibles

Tous les modèles de ce référentiel utilisent l'API dédiée **OpenRouter Images** :

| Méthode & Route | Rôle |
| --- | --- |
| `POST https://openrouter.ai/api/v1/images` | Génère ou édite une image (synchrone ou SSE si `stream: true`). |
| `POST https://openrouter.ai/api/v1/images/generations` | Alias 100 % compatible OpenAI de `POST /api/v1/images` (même payload et même réponse). |
| `POST https://openrouter.ai/api/v1/images/jobs` | Soumet un job asynchrone (`202 Accepted` + `polling_url`). Recommandé pour les appels longs (ex. Sunburst `high`/`max`, Nano Banana 3 en 4K/8K, Seedream, MAI-Image-2.7). |
| `GET https://openrouter.ai/api/v1/images/jobs/{jobId}` | Interroge l'état d'un job asynchrone (`pending` → `in_progress` → `completed` / `failed`). |
| `GET https://openrouter.ai/api/v1/images/models` | Découverte dynamique du catalogue image et des `supported_parameters`. |
| `GET https://openrouter.ai/api/v1/images/models/{author}/{slug}/endpoints` | Capacités définitives, `allowed_passthrough_parameters` et grilles tarifaires par provider pour un modèle donné. |

### 2. Authentification et en-têtes HTTP

**En-têtes de requête :**
- `Authorization: Bearer <OPENROUTER_API_KEY>` *(requis)*
- `Content-Type: application/json` *(requis)*
- `HTTP-Referer: <URL de votre app>` *(optionnel — attribution sur OpenRouter)*
- `X-Title: <Nom de votre serveur MCP>` *(optionnel — attribution sur OpenRouter)*

**En-têtes de réponse utiles (observabilité / debug) :**
- `X-Generation-Id` : identifiant unique de génération OpenRouter.
- `X-Provider-Name` : provider upstream ayant effectivement traité la requête.

### 3. Comportement des champs communs

- **`response_format`** :
  - `"b64_json"` *(défaut si omis)* : retourne les octets de l'image encodés en base64 dans `data[i].b64_json`.
  - `"url"` : stocke l'image chez OpenRouter et retourne une URL signée temporaire dans `data[i].url` (valide **24 heures**, horodatage Unix dans `expires_at`). **Toujours prévoir un fallback vers `b64_json`** : OpenRouter retombe automatiquement sur `b64_json` en cas de streaming, de ZDR (`provider.zdr: true` ou réglages compte/guardrails) ou d'indisponibilité du stockage.
  - Les URL signées sont des *bearer links* (téléchargeables sans clé API jusqu'à `expires_at`) : traitez-les comme des secrets.
- **`input_references`** (Image-to-Image / Édition) :
  - Tableau d'objets `{ type: "image_url", image_url: { url: string } }`.
  - `url` accepte soit une **URL HTTP(S) publique**, soit une **data URL base64** (`data:image/png;base64,...`).
  - **Attention aux URL à usage unique :** OpenRouter peut effectuer un premier `GET` partiel pour inspecter les dimensions avant que le provider ne télécharge l'image. Les liens présignés à lecture unique risquent d'expirer : privilégiez une URL multi-GET ou une data URL base64.
  - **Pas de paramètre `bbox` sur `input_references` :** le placement spatial passe par le `prompt`, par `markup` (OpenAI 2.6) ou par `provider.options["black-forest-labs"].bounding_boxes` (FLUX 3.1).
- **`resolution`, `aspect_ratio` et `size`** :
  - Ne combinez jamais une `size` en pixels explicites (`"2048x1152"`) avec un `aspect_ratio` ou une `resolution` contradictoire (erreur `400`).
  - Vérifiez la fiche de chaque modèle : `resolution` est **ignoré** par OpenAI GPT Image 2.6 (qui attend `size` en pixels) et `size` explicite est **rejeté (`400`)** sur FLUX 3.1 via OpenRouter.
- **`image_edit_details`** (édition multi-tour) :
  - Limité à **1 élément** maximum dans la requête.
  - Renvoyez **tel quel** l'objet `data[i].image_edit_details` de la réponse précédente, accompagné de l'image générée dans `input_references`.
  - Formats supportés : `"openai-images-v1"` (OpenAI GPT Image) et `"google-gemini-v1"` (Gemini Nano Banana — **l'image portant l'état doit être placée en index `0` de `input_references`**).
- **Jobs asynchrones (`POST /api/v1/images/jobs`)** :
  - Retournent **toujours** des URL signées (`urls[]` + `expires_at`).
  - Échouent avec `400 Bad Request` si `stream: true`, si ZDR est actif (`provider.zdr: true` ou compte ZDR), si la décomposition en calques est demandée, ou si le stockage d'URL n'est pas activé sur le compte.
  - Limite de taille du corps de requête plus stricte que `POST /api/v1/images` (évitez les gros payloads base64 inline dans `/images/jobs`, préférez des URL HTTPS).
- **Routage provider (`provider`)** :
  - `only`: liste blanche de `provider_tag` (ex. `["google-ai-studio"]`).
  - `order`: ordre de préférence des providers.
  - `ignore`: liste noire de providers.
  - `sort`: `"price" | "throughput" | "latency"`.
  - `allow_fallbacks`: `false` pour bloquer le failover automatique.
  - `zdr`: `true` pour exiger Zero Data Retention.
  - `data_collection`: `"allow" | "deny"`.
  - `options`: `{ [provider_slug]: Record<string, unknown> }` (les clés hors `allowed_passthrough_parameters` sont silencieusement ignorées).
- **Codes d'erreur HTTP** :
  - `400` : paramètres invalides, combo `size`/`aspect_ratio` incompatible, ou violation de modération.
  - `401` : clé API manquante ou invalide.
  - `402` : crédits insuffisants (ou budget en cours de réservation dépassé).
  - `403` : limite de dépense atteinte, clé désactivée ou accès bloqué.
  - `404` : modèle inconnu ou aucun provider éligible (ex. filtre `provider.zdr` trop strict).
  - `413` : payload trop volumineux (réduire ou héberger les images de référence).
  - `429` : rate limit dépassé (appliquer un backoff exponentiel).
  - `500` / `502` / `524` / `529` : erreur ou timeout provider (les générations échouées ne sont pas facturées).

---

## Socle TypeScript commun (`openrouter-client.ts`, prêt pour un serveur MCP)

Ce module de base (`openrouter-client.ts`) est importé dans les constantes et exemples TypeScript de chacune des 7 fiches modèles.

```ts
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

export const OPENROUTER_IMAGES_API = {
  BASE_URL: "https://openrouter.ai/api/v1",
  GENERATE_URL: "https://openrouter.ai/api/v1/images",
  OPENAI_ALIAS_URL: "https://openrouter.ai/api/v1/images/generations",
  JOBS_URL: "https://openrouter.ai/api/v1/images/jobs",
  MODELS_URL: "https://openrouter.ai/api/v1/images/models",
  endpointsUrl: (author: string, slug: string) =>
    `https://openrouter.ai/api/v1/images/models/${author}/${slug}/endpoints`,
} as const;

export const SUPPORTED_IMAGE_MODELS = [
  "meta/muse-image-2",
  "bytedance-seed/seedream-5-5",
  "openai/gpt-image-2.6-sunburst",
  "openai/gpt-image-2.6-flare",
  "google/gemini-nano-banana-3",
  "microsoft/mai-image-2.7",
  "black-forest-labs/flux-3-1-image",
] as const;

export type SupportedImageModelId = (typeof SUPPORTED_IMAGE_MODELS)[number];

export type ResponseFormat = "url" | "b64_json";

export interface InputImageReference {
  type: "image_url";
  image_url: {
    /** URL HTTP(S) autorisant plusieurs GET, ou data URL base64 (data:image/...;base64,...) */
    url: string;
  };
}

export interface ImageEditDetail {
  type: "image_edit.encrypted";
  format: "openai-images-v1" | "google-gemini-v1";
  data: string;
  id?: string;
}

export interface ProviderRouting<TOptions extends Record<string, unknown> = Record<string, unknown>> {
  only?: string[];
  order?: string[];
  ignore?: string[];
  sort?: "price" | "throughput" | "latency";
  allow_fallbacks?: boolean;
  zdr?: boolean;
  data_collection?: "allow" | "deny";
  options?: TOptions;
}

export interface OpenRouterImageRequestBase<
  TModel extends string = SupportedImageModelId,
  TProviderOptions extends Record<string, unknown> = Record<string, unknown>,
> {
  model: TModel;
  prompt: string;
  response_format?: ResponseFormat;
  input_references?: InputImageReference[];
  image_edit_details?: [ImageEditDetail];
  provider?: ProviderRouting<TProviderOptions>;
  session_id?: string;
  user?: string;
  trace?: {
    trace_id?: string;
    trace_name?: string;
    span_name?: string;
    generation_name?: string;
    parent_span_id?: string;
    [key: string]: unknown;
  };
}

export interface GeneratedImageItem {
  url?: string;
  b64_json?: string;
  media_type?: string;
  image_edit_details?: ImageEditDetail[];
}

export interface OpenRouterImageUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  cost?: number;
}

export interface OpenRouterImageResponse {
  created: number;
  data: GeneratedImageItem[];
  expires_at?: number;
  usage?: OpenRouterImageUsage;
}

export interface OpenRouterImageJobResponse {
  id: string;
  generation_id?: string;
  polling_url: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  urls?: string[];
  expires_at?: number;
  usage?: OpenRouterImageUsage;
  error?: string;
}

export interface OpenRouterClientConfig {
  apiKey: string;
  referer?: string;
  title?: string;
}

function buildHeaders(config: OpenRouterClientConfig): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.apiKey}`,
    "Content-Type": "application/json",
  };
  if (config.referer) headers["HTTP-Referer"] = config.referer;
  if (config.title) headers["X-Title"] = config.title;
  return headers;
}

/** Convertit un fichier image local en InputImageReference (data URL base64). */
export async function localFileToReference(filePath: string): Promise<InputImageReference> {
  const ext = extname(filePath).toLowerCase();
  const mimeByExt: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
  };
  const mime = mimeByExt[ext] ?? "image/png";
  const bytes = await readFile(filePath);
  return {
    type: "image_url",
    image_url: { url: `data:${mime};base64,${bytes.toString("base64")}` },
  };
}

/** Appel synchrone à POST /api/v1/images avec gestion d'erreurs et métadonnées d'en-têtes. */
export async function generateOpenRouterImage<TRequest extends OpenRouterImageRequestBase<string>>(
  payload: TRequest,
  config: OpenRouterClientConfig,
  signal?: AbortSignal,
): Promise<{
  result: OpenRouterImageResponse;
  generationId: string | null;
  providerName: string | null;
}> {
  const response = await fetch(OPENROUTER_IMAGES_API.GENERATE_URL, {
    method: "POST",
    headers: buildHeaders(config),
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    const errBody = (await response.json().catch(() => null)) as {
      error?: { code?: number; message?: string };
    } | null;
    const message = errBody?.error?.message ?? (await response.text().catch(() => ""));
    throw new Error(
      `OpenRouter Images API error (HTTP ${response.status}): ${message || response.statusText}`,
    );
  }

  const result = (await response.json()) as OpenRouterImageResponse;
  return {
    result,
    generationId: response.headers.get("x-generation-id"),
    providerName: response.headers.get("x-provider-name"),
  };
}

/** Soumet un job asynchrone (POST /api/v1/images/jobs) et attend sa complétion. */
export async function runOpenRouterImageJob<TRequest extends OpenRouterImageRequestBase<string>>(
  payload: TRequest,
  config: OpenRouterClientConfig,
  options: { pollIntervalMs?: number; timeoutMs?: number } = {},
): Promise<OpenRouterImageJobResponse> {
  const { pollIntervalMs = 2000, timeoutMs = 180_000 } = options;

  const submitRes = await fetch(OPENROUTER_IMAGES_API.JOBS_URL, {
    method: "POST",
    headers: buildHeaders(config),
    body: JSON.stringify(payload),
  });
  if (!submitRes.ok) {
    throw new Error(`Job submit failed (HTTP ${submitRes.status}): ${await submitRes.text()}`);
  }

  let job = (await submitRes.json()) as OpenRouterImageJobResponse;
  const deadline = Date.now() + timeoutMs;

  while (job.status === "pending" || job.status === "in_progress") {
    if (Date.now() > deadline) {
      throw new Error(`OpenRouter image job ${job.id} timed out after ${timeoutMs}ms`);
    }
    await new Promise((r) => setTimeout(r, pollIntervalMs));
    const pollRes = await fetch(job.polling_url, {
      headers: { Authorization: `Bearer ${config.apiKey}` },
    });
    if (!pollRes.ok) {
      throw new Error(`Job poll failed (HTTP ${pollRes.status}): ${await pollRes.text()}`);
    }
    job = (await pollRes.json()) as OpenRouterImageJobResponse;
  }

  if (job.status === "failed") {
    throw new Error(`OpenRouter image job ${job.id} failed: ${job.error ?? "unknown error"}`);
  }
  return job;
}
```

---

## Liens officiels OpenRouter

- Guide principal Image Generation API : https://openrouter.ai/docs/guides/overview/multimodal/image-generation
- Référence API — Generate an image (`POST /api/v1/images`) : https://openrouter.ai/docs/api/api-reference/images/generate-an-image
- Référence API — Create an image generation job (`POST /api/v1/images/jobs`) : https://openrouter.ai/docs/api/api-reference/images/create-an-image-generation-job
- Référence API — Poll an image generation job (`GET /api/v1/images/jobs/{jobId}`) : https://openrouter.ai/docs/api/api-reference/images/poll-an-image-generation-job
- Référence API — List image models (`GET /api/v1/images/models`) : https://openrouter.ai/docs/api/api-reference/images/list-image-generation-models
- Référence API — List model endpoints (`GET /api/v1/images/models/{author}/{slug}/endpoints`) : https://openrouter.ai/docs/api/api-reference/images/list-endpoints-for-an-image-model
- Tarification & limites de crédits : https://openrouter.ai/docs/api_reference/limits

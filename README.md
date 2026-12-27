# image-generation-mcp

Un serveur MCP distant qui génère et modifie des images depuis Claude (claude.ai, Claude Desktop, Claude Code), via les modèles d'images d'OpenRouter.

- **Génération et édition** : un prompt, et jusqu'à 16 URL d'images de référence selon le modèle.
- **Deux formes de résultat** : des liens signés en pleine taille, valables 24 heures, et des aperçus intégrés à la conversation.
- **MCP Tasks** : la génération tourne en arrière-plan, Claude continue de travailler. `n` va de 1 à 4 dans ce mode.
- **Vos propres photos** : une page privée où les coller depuis le chat, effacées en 2 heures au plus.
- **Aucune clé, aucune base de données** : chaque utilisateur envoie sa propre clé OpenRouter, le serveur n'en garde aucune.

## Déployer

Il faut un compte Cloudflare (l'offre gratuite suffit) et Node 22 ou plus récent.

```bash
npm install
npx wrangler login
npx wrangler r2 bucket create image-generation-drops
npm run deploy
npx wrangler secret put DROP_OWNER
```

`DROP_OWNER` réserve la page de dépôt à votre compte OpenRouter. C'est le champ `creator_user_id` de cette réponse, qui reste le même quand vous changez de clé :

```bash
curl https://openrouter.ai/api/v1/key -H "Authorization: Bearer sk-or-..."
```

Sans `DROP_OWNER`, tout le reste fonctionne et `request_photos` n'est pas proposé.

La commande affiche l'adresse du serveur. L'URL à donner à Claude est `https://image-generation-mcp.<votre-sous-domaine>.workers.dev/mcp`.

## Connecter Claude

Créez une [clé OpenRouter](https://openrouter.ai/settings/keys) dédiée, avec une limite de dépense : chaque image est facturée sur ce compte.

**claude.ai et Claude Desktop** : Paramètres > Connecteurs > Ajouter un connecteur personnalisé. Collez l'URL, choisissez l'authentification par clé d'API, et envoyez-la dans l'en-tête `Authorization`. Un connecteur ajouté sur claude.ai apparaît aussi dans Desktop.

**Claude Code** :

```bash
claude mcp add --transport http image-generation https://image-generation-mcp.<votre-sous-domaine>.workers.dev/mcp \
  --header "Authorization: Bearer sk-or-..."
```

## Plugin `image-maker`

Pour Claude Code, le plus simple est le plugin : il réunit la skill et une version locale du serveur.

```
/plugin marketplace add eRom/erom-marketplace
/plugin install image-maker@erom-marketplace
```

- Claude Code demande la clé OpenRouter à l'installation et la garde dans son magasin d'identifiants, jamais dans ce dépôt.
- Dans une session cloud, il n'y a pas de question : définissez `OPENROUTER_API_KEY` dans l'environnement. Avec un secret réseau pour `openrouter.ai`, une valeur factice suffit. Le réseau doit autoriser `openrouter.ai`.
- OpenRouter est appelé depuis votre propre connexion. Certains modèles, comme Muse Image 2, sont refusés au serveur distant.
- Les images sont enregistrées en pleine taille dans `~/Pictures/image-maker` (ou dans `IMAGE_OUTPUT_DIR`).
- Un fichier local peut servir de référence : `reference_images` (chemins ou URL) remplace `reference_image_urls`, et `output` n'existe pas.

Si vous avez aussi ajouté le serveur distant comme connecteur sur claude.ai, désactivez-le dans Claude Code avec `/mcp` : les deux feraient double emploi.

Il faut Node 20 ou plus récent, et 22.21 ou plus récent derrière un proxy, comme en session cloud. Après une modification de `src/`, lancez `npm run build:local` et commitez `plugin/server/image-maker.mjs`.

## Outils

### `generate_image`

| Paramètre | Valeurs | Défaut |
| --- | --- | --- |
| `prompt` | texte | requis |
| `model` | voir ci-dessous | `google/gemini-nano-banana-3` |
| `reference_image_urls` | URL HTTPS publiques | aucune |
| `aspect_ratio` | `1:1`, `16:9`, `9:16`, `3:2`... | choix du modèle |
| `resolution` | `512` à `8K` | choix du modèle |
| `quality` | `auto`, `low`, `medium`, `high`, `xhigh`, `max` | choix du modèle |
| `background` | `auto`, `opaque`, `transparent` | choix du modèle |
| `output_format` | `png`, `jpeg`, `webp` | choix du modèle |
| `n` | 1 à 4 (plus de 1 uniquement avec MCP Tasks) | 1 |
| `output` | `image` (aperçus et liens) ou `url` (liens seuls) | `image` |

Une combinaison que le modèle ne gère pas est refusée avant l'appel, avec la liste des valeurs possibles.

| Modèle | Pour quoi |
| --- | --- |
| `google/gemini-nano-banana-3` | Polyvalent, jusqu'en 8K, vraie transparence |
| `openai/gpt-image-2.6-sunburst` | Mises en page denses, texte précis |
| `openai/gpt-image-2.6-flare` | Mêmes réglages que Sunburst, environ 4 fois plus rapide |
| `microsoft/mai-image-2.7` | Retouches précises |
| `black-forest-labs/flux-3-1-image` | Le plus rapide, jusqu'en 4K |
| `bytedance-seed/seedream-5-5` | Stickers transparents, références multiples |
| `meta/muse-image-2` | Le moins cher, 0,01 $ par image |

Les fiches techniques détaillées sont dans [`docs/openrouter`](./docs/openrouter/README.md).

### `request_photos`

Une image jointe à la conversation n'arrive jamais jusqu'à un connecteur. Cet outil donne donc un lien vers une page où coller, déposer ou choisir jusqu'à 10 photos. Une fois les photos envoyées, dites-le à Claude : il les passe à `generate_image`.

- Le lien accepte des photos pendant 15 minutes. Les photos restent lisibles 1 heure, puis un nettoyage horaire les efface.
- Chaque photo est convertie (le HEIC de l'iPhone devient du JPEG) et réduite à 4096 pixels au plus. Sa position GPS est retirée.
- 20 Mo au plus par photo.
- Une photo n'est lisible que par son adresse, impossible à deviner, transmise à OpenRouter. Cette adresse ne permet ni d'ajouter ni de retirer des photos.

### `get_image_result`

Récupère pendant 24 heures le résultat d'une génération déjà lancée, sans rien refacturer. Claude s'en sert quand une génération dépasse le temps d'attente ou qu'un résultat s'est perdu.

## Skill `image-artist`

L'outil donne la main à Claude, la skill lui donne l'œil. [`plugin/skills/image-artist`](./plugin/skills/image-artist/SKILL.md) lui apprend à cadrer une demande, à choisir le modèle, à écrire le prompt que ce modèle attend, puis à critiquer le résultat avant de le livrer.

Claude ne charge que la fiche du modèle retenu, dans [`references`](./plugin/skills/image-artist/references/README.md). Ces fiches parlent uniquement de prompt : les réglages et leurs limites restent validés par le serveur.

Dans Claude Code, elle arrive avec le plugin `image-maker`. Sur claude.ai, importez le dossier `plugin/skills/image-artist` en ZIP depuis les paramètres des skills.

## Comment ça marche

Chaque appel lance un job asynchrone chez OpenRouter. L'identifiant de la tâche MCP contient les identifiants de ces jobs : c'est OpenRouter qui garde l'état, et lui seul décide si une clé peut lire un job.

- **Client compatible MCP Tasks** : le serveur répond tout de suite avec une tâche, puis interroge OpenRouter à chaque `tasks/get`.
- **Autre client** : le serveur attend jusqu'à 200 secondes, puis rend un identifiant pour `get_image_result`.
- **Aperçus** : Claude limite un résultat d'outil à environ 150 000 caractères. Les images intégrées sont donc réduites en WebP par Cloudflare Images. Le lien donne toujours l'original.

## Limites

- Annuler une tâche n'arrête pas la génération : OpenRouter ne le permet pas, l'image reste facturée.
- Avec la rétention zéro (ZDR) activée sur le compte OpenRouter, il n'y a pas de lien signé. Seul l'aperçu est rendu.
- Une image jointe à la conversation ne peut pas servir de référence directement : il faut passer par la page de `request_photos`.
- Les masques, boîtes englobantes, calques et GIF animés décrits dans les fiches ne sont pas exposés.

## Développer

```bash
npm run dev        # http://localhost:8787/mcp
npm test
npm run typecheck
```

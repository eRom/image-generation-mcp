# Model references

One file per model, named after its OpenRouter slug. Each one covers how to talk to that model: prompt structure, how to name references, strengths, traps, a weak and a strong example.

Read this page only when the table in `SKILL.md` leaves two candidates.

## Breaking a tie

| Hard part of the request | First choice | Then | Avoid |
| --- | --- | --- | --- |
| Long exact text, many blocks | GPT Sunburst | Muse, MAI | Nano Banana on very long strings |
| Short title on a strong image | Nano Banana | FLUX in `high`, GPT Flare | |
| Non-Latin scripts | Seedream | Muse, MAI | FLUX |
| Counting, mirrors, occlusion, hands | Nano Banana | GPT Sunburst | Seedream |
| Counter-intuitive or strict exclusion ("a zebra without stripes") | GPT Sunburst | GPT Flare | Muse |
| Recolour or change a material, nothing else moves | MAI | Nano Banana, GPT Sunburst | |
| Remove an object with its shadow and reflection | MAI | Muse, Nano Banana | FLUX |
| Transparent background | Nano Banana (opaque shapes) | Seedream (glass, veils, fine edges), MAI | FLUX and Muse: not available |
| More than 5 references | Nano Banana | GPT Sunburst | MAI: 5 at most |
| Cheap exploration | Muse | FLUX in `low` | GPT Sunburst |
| Print size | Nano Banana in 8K | FLUX in 4K | MAI, Seedream |

Charts and QR codes are a trap for every model: labels come out right, bar heights and modules do not. Draw the exact one in code first, then pass it as a reference to restyle, if you can host it at a public URL.

## Availability

A model can be refused in some regions ("not available in your region", seen with Muse Image 2 through the remote server). Do not retry and do not look for a way around it: move to the next model in the table and tell the user.

A credit refusal does not mean the account is empty. On small balances, OpenRouter holds the estimated cost of each request against only a fraction of the balance:

- "given your current in-flight requests": too many calls at once. Let them finish, then retry one at a time.
- "maximum cost exceeds your available credits": this one request is estimated above that fraction. Retrying changes nothing. Use the next model in the table, and tell the user what the message said. Never announce that credits are exhausted: only the user can see the balance.

## Sources and upkeep

Written in December 2026 from the vendors' prompting guides and from the technical sheets in `docs/openrouter/` of the repository. Rankings above come from those sheets, not from our own benchmark.

Keep settings, limits and prices out of these files. The MCP server validates them, and a copy here would end up contradicting it.

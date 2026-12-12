# mods claude

Marketplace `mods-claude` (`.claude-plugin/marketplace.json`) avec deux mods de
l'appli Claude desktop :
- `atelier/` : bandeau de projet Android et garde-fous. Point d'entrée
  `hooks/hooks.json` → `register.tsx`, briques dans `hooks/*.ts`, tests
  `hooks/atelier.test.tsx`.
- `clawd/` : mascotte pixel art. Moteur `hooks/sprite.ts`, tests `*.test.tsx`.

`promo/` génère les visuels du README et `docs/index.html` (GitHub Pages). Ce
dépôt est **public** : rien de personnel dans les fichiers suivis.

## Ce dossier n'est pas celui que l'appli charge

L'appli charge les mods depuis les dossiers listés dans `CLAUDE_CODE_PLUGIN_DIRS`
(`~/.claude/settings.json`). Avec `CLAUDE_CODE_PLUGIN_DIR_WATCH=1`, chaque
écriture dans un dossier chargé recharge le mod en pleine session. Travaille ici,
commite et pousse. Les dossiers chargés suivent leur propre dépôt et se mettent à
jour à l'ouverture de session : une modif faite ici n'arrive ni dans la session en
cours ni forcément dans l'appli. Dans un dossier chargé, reste en lecture seule
(`git log`, `grep`, `plugin test`).

## Vérifier

- `claude plugin validate atelier` et `claude plugin test atelier` (idem `clawd`).
  Le `claude` du PATH peut être trop ancien pour les manifestes : prends le
  binaire livré avec l'appli, sous `%APPDATA%\Claude\claude-code\<version>\`.
- Les tests ne dépendent ni de l'OS ni du fuseau horaire. Ils utilisent des noms
  fictifs (« MonApp ») : la `"version"` d'`atelier.test.tsx` est une fixture.
- Visuels : `node --experimental-strip-types promo/genere.mts`, et
  `promo/vitrine.mts --numeros` (demande Edge et ffmpeg).

## Version

À chaque modif publiable, bump `"version"` dans `<mod>/.claude-plugin/plugin.json`
et ajoute en tête de la section du mod dans `CHANGELOG.md` :
`- **X.Y.Z** — AAAA-MM-JJ — phrase en français, côté utilisateur`. Atelier
affiche sa version dans `/atelier`.

## Depuis un téléphone

L'appli mobile n'affiche aucun mod. Un Clawd absent sur le téléphone est normal,
ce n'est pas un bug à diagnostiquer.

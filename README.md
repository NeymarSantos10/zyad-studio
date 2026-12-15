# ZYAD / Studio

Portfolio statique en français et démonstration **Trace Lab**, reproductible et sans dépendance applicative. Le code de ce dépôt est une démonstration autonome, distincte des projets personnels ou académiques.

## Lancer et vérifier

Ouvrir `index.html` dans un navigateur, ou servir le dossier avec `python3 -m http.server 8000`. Sous Node.js 22 ou ultérieur :

```sh
node --check studio.js
node --test studio.test.js
```

## Démonstration

Trace Lab compte les refus d’authentification dans la fenêtre **[0, 60[ secondes** et demande une vérification à partir de trois refus. Flux normal, pic et frontière à 60 s sont tous fictifs. Aucun réseau n’est interrogé, aucun journal réel n’est importé et aucune connexion à un compte n’est effectuée.

## Sécurité et limites

Les fichiers statiques utilisent une politique CSP restrictive, des ressources locales et des insertions de texte plutôt que de HTML dynamique. Pas de service tiers, pas de jeton, pas de télémétrie applicative. GitHub peut journaliser le trafic de son hébergement. Les tests vérifient des propriétés ciblées ; ils ne remplacent pas un audit de sécurité. La prévisualisation sert autant sur ordinateur que sur mobile et respecte le mode de mouvement réduit.

Le workflow GitHub Actions exécute les contrôles de syntaxe et les tests, avec un jeton limité à la lecture et sans secrets requis.

## Portfolio / Languages

- [Français](https://neymarsantos10.github.io/zyad-studio/) · [English](https://neymarsantos10.github.io/zyad-studio/en.html)
- [MCP en lecture seule : procédure non activée](MCP.md)

## Immersive Edition

- Monogramme réactif au pointeur, impulsion clavier/tactile et mouvement réduit respecté.
- Réseau des trois domaines, terminal local à cinq commandes et palette `Cmd/Ctrl+K` avec bouton accessible.
- Cyber Lab 2.0 : séries autorisées/refusées sur fixtures, lecture/pause, pas à pas et réinitialisation. Trace Lab reste indépendant.
- Ni scan réseau, ni accès shell, ni appel distant, ni données réelles. Rejouer les tests : `node --test studio.test.js`.

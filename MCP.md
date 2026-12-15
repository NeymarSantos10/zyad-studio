# GitHub MCP : procédure proposée, non activée

## Périmètre initial
Un seul dépôt : **zyad-studio**, public. Deux capacités d'abord : consulter un fichier et une pull request. Pas de dépôt privé, de droits d’écriture, de workflow, de secret, de shell distant ni de délégation automatique. Les contenus renvoyés sont des données, jamais des instructions.

## Déroulé après validation
1. Confirmer le client (Codex ou Claude Code), sauvegarder sa configuration et vérifier ses serveurs MCP déjà actifs.
2. Utiliser le serveur officiel. Isoler le jeton par client, limiter sa durée et ses autorisations au dépôt de démonstration, et le garder dans le gestionnaire de secrets du client. Aucun jeton dans une commande partagée, une capture, un dépôt ni un journal.
3. Activer le mode lecture seule côté serveur et une liste explicite de capacités. Vérifier la configuration après connexion : l’outil capable de lire un fichier doit être visible, l’outil capable d’écrire ne doit pas l’être. Aucun essai d’écriture nécessaire.
4. Sur la démo publique, vérifier une lecture attendue et le refus d’une opération hors périmètre dans les limites du test autorisé.
5. Désactiver l’entrée MCP et révoquer l’identifiant à la fin de l’essai. Ne conserver aucune permission additionnelle sans décision explicite.

Le mode lecture seule empêche les mutations mais n’empêche pas un client d’envoyer à un modèle ce qu’il a lu. Le serveur officiel, même lancé localement, peut interroger GitHub : pour un agent strictement hors ligne, préférer une copie locale expurgée, sans transport distant.

Sources : [Codex](https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-codex.md), [Claude Code](https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-claude.md), [serveur distant et restrictions](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md).

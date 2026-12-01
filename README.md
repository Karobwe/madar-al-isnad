# مدار الإسناد · Atlas des transmissions

Encyclopédie interactive arabe, française et anglaise. Le site s’ouvre en arabe RTL. Choisissez un hadith, puis un rapporteur dans la constellation ou dans la chaîne ordonnée. Les parcours Hadiths, Rapporteurs et Ouvrages renvoient aux mêmes références.

## Lancement

Avec Node 22.12+ ou Node 24, exécuter `npm ci`, puis `npm run dev`. La commande `npm run build` contrôle les données, vérifie TypeScript et produit le site statique dans `dist/`. Utiliser `npm run preview` pour servir la production localement. Sur un hébergement statique, rediriger les routes applicatives vers `index.html`.

## Corpus et contribution

Douze récits en quinze occurrences. Chaque chaîne appartient à une occurrence précise. Les traductions des extraits et des appréciations sont éditoriales. Les liens permettent de consulter les textes en contexte. Consulter le [guide éditorial](src/data/README.md) pour les sources et l’ajout de récits.

## Navigation

Les routes commencent par `/ar`, `/fr` ou `/en`. Exemple de comparaison partageable : `/fr/atlas/bukhari-1?compare=muslim-1907a`. La recherche accepte les noms et alias sans imposer les diacritiques. Sur mobile, la chaîne s’ouvre en liste et la carte reste accessible. Les animations respectent les préférences de mouvement réduit.

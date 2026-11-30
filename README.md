# La Maison de l'IA · site vitrine

Site statique (HTML, CSS, JavaScript sans dépendance) de La Maison de l'IA, une initiative Ordisys.

## Structure

```
index.html            page unique : hero, parcours, publics, formats, équipe, diagnostic
assets/css/style.css  charte graphique et mise en page responsive
assets/js/main.js     menu mobile et diagnostic IA (questions, score, résultat)
assets/img/           visuels optimisés (WebP + JPEG de secours), GIF, favicon
```

## Charte

| Rôle | Valeur |
|---|---|
| Bleu nuit | `#052139` |
| Cyan | `#2AC2DE` |
| Orange (actions) | `#E07C27` |
| Fond | `#EFF9FE` |
| Titres | Bricolage Grotesque |
| Texte | Figtree |

## Diagnostic IA

Six questions notées de 0 à 3 (score sur 18) : Curieux (0 à 5), Explorateur (6 à 10), Praticien (11 à 14), Ambassadeur (15 à 18). Chaque niveau renvoie vers une étape du parcours.

Les diagnostics sont envoyés par e-mail à l'adresse définie par `CONTACT_EMAIL` en haut de `assets/js/main.js` : le bouton ouvre la messagerie du visiteur avec le résultat prérempli. Si la constante est vide, le bouton copie le résultat dans le presse-papiers.

## Voir le site en local

Ouvrir `index.html` dans un navigateur, ou lancer `python -m http.server` dans ce dossier puis aller sur http://localhost:8000.

## Mise en ligne

Le site peut être publié tel quel sur GitHub Pages (Settings → Pages → branche `main`, dossier racine), Netlify ou tout hébergement statique.

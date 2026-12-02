# MDM | PoC de travail d'indexation

Démonstration HTML/CSS/JavaScript autonome, en français, publiée avec GitHub Pages.

## Parcours

0. **Travail d'indexation** : choisir **Nouvelle indexation**. **Modifier une indexation** est affiché, mais pas encore développé.
1. **Travail d'indexation** : un seul `Type d'indexation`, métadonnées du travail, du document et de l'affaire, puis fichier. Les dix types, les trois juridictions et les neuf types de document viennent des spécifications de travail. Les règles de restriction du type de document sont appliquées uniquement quand elles ont été explicitement fournies.
2. **Indexation** : une ligne ou plusieurs lignes pour les types annotés « N lignes », édition et cliquer-glisser des maillons, suggestions de termes, chaînes de référence et chaînes d'indexation. Les suggestions intelligentes sont identifiées par `*`.
3. **Révision** : résumé et contrôles **Nouveau terme** et **Suggestion intelligente (*)**, puis **Sauvegarder**.

**Sauvegarder (brouillon)** conserve une copie locale dans le navigateur, sans validation ni transfert vers MDM. Le bouton **Sauvegarder** de la révision conserve également une copie de démonstration. L'interface **Modifier une indexation** n'est pas encore disponible.

## Améliorations de l'éditeur (novembre 2026)

- **Rechercher des termes dans les exemples de la PoC** : recherche insensible aux accents, à la casse et aux espaces répétés, avec corrections approximatives pour de petites fautes de frappe. Il ne s'agit PAS d'une recherche dans le référentiel MDM.
- **Annuler / Rétablir** : commandes visibles dans l'en-tête de l'éditeur, raccourcis Ctrl+Z / Ctrl+Y (ou Ctrl+Maj+Z), sur la saisie, la suppression, le déplacement, l'ajout de lignes et l'insertion de suggestions. Historique local limité aux 60 dernières étapes, réinitialisé à la création d'un travail ou au changement de type d'indexation.
- **Insérer une chaîne suggérée** : cliquer sur une chaîne de référence ou une chaîne d'indexation remplace directement la ligne active, sans panneau supplémentaire. L'opération peut être annulée grâce à l'historique.
- **Quatre statuts indicatifs des maillons** : « Terme de chaîne de référence » (bleu), « Terme existant (hors chaîne de référence) » (vert), « Nouveau terme » (ambre) et « Suggestion IA * » (violet). La distinction bleu/vert repose sur l'appartenance aux chaînes de référence fictives embarquées, et non sur l'ancienneté du terme. Un terme connu dans les exemples de la PoC et présent dans au moins une chaîne de référence est bleu; sinon il est vert. Le statut « Nouveau terme » signifie uniquement qu'il ne figure pas dans les exemples disponibles. Aucune vérification n'est effectuée dans le référentiel MDM réel.
- **Correction orthographique indépendante des chaînes** : chaque maillon active le correcteur natif du navigateur (`spellcheck`) dans la langue du travail. Les corrections se choisissent via le clic droit dans un navigateur disposant du dictionnaire correspondant. Ce n'est pas un correcteur développé par la PoC et les corrections automatiques ne sont pas garanties.
- **Majuscule avant Révision** : au passage dans Révision, la première lettre de chaque maillon est convertie en majuscule (accents préservés). Le texte libre n'est pas transformé. Cette opération est réversible via Annuler.
- **Révision : vérifications dépliables** : Nouveau terme et Suggestion intelligente (*) restent refermés par défaut. Un clic ouvre la liste des maillons concernés; le bouton Modifier retourne à l'éditeur avec le maillon sélectionné. Sans suggestion IA retenue, le détail signale qu'il n'y en a pas.
- **Révision** : deux vérifications conservées, les nouveaux termes non présents dans les exemples de la PoC et les suggestions marquées *. Elles ne valident ni l'existence réelle d'un terme ni sa conformité juridique.


## Sélection et filtrage des affaires

Les champs de « Métadonnées de l'affaire » sont modifiables avant la sélection et filtrent ensemble les affaires disponibles (Année, Ordre, Archétype procédural, Id Publié, Nom usuel et Matière lorsqu'elle est affichée). La juridiction demeure un filtre. Après sélection d'une affaire, ses métadonnées se remplissent automatiquement. La liste déroulante montre au plus 25 correspondances. Si le corpus de démonstration dépassait cette taille, l'utilisateur devrait d'abord préciser un filtre. Le futur volume de 50 000 affaires nécessitera une recherche dans la source de données réelle, qui n'est pas intégrée ici.

## Révision homogène

Les cartes « Travail d'indexation », « Document » et « Métadonnées de l'affaire » reprennent les mêmes composants visuels et la même structure de champs que dans Indexation, avec contenu éventuellement défilant dans une carte en cas de manque de hauteur. Le message final rappelle brièvement qu'il s'agit d'une simulation et qu'aucun enregistrement n'est effectué dans MDM.

## Changements du 1er décembre 2026

- **Travail d'indexation** : le champ « Langue du document » et le texte d'aide « Le choix du document est limité par le type d’indexation sélectionné » sont retirés. Les règles fonctionnelles de correspondance document/type continuent de s'appliquer.
- **Règles** : un seul bouton « 🚩 Règles » dans Indexation affiche les règles disponibles (R01 aujourd'hui). Le contrôle R01 est appliqué automatiquement lors des opérations sur les maillons protégés et les exceptions sont visibles en Révision.
- **R01, chaînes de référence** : lorsqu'une suggestion « Chaîne de référence » est appliquée, tous ses maillons initiaux sont fixes et conservent leur ordre et leur position. Les maillons ajoutés ensuite sont libres. La règle s'applique à l'édition, au remplacement, à la suppression, au déplacement et à l'effacement. Les lignes multiples disposent de verrous indépendants. Une modification qui enfreint la règle ouvre un dialogue de style rétro avec « Respecter la règle » (annuler la modification) et « Forcer la règle » (appliquer l'exception). Les exceptions sont enregistrées dans la copie locale et signalées en Révision. L'historique Annuler/Rétablir conserve les verrous.
- **Révision, confirmation obligatoire compacte** : dans les sections dépliables « Nouveau terme » et « Suggestion intelligente (*) », une case à cocher apparaît directement à gauche de chaque terme, à côté de la commande existante « Modifier ». Aucun panneau de confirmation supplémentaire. Tant qu'une confirmation manque, « Sauvegarder » reste désactivé et l'enregistrement est également bloqué par le code. Les maillons identiques partagent la même confirmation ; une modification du libellé invalide sa confirmation précédente. En l'absence de termes nouveaux/IA, aucune confirmation n'est exigée. Cette confirmation n'est pas une validation métier dans MDM.


## Ajustements du 1er décembre 2026

- **Changement de proposition** : choisir une autre « Chaîne de référence » ou une « Chaîne d'indexation » remplace immédiatement la proposition active, sans déclencher R01. Seules les modifications manuelles des maillons protégés sont soumises à R01. La nouvelle chaîne de référence verrouille son propre préfixe, tandis qu'une chaîne d'indexation n'en verrouille aucun. Les exceptions devenues obsolètes pour la ligne remplacée sont effacées.
- **Vérifications dynamiques** : « Nouveau terme » et « Suggestion intelligente (*) » affichent « À vérifier » tant qu'une confirmation manque. Lorsque toutes les cases de la rubrique sont cochées, l'indicateur devient un ✓ vert et le statut « Conforme », sans refermer la rubrique. Décocher un terme rétablit « À vérifier ». Le bouton Sauvegarder reste désactivé jusqu'à toutes les confirmations.

## Aperçu multilingue (décembre 2026)

- **Accès** : bouton « Aperçu multilingue » dans l'en-tête de la page Indexation. Il ouvre un panneau latéral superposé, sans modifier la taille de l'éditeur ni le résultat d'indexation. La vue est en lecture seule et se ferme avec la croix, le fond ou Échap.
- **Choix de langue** : 24 langues officielles de l'Union, dont le français original. Le sélecteur suivi de « Afficher » recharge l'aperçu. Chaque maillon est montré en parallèle « Français (original) » et langue de destination, en respectant les lignes et l'ordre des maillons, y compris les chaînes protégées par R01.
- **Catalogue volontairement réduit** : `translations/index.json` recense les 47 termes français utilisés par les exemples actuels de PoC2 avec identifiants T001 à T047. Les fichiers `translations/<code>.json` contiennent les 47 propositions de traduction pour chacun des 23 autres idiomes (1 081 propositions). Les données sont récupérées uniquement pour la langue choisie, puis mises en cache pour la session. Le corpus important de PoC1 n'est **pas** intégré.
- **Termes sans traduction** : un terme utilisateur nouveau, une proposition IA (*) ou un terme absent du catalogue s'affiche « Sans traduction » dans la langue de destination. L'objet en texte libre ne fait l'objet d'aucune traduction automatique. En français, le texte original reste visible.
- **Qualité et limites** : toutes les traductions sont étiquetées `PROPOSED_NOT_VALIDATED`, sans validation terminologique/juridique institutionnelle, et ne doivent pas être présentées comme des traductions officielles. Aucune connexion au référentiel MDM, aucun appel à un traducteur externe depuis le navigateur et aucune modification du travail lors de l'aperçu.

## Internationalisation de la PoC, 24 langues (décembre 2026)

- **Sauvegarde avant changement** : branche GitHub `backup-poc2-before-i18n-20261201` à la révision `9b90e83743a27aed4fc757fbf4e4c817efece86f`. Pour retrouver la version antérieure, restaurer cette révision ou cette branche ; ne pas effacer l'historique des modifications sans contrôle.
- **Aucun changement de disposition** : les mêmes écrans, menus, commandes, colonnes et règles de travail ont été conservés. Une comparaison automatisée des vues françaises (accueil, formulaire, éditeur, chaîne de référence, terme nouveau, révision) confirme que le HTML reste identique.
- **Langue du travail d'indexation** : français par défaut. Les 23 autres langues officielles sont disponibles à partir du sélecteur existant. L'interface (156 libellés, messages et indications par langue), les 47 termes du corpus de démonstration, les chaînes et les suggestions simulées utilisent la langue du travail. Les valeurs des menus restent les constantes françaises attendues par la logique métier.
- **Séparation affichage/données** : `work-i18n.js` gère les traductions d'affichage, `ui/base.json` et `ui/<code>.json` les libellés. Les dictionnaires `translations/<code>.json` fournissent les traductions de 47 termes. Les chaînes de référence, leurs maillons et les copies locales gardent les termes français connus pour préserver R01, l'historique et l'identité des termes. Les textes nouvellement créés restent dans la langue de saisie.
- **Suggestions IA simulées** : cinq propositions avec `*` ont aussi des libellés localisés dans la langue du travail, mais demeurent des propositions non validées et ne sont pas automatiquement traduites dans l'aperçu d'autres langues.
- **Aperçu multilingue** : affiche la langue de travail et la destination côte à côte. Un terme créé par l'utilisateur ou une suggestion IA sans traduction gouvernée affiche l'indication de traduction absente. La lecture ne modifie pas les données.
- **Prudence terminologique** : tous les dictionnaires sont des propositions non validées par l'institution. La PoC ne se connecte ni à un service de traduction ni au MDM. Les essais ont vérifié la cohérence structurelle des 23 dictionnaires, le maintien de la règle R01, le fonctionnement multilingue des textes libres, l'aperçu et la stabilité des sélecteurs. Un contrôle terminologique par langue reste nécessaire avant tout usage réel.

## Disposition progressive et langue des données (2 décembre 2026)

- **Sauvegarde complète** : `backup-poc2-before-progressive-layout-20261202` pointe sur le commit `9feb4e40d2d073ce7e35bde41cd0e851aee9efe1`. La sauvegarde antérieure à la fonction multilingue `backup-poc2-before-i18n-20261201` est également conservée.
- **Langue de travail** : `Français` reste présélectionné. La langue choisie influence uniquement les **données du travail** (libellés des termes, chaînes proposées, suggestions IA simulées et exemples en texte libre). Tous les menus, champs, boutons, titres, messages de confirmation et règles demeurent **en français**, quelle que soit la langue du travail. La logique métier continue à utiliser les termes d'origine et les identifiants du catalogue.
- **Étape 1, Travail d'indexation** : sections de métadonnées enchaînées dans cet ordre : `Métadonnées du travail d'indexation`, `Métadonnées du document`, `Métadonnées de l'affaire`. Le sélecteur de fichier est inclus dans `Métadonnées du document`; le bloc isolé `Document` disparaît. Les validations des champs restent inchangées.
- **Étape 2, Indexation** : mêmes trois familles de métadonnées dans trois cartes compactes, dans le même ordre, suivies de l'éditeur de maillons et, en dessous, de la zone `Suggestions`. Le contenu de la page défile verticalement sans réduire les cartes ni déplacer les boutons de navigation.
- **Étape 3, Révision** : mêmes trois cartes de métadonnées compactes, suivies du `Résultat d'indexation` puis de `Vérifications`. Les confirmations des termes et le blocage de la sauvegarde restent obligatoires.
- **Règle R01** : la fenêtre rétro précise que l'action `ne respecte pas` la règle, avec les deux choix `Respecter la règle de modification` et `Ne pas respecter la règle de modification`. Les conséquences fonctionnelles et la traçabilité du forçage ne changent pas.
- **Aperçu multilingue** : colonne gauche toujours intitulée `Français (original)` et remplie des données françaises disponibles, colonne droite uniquement selon la langue de destination choisie. Si un nouveau terme rédigé dans une langue non française n'a pas d'équivalent français, la colonne originale indique `Sans traduction` au lieu de présenter à tort ce texte comme du français.
- **Vérifications** : testées avec `Espagnol` comme langue de travail et `Allemand` / `Espagnol` en prévisualisation, sélection et remplacement de chaînes de référence, protection R01, confirmation et sauvegarde des données. Les dictionnaires de traduction ne deviennent pas des données MDM officielles.

## Limites explicites

- **Confidentialité de l'orthographe** : la PoC n'appelle aucun service correcteur externe, mais certains navigateurs disposent d'un mode « correction orthographique améliorée » qui peut transmettre le texte à l'éditeur du navigateur. Pour des documents institutionnels sensibles, activer uniquement la vérification locale de base et suivre les paramètres de sécurité autorisés.

- Les affaires `DEMO-...` et les données associées sont fictives.
- Le fichier choisi n'est **pas lu** ni envoyé à un serveur. Seul son nom est affiché et peut être enregistré dans une copie locale.
- Les recommandations, la détection de termes nouveaux et la vérification IA sont simulées, sans connexion à un référentiel réel.
- `Langue du travail d'indexation` est configurée en français par défaut, à confirmer.
- La signification exacte des multiples lignes et le circuit final d'approbation métier restent à confirmer.
- Les correspondances document/type d'indexation non communiquées n'ont pas été inventées.

## Publication

Le dépôt contient un workflow `.github/workflows/pages.yml` qui publie les fichiers de la branche `main` sur GitHub Pages.
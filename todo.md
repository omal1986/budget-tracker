# Budget Tracker - Liste des Fonctionnalités

## Architecture et Base de Données
- [x] Schéma de base de données pour entrées (fixes et variables)
- [x] Schéma de base de données pour dépenses (fixes et variables)
- [x] Schéma de base de données pour dettes et plans de paiement
- [x] Schéma de base de données pour catégories personnalisables
- [x] Schéma de base de données pour historique des paiements

## Tableau de Bord Principal
- [x] Affichage du solde actuel
- [x] Affichage des entrées mensuelles totales
- [x] Affichage des dépenses totales
- [x] Projection annuelle
- [x] Graphiques visuels (circulaires, linéaires, barres)

## Gestion des Entrées
- [x] Gestion des entrées fixes (salaire, allocations, défraiements)
- [x] Gestion des entrées variables
- [x] Catégorisation des entrées
- [x] Suivi mensuel et annuel des entrées

## Gestion des Dépenses
- [x] Gestion des dépenses fixes (loyer, charges, assurances, transport)
- [x] Gestion des dépenses variables (nourriture, mobilité, loisirs)
- [x] Définition d'objectifs de réduction
- [x] Suivi des économies réalisées

## Module de Gestion des Dettes
- [x] Liste complète des dettes (plans de paiement, dettes personnelles, cotisations)
- [x] Affichage montant total, montant restant, mensualités
- [x] Dates d'échéance et alertes
- [x] Statut des plans (en cours, clôturé, à vérifier)
- [x] Historique des paiements

## Stratégies de Remboursement
- [x] Stratégie Avalanche (taux d'intérêt élevé en premier)
- [x] Stratégie Boule de Neige (petit montant en premier)
- [x] Stratégie Personnalisée
- [x] Simulation et projection des remboursements

## Calculateur d'Économies
- [x] Comparaison dépenses actuelles vs objectifs
- [x] Affichage des économies réalisées
- [x] Suggestions d'optimisation

## Visualisations Graphiques
- [x] Graphiques circulaires pour répartition des dépenses
- [x] Graphiques linéaires pour évolution mensuelle
- [x] Graphiques en barres pour comparaison entrées/sorties

## Catégories Personnalisables
- [x] Système de catégories pour entrées
- [x] Système de catégories pour sorties
- [x] Codes couleur pour identification rapide

## Export de Données
- [x] Export CSV
- [x] Export PDF

## Interface et Design
- [x] Style élégant et professionnel
- [x] Navigation intuitive avec DashboardLayout
- [x] Responsive design
- [x] Thème cohérent avec couleurs professionnelles

## Import des Données Utilisateur
- [x] Créer un script d'import des données réelles
- [x] Importer toutes les entrées (salaire, allocations, défraiements)
- [x] Importer toutes les dépenses fixes et variables
- [x] Importer tous les plans de paiement et dettes
- [x] Vérifier que toutes les données sont correctement enregistrées

## Système de Recommandations Intelligentes
- [x] Créer un composant d'alertes et recommandations
- [x] Détecter les dettes "À vérifier" et suggérer de contacter les créanciers
- [x] Suggérer d'activer une stratégie de remboursement si aucune n'est active
- [x] Alerter sur les objectifs d'économies non atteints
- [x] Afficher les échéances de paiement à venir (7 jours)
- [x] Suggérer des actions prioritaires basées sur la situation financière
- [x] Intégrer les recommandations dans le tableau de bord
- [x] Ajouter des badges de notification sur les sections concernées

## Catégories Personnalisées Basées sur les Données
- [x] Analyser les entrées et dépenses pour identifier les catégories
- [x] Créer les catégories avec codes couleur
- [x] Assigner les catégories aux entrées existantes
- [x] Assigner les catégories aux dépenses existantes
- [x] Mettre à jour l'interface pour afficher les catégories avec couleurs

## Système Budget Prévisionnel vs Réel
- [ ] Créer le schéma de base de données pour les transactions réelles mensuelles
- [ ] Créer le schéma pour les budgets mensuels prévisionnels
- [ ] Interface de saisie des dépenses réelles par catégorie
- [ ] Interface de saisie des revenus réels mensuels
- [ ] Tableau de bord comparatif Budget vs Réel
- [ ] Graphiques d'écarts par catégorie
- [ ] Analyse automatique des dépassements budgétaires
- [ ] Identification des catégories où l'argent est perdu
- [ ] Recommandations personnalisées basées sur les écarts
- [ ] Historique mensuel des budgets et réalisations
- [ ] Import manuel de transactions (CSV)
- [ ] Documentation sur la sécurité de la connexion bancaire

## Refonte du Design Épuré et Sobre
- [x] Analyser la référence et définir la nouvelle palette de couleurs
- [x] Mettre à jour les variables CSS avec fond gris-bleu clair
- [x] Remplacer les couleurs noir/rouge par des tons doux et professionnels
- [x] Revoir le design des cartes statistiques (ombres douces, espacement)
- [x] Améliorer les graphiques avec couleurs harmonieuses
- [x] Revoir les tableaux avec style épuré
- [x] Améliorer les badges de catégories avec couleurs pastel
- [x] Harmoniser tous les composants avec le nouveau style

## Corrections Graphiques et Stratégies
- [x] Corriger les couleurs des graphiques (camembert, barres, lignes)
- [x] Ajouter des couleurs distinctes pour chaque section des graphiques
- [x] Afficher visuellement la stratégie active sur la page Stratégies
- [x] Montrer le rendu détaillé de la stratégie sélectionnée
- [x] Ajouter un indicateur visuel "Stratégie Active" sur la carte concernée

## Corrections Urgentes
- [x] CORRIGER les graphiques noirs - forcer les couleurs
- [x] Implémenter vues multiples pour TOUTES les pages (pas seulement dashboard)
- [x] Créer l'import CSV bancaire avec catégorisation automatique

## Vues Multiples pour Toutes les Pages
- [x] Créer un composant réutilisable ViewSwitcher (Kanban/Liste/Grille)
- [x] Intégrer les vues multiples dans la page Entrées
- [x] Intégrer les vues multiples dans la page Dépenses
- [x] Intégrer les vues multiples dans la page Dettes
- [x] Vue Kanban avec colonnes drag-and-drop
- [x] Vue Liste détaillée avec tri et recherche
- [x] Vue Grille (actuelle) avec cartes
- [ ] Filtres par catégorie, type et statut
- [ ] Sauvegarder la préférence de vue

## Import CSV Bancaire
- [x] Créer l'interface d'upload CSV
- [x] Parser les fichiers CSV bancaires
- [x] Catégorisation automatique intelligente basée sur les libéllés
- [x] Prévisualisation avant import
- [x] Correction manuelle des catégories si nécessaire
- [x] Import dans les entrées ou dépenses selon le signe

## Filtres Avancés pour Listes
- [x] Ajouter filtre par catégorie dans Entrées
- [x] Ajouter filtre par type (fixe/variable) dans Entrées
- [ ] Ajouter filtre par période (mois/année) dans Entrées
- [x] Ajouter filtre par catégorie dans Dépenses
- [x] Ajouter filtre par type (fixe/variable) dans Dépenses
- [ ] Ajouter filtre par période (mois/année) dans Dépenses
- [x] Ajouter recherche par nom/description

## Refonte Dashboard pour Vue Claire
- [x] Section Entrées totales mensuelles détaillées
- [x] Section Dépenses totales mensuelles détaillées
- [x] Section Remboursements de dettes mensuels
- [x] Calcul et affichage du Solde Disponible Réel (après tout)
- [x] Graphique de flux de trésorerie (waterfall chart)
- [x] Vue mensuelle vs annuelle

## Simulateur d'Épargne pour Projets
- [x] Interface pour créer des projets d'épargne
- [x] Définir montant cible et date objectif
- [x] Calculer épargne mensuelle nécessaire
- [x] Afficher progression vers chaque projet
- [x] Suggestions d'allocation du solde disponible

## Calculateur d'Accélération de Remboursement
- [x] Simuler remboursement accéléré avec budget supplémentaire
- [x] Comparer scénarios (remboursement normal vs accéléré)
- [x] Calculer économies d'intérêts
- [x] Afficher nouvelle date de fin de remboursement
- [x] Suggestions d'optimisation (quelle dette rembourser en priorité)

## Budget de Remboursement Mensuel
- [x] Interface pour définir le budget mensuel dédié aux remboursements
- [x] Répartition intelligente du budget sur les dettes selon stratégie active
- [x] Simulation d'impact (durée totale, économies d'intérêts)
- [x] Ajustement dynamique avec curseur et impact en temps réel
- [x] Affichage du plan de remboursement détaillé mois par mois

## Transformation en PWA (Progressive Web App)
- [x] Créer le fichier manifest.json avec métadonnées de l'app
- [x] Générer les icônes PWA (192x192, 512x512)
- [x] Créer le Service Worker pour le mode hors ligne
- [x] Configurer le cache des assets statiques
- [x] Ajouter les meta tags iOS (apple-mobile-web-app-capable, etc.)
- [x] Configurer le splash screen pour iOS
- [ ] Tester l'installation sur iPhone via Safari

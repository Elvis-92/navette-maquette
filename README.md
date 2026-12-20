# Navette

Landing page de Navette, la plateforme des livreurs indépendants et des équipes au Bénin. Elle présente le service, son fonctionnement, le registre financier et les deux modes d’organisation.

Les liens publics des livreurs et des équipes sont des entrées distinctes qui doivent ouvrir directement leur profil public et la demande de mission. Cette page n’est pas une place de marché.

Mention légale : environnement de démonstration, aucune opération réelle n’est effectuée. La source est `docs/maquettes/landing.html` dans le dépôt privé Navette ; `index.html` en est la copie publique.

## Espace livreur

La landing ouvre `espace-livreur.html` dans le dépôt public. La source privée correspondante est `docs/maquettes/espace-livreur.html`. Le parcours présente l’identité, la vérification prévue, l’organisation, le profil et la formule avant le tableau de bord. Les étapes de vérification et de paiement restent des illustrations sans service externe.

## Profil public et demandes

Depuis « Profil public », ouvrez le profil ou copiez son lien. Les trois types de demande adaptent les coordonnées et les conditions de livraison. Après vérification, la demande apparaît dans « Missions » dans le même onglet de démonstration. Les données sont conservées uniquement pendant la session du navigateur. Aucun envoi réel ni paiement n’est effectué. La source privée correspond à `docs/maquettes/profil-public.html` et `docs/maquettes/espace-livreur.html`.

## Examen et acceptation

Dans « Missions », ouvrez une demande pour l’accepter, la refuser ou proposer des conditions. Une modification de prix ou une affectation d’équipe passe par le suivi du demandeur. Après confirmation et acceptation par le livreur, le code de remise apparaît dans ce suivi. Les liens de suivi et les demandes fonctionnent dans le même onglet de démonstration. La transmission entre appareils et l’affectation à de vrais comptes nécessitent un backend.

## Collecte, remise et registre

Une mission acceptée permet de confirmer la collecte ou de signaler un problème au demandeur. Le livreur prépare la remise avec le code communiqué par le destinataire. Un encaissement partiel de marchandise demande l’accord du commerçant. En cas d’échec, les conditions de retour sont confirmées avant le retour. Le compte rendu indique les frais reçus et leur mode, ou les frais encore dus.

Le registre calcule le chiffre d’affaires à la fin de la mission et distingue les frais, les fonds à remettre et les excédents à rendre. Les paiements et remises ultérieurs peuvent être enregistrés partiellement. Les données restent dans le même onglet de démonstration.

## Équipes

Depuis l’espace chef, ouvrez « Équipe » pour créer une invitation valable sept jours, gérer les disponibilités et les départs. Ouvrez l’invitation dans le même onglet pour rejoindre l’équipe avec un compte de démonstration. Le bouton de changement de point de vue au bas de la page permet de retrouver le chef pendant la simulation.

Les missions sont assignées aux collaborateurs disponibles. Avant collecte, le chef peut réassigner. Après collecte, le motif est indiqué par le livreur actuel et le nouveau confirme le transfert. Un retrait immédiat laisse les missions à traiter par le chef. Les comptes, invitations et données restent dans l’onglet de démonstration.

## Abonnements

La maquette simule les paiements des abonnements de 30 jours. La formule indépendante coûte 5 000 F CFA et la formule équipe 10 000 F CFA pour cinq personnes, chef compris. Chaque place supplémentaire coûte 1 000 F CFA pour 30 jours et est calculée au prorata en cours de période.

Les frais du prestataire affichés au paiement sont illustratifs. Aucun paiement réel n’est effectué. Le compte présente les échéances, crédits, renouvellements et références de démonstration. Une expiration bloque l’acceptation de nouvelles missions et permet de terminer celles déjà engagées.

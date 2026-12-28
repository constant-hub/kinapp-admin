/* KinApp : adresse de l'API (back-end).
   - Laisser vide : l'application affiche « Serveur KinApp non relié » (il n'y a plus de mode démonstration : toutes les données sont dans la base MongoDB).
   - Mettre l'adresse du back-end pour utiliser la vraie base : window.KINAPP_API = 'https://votre-api.onrender.com';
   - Si le back-end sert lui-même les pages (SERVE_FRONT=true), ce fichier est remplacé automatiquement.
   Ne mettez JAMAIS ici le mot de passe MongoDB : il reste uniquement dans les variables d'environnement du back-end. */
window.KINAPP_API = '';

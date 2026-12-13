# Recette Google Cast sur Freebox Pop

Le Samsung pilote deux clips de test de 45 secondes affichant **ÉCRAN A** puis **ÉCRAN B** sur le **Player Pop**, via le récepteur média de Google. Google Cast affiche le clip sur la TV et le téléphone conserve les commandes. Ce banc de test valide la découverte du Player et le chargement de médias. La vue de jeu en temps réel nécessitera son propre récepteur.

## Lancer le test

1. Allume le Player Pop et ouvre son entrée HDMI sur la TV. Connecte le Galaxy S23 Ultra au réseau domestique du Player. Évite le Wi-Fi invité. Le Player peut rester connecté en Ethernet au même réseau.
2. Sur le PC, depuis la racine du dépôt, lance `npm ci` si nécessaire, puis `npm run cast:demo`. Laisse le terminal ouvert.
3. Dans un second terminal, lance `cloudflared tunnel --url http://127.0.0.1:4174`. Si la commande est absente, récupère [cloudflared pour Windows](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) et appelle l’exécutable téléchargé avec les mêmes arguments.
4. Sur le Samsung, ouvre dans **Chrome** l’adresse HTTPS `trycloudflare.com` affichée dans le second terminal. Touche l’icône Cast, sélectionne le Player Pop et appuie sur **Afficher A**, puis sur **Afficher B**. Le résultat attendu est le passage de l’écran violet A à l’écran vert B sur la TV.
5. Arrête la diffusion depuis l’icône Cast, puis ferme les deux commandes avec `Ctrl+C`. Le tunnel temporaire expose uniquement la page et les clips de démonstration pendant le test.

## Si le test échoue

- **Player absent** — Sur le Samsung, essaie de diffuser une vidéo YouTube vers le Player. Si le Player n’apparaît pas non plus dans YouTube, vérifie le réseau domestique et les mises à jour du Player. Si YouTube le voit, note l’état affiché par la page de test.
- **Player associé, écran vide** — Avec le tunnel toujours ouvert, vérifie que l’adresse HTTPS suivie de `/test-a.mp4` lit le clip sur le téléphone. Note ensuite le message affiché dans la page émetteur.
- Pour la recette, note le modèle exact du Player, la version de Chrome, la détection, l’affichage A/B et l’arrêt de la diffusion.

[Web Sender sur Chrome](https://developers.google.com/cast/docs/web_sender) · [Récepteur média Google](https://developers.google.com/cast/docs/web_receiver) · [Tunnel temporaire HTTPS](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)

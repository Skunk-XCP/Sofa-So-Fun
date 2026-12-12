import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

void i18next.use(initReactI18next).init({
  lng: localStorage.getItem('sofa-language') ?? 'fr',
  fallbackLng: 'fr',
  resources: {
    fr: { translation: {
      home: 'Accueil', tv: 'Écran TV', phone: 'Téléphone', admin: 'Technique',
      welcome: 'Jouez ensemble sur le canapé.', create: 'Créer un salon',
      join: 'Rejoindre', code: 'Code du salon', name: 'Pseudo',
      unavailable: 'Connexion au salon impossible.', disconnected: 'Connexion interrompue.',
      closed: 'Le salon a été fermé.', players: 'Joueurs', empty: 'En attente de joueurs…',
      start: 'Lancer la manche', replay: 'Rejouer', tap: 'Marquer un point',
      wait: 'La TV lancera la manche.', finished: 'Manche terminée',
      status: 'État du serveur', ready: 'Connecté', checking: 'Vérification…',
      offline: 'Indisponible', disabled: 'Désactivé', seconds: 'Temps restant',
      share: 'Ouvrez cette adresse sur les téléphones connectés au même Wi-Fi.',
    } },
    en: { translation: {
      home: 'Home', tv: 'TV screen', phone: 'Phone', admin: 'Server status',
      welcome: 'Play together from the couch.', create: 'Create a room',
      join: 'Join', code: 'Room code', name: 'Nickname',
      unavailable: 'Could not join the room.', disconnected: 'Connection lost.',
      closed: 'The room was closed.', players: 'Players', empty: 'Waiting for players…',
      start: 'Start round', replay: 'Play again', tap: 'Score a point',
      wait: 'The TV will start the round.', finished: 'Round complete',
      status: 'Server status', ready: 'Connected', checking: 'Checking…',
      offline: 'Unavailable', disabled: 'Disabled', seconds: 'Time remaining',
      share: 'Open this address on phones connected to the same Wi-Fi.',
    } },
  },
});

export default i18next;

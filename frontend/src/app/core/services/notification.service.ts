import { Injectable, signal } from '@angular/core';

export interface Notification {
  id: number;
  type: 'succes' | 'erreur' | 'info';
  message: string;
}

/** Messages temporaires affichés en bas de l'écran (succès, erreurs). */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly notifications = signal<Notification[]>([]);
  private compteur = 0;

  succes(message: string): void {
    this.afficher('succes', message);
  }

  erreur(message: string): void {
    this.afficher('erreur', message, 6000);
  }

  info(message: string): void {
    this.afficher('info', message);
  }

  fermer(id: number): void {
    this.notifications.update((liste) => liste.filter((n) => n.id !== id));
  }

  private afficher(type: Notification['type'], message: string, duree = 4000): void {
    const id = ++this.compteur;
    this.notifications.update((liste) => [...liste, { id, type, message }]);
    setTimeout(() => this.fermer(id), duree);
  }
}

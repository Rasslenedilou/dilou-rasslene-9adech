import { Component, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';

/** Affiche les messages du NotificationService en bas de l'écran. */
@Component({
  selector: 'app-notifications',
  template: `
    <div class="zone" aria-live="polite">
      @for (n of notifications.notifications(); track n.id) {
        <div class="toast" [class]="n.type" role="status">
          <span>{{ n.message }}</span>
          <button type="button" (click)="notifications.fermer(n.id)" aria-label="Fermer">✕</button>
        </div>
      }
    </div>
  `,
  styles: `
    .zone { position: fixed; inset: auto 1rem 1rem; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; z-index: 50; pointer-events: none; }
    .toast { pointer-events: auto; display: flex; align-items: center; gap: 0.75rem; max-width: 34rem; padding: 0.8rem 1.1rem; border-radius: 16px; background: var(--texte); color: var(--fond); box-shadow: var(--ombre-haute); animation: arrive 0.5s var(--lisse) both; }
    @keyframes arrive { from { opacity: 0; transform: translateY(16px) scale(0.96); } }
    .toast.succes { background: var(--baisse); color: #fff; }
    .toast.erreur { background: var(--hausse); color: #fff; }
    button { background: none; border: 0; color: inherit; cursor: pointer; font-size: 1rem; }
  `,
})
export class NotificationsComponent {
  protected readonly notifications = inject(NotificationService);
}

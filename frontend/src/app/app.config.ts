import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor, erreurInterceptor } from './core/interceptors/interceptors';

// Dates et nombres affichés en français (ex. « 2 déc. »).
registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withComponentInputBinding : les paramètres de route (:id, ?ville=) arrivent dans les @Input des pages.
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    // Interceptors : ajout du jeton JWT, puis gestion centralisée des erreurs.
    provideHttpClient(withInterceptors([authInterceptor, erreurInterceptor])),
    { provide: LOCALE_ID, useValue: 'fr' },
  ],
};

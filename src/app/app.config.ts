import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, Routes, withInMemoryScrolling } from '@angular/router';
import { Home } from './pages/home';

const routes: Routes = [
  { path: '', component: Home },
  { path: 'qr', loadComponent: () => import('./pages/qr').then((m) => m.Qr) },
  { path: 'privacy', loadComponent: () => import('./pages/privacy').then((m) => m.Privacy) },
  { path: 'check', loadComponent: () => import('./pages/check').then((m) => m.CheckPage) },
  { path: '**', loadComponent: () => import('./pages/not-found').then((m) => m.NotFound) },
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
  ],
};

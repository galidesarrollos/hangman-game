import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StartComponent } from './components/start/start.component';
import { LevelComponent } from './components/level/level.component';
import { GameComponent } from './components/game/game.component';
import { TermsComponent } from './components/terms/terms.component';
import { PrivacyComponent } from './components/privacy/privacy.component';
import { ThemeSelectorComponent } from './components/theme-selector/theme-selector.component';
import { Capacitor } from '@capacitor/core';


export const APP_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canMatch: [() => Capacitor.isNativePlatform()],
    component: StartComponent
  },
  { path: '', pathMatch: 'full', loadComponent: () => import('./components/web-home/web-home.component').then(module => module.WebHomeComponent) },
  { path: 'level/:theme', component: LevelComponent },
  { path: 'tematicas', component: ThemeSelectorComponent },
  { path: 'game/:theme/:level', component: GameComponent },
  { path: 'reto-diario', component: GameComponent },
  { path: 'contrarreloj', component: GameComponent },
  { path: 'terminos-y-condiciones', component: TermsComponent },
  { path: 'politica-privacidad', component: PrivacyComponent },
  { path: '**', loadComponent: () => import('./components/not-found/not-found.component').then(module => module.NotFoundComponent) }
];

@NgModule({
  imports: [
    RouterModule.forRoot(APP_ROUTES)
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }

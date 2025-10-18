import { Routes } from '@angular/router';
import { Connexion } from './connexion/connexion';
import { Admin } from './admin/admin';
import { Resultat } from './resultat/resultat';
import { Examan } from './examan/examan';

export const routes: Routes = [
  { path: 'connexion', component: Connexion },
  { path: 'admin', component: Admin },               // page admin principale
  { path: 'resultat', component: Resultat },        // page résultats examens
  { path: 'examan', component: Examan },           // page examen
  { path: '', redirectTo: 'connexion', pathMatch: 'full' }, // redirection par défaut
  { path: '**', redirectTo: 'connexion' }          // pour les routes inconnues
];

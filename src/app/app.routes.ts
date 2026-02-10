import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },

  {
    path: 'cadastro/assunto',
    loadChildren: () =>
      import('./pages/cadastro/assunto/assunto.routes')
        .then(m => m.ASSUNTO_ROUTES),
  },

  {
    path: 'cadastro/autor',
    loadChildren: () =>
      import('./pages/cadastro/autor/autor.routes')
        .then(m => m.AUTOR_ROUTES),
  },

  {
    path: 'cadastro/livro',
    loadChildren: () =>
      import('./pages/cadastro/livro/livro.routes')
        .then(m => m.LIVRO_ROUTES),
  },

  { path: '**', redirectTo: '' },
];

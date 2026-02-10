import { Routes } from '@angular/router';

import { LivroComponent } from './livro.component';
import { ListaLivroComponent } from './lista-livro/lista-livro.component';
import { CadastroLivroComponent } from './cadastro-livro/cadastro-livro.component';

export const LIVRO_ROUTES: Routes = [
  {
    path: '',
    component: LivroComponent,
    children: [
      { path: '', component: ListaLivroComponent },
      { path: 'cadastro', component: CadastroLivroComponent },
      { path: ':id/editar', component: CadastroLivroComponent },
    ],
  },
];

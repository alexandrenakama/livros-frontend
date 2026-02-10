import { Routes } from '@angular/router';

import { AutorComponent } from './autor.component';
import { ListaAutorComponent } from './lista-autor/lista-autor.component';
import { CadastroAutorComponent } from './cadastro-autor/cadastro-autor.component';

export const AUTOR_ROUTES: Routes = [
  {
    path: '',
    component: AutorComponent,
    children: [
      { path: '', component: ListaAutorComponent },
      { path: 'cadastro', component: CadastroAutorComponent },
      { path: ':id/editar', component: CadastroAutorComponent },
    ],
  },
];

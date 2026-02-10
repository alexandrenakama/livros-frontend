import { Routes } from '@angular/router';

import { AssuntoComponent } from './assunto.component';
import { ListaAssuntoComponent } from './lista-assunto/lista-assunto.component';
import { CadastroAssuntoComponent } from './cadastro-assunto/cadastro-assunto.component';

export const ASSUNTO_ROUTES: Routes = [
  {
    path: '',
    component: AssuntoComponent,
    children: [
      { path: '', component: ListaAssuntoComponent },
      { path: 'cadastro', component: CadastroAssuntoComponent },
      { path: ':id/editar', component: CadastroAssuntoComponent },
    ],
  },
];

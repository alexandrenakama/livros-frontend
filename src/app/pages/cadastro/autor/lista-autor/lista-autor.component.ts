import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { take } from 'rxjs/operators';

import { Autor } from '../../../../store/Autor/autor.model';
import { AutorService } from '../../../../core/services/autor.service';

import {
  ListaPadraoComponent,
  ListaColuna,
} from '../../../../shared/lista-padrao/lista-padrao.component';

import { ToastService } from '../../../../shared/toast/toast.service';
import { ConfirmDeleteService } from '../../../../shared/confirm-delete/confirm-delete.service';

@Component({
  selector: 'app-lista-autor',
  standalone: true,
  imports: [ListaPadraoComponent],
  templateUrl: './lista-autor.component.html',
})
export class ListaAutorComponent implements OnInit {
  allAutores: Autor[] = [];

  colunas: ListaColuna[] = [
    { field: 'codAu', label: 'Código', width: '110px' },
    { field: 'nome', label: 'Nome' },
    { field: 'ativo', label: 'Ativo', width: '120px', type: 'badge' },
    { field: 'acoes', label: 'Ações', width: '160px', type: 'actions' },
  ];

  constructor(
    private service: AutorService,
    private router: Router,
    private route: ActivatedRoute,
    private toast: ToastService,
    private confirmDelete: ConfirmDeleteService
  ) {}

  ngOnInit(): void {
    this.service.getAll().pipe(take(1)).subscribe(list => (this.allAutores = list));
  }

  onNovo(): void {
    this.router.navigate(['cadastro'], { relativeTo: this.route });
  }

  onEdit(a: Autor): void {
    this.router.navigate([a.codAu, 'editar'], { relativeTo: this.route });
  }

  onDelete(a: Autor): void {
    this.confirmDelete.open('Autor', a.nome, () => {
      this.service.delete(a.codAu).pipe(take(1)).subscribe({
        next: () => {
          this.allAutores = this.allAutores.filter(x => x.codAu !== a.codAu);
          this.toast.deleted('Autor', a.nome);
        },
        error: () => this.toast.error('Erro ao apagar autor.'),
      });
    });
  }

  onBuscar(termo: string): void {
    console.log('buscar:', termo);
  }
}

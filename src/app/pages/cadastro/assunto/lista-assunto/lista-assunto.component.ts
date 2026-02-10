import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { take } from 'rxjs/operators';

import { Assunto } from '../../../../store/Assunto/assunto.model';
import { AssuntoService } from '../../../../core/services/assunto.service';

import {
  ListaPadraoComponent,
  ListaColuna,
} from '../../../../shared/lista-padrao/lista-padrao.component';

import { ToastService } from '../../../../shared/toast/toast.service';
import { ConfirmDeleteService } from '../../../../shared/confirm-delete/confirm-delete.service';

@Component({
  selector: 'app-lista-assunto',
  standalone: true,
  imports: [ListaPadraoComponent],
  templateUrl: './lista-assunto.component.html',
})
export class ListaAssuntoComponent implements OnInit {
  allAssuntos: Assunto[] = [];

  colunas: ListaColuna[] = [
    { field: 'codAs', label: 'Código', width: '110px' },
    { field: 'descricao', label: 'Descrição' },
    { field: 'ativo', label: 'Ativo', width: '120px', type: 'badge' },
    { field: 'acoes', label: 'Ações', width: '160px', type: 'actions' },
  ];

  constructor(
    private service: AssuntoService,
    private router: Router,
    private route: ActivatedRoute,
    private toast: ToastService,
    private confirmDelete: ConfirmDeleteService
  ) {}

  ngOnInit(): void {
    this.reload();
  }

  private reload(): void {
    this.service.getAll().pipe(take(1)).subscribe({
      next: list => (this.allAssuntos = list),
      error: () => this.toast.error('Erro ao carregar assuntos.'),
    });
  }

  onNovo(): void {
    this.router.navigate(['cadastro'], { relativeTo: this.route });
  }

  onEdit(a: Assunto): void {
    this.router.navigate([a.codAs, 'editar'], { relativeTo: this.route });
  }

  onDelete(a: Assunto): void {
    this.confirmDelete.open('Assunto', a.descricao, () => {
      this.service.delete(a.codAs).pipe(take(1)).subscribe({
        next: () => {
          this.toast.deleted('Assunto', a.descricao);
          this.reload(); // 🔥 recarrega da API
        },
        error: () => this.toast.error('Erro ao apagar assunto.'),
      });
    });
  }

  onBuscar(termo: string): void {
    console.log('buscar:', termo);
  }
}

import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { take } from 'rxjs/operators';

import { Livro } from '../../../../store/Livro/livro.model';
import { LivroService } from '../../../../core/services/livro.service';

import {
  ListaPadraoComponent,
  ListaColuna,
} from '../../../../shared/lista-padrao/lista-padrao.component';

import { ToastService } from '../../../../shared/toast/toast.service';
import { ConfirmDeleteService } from '../../../../shared/confirm-delete/confirm-delete.service';

@Component({
  selector: 'app-lista-livro',
  standalone: true,
  imports: [ListaPadraoComponent],
  templateUrl: './lista-livro.component.html',
})
export class ListaLivroComponent implements OnInit {
  allLivros: Livro[] = [];

  colunas: ListaColuna[] = [
    { field: 'codL', label: 'Código', width: '110px' },
    { field: 'titulo', label: 'Título' },
    { field: 'editora', label: 'Editora', width: '180px' },
    { field: 'anoPublicacao', label: 'Ano', width: '100px' },
    { field: 'valor', label: 'Valor', width: '120px' },
    { field: 'ativo', label: 'Ativo', width: '120px', type: 'badge' },
    { field: 'acoes', label: 'Ações', width: '160px', type: 'actions' },
  ];

  constructor(
    private service: LivroService,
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
      next: list => (this.allLivros = list ?? []),
      error: () => this.toast.error('Erro ao carregar livros.'),
    });
  }

  onNovo(): void {
    this.router.navigate(['cadastro'], { relativeTo: this.route });
  }

  onEdit(l: Livro): void {
    if (l.codL == null) {
      this.toast.error('Livro inválido (sem código).');
      return;
    }
    this.router.navigate([l.codL, 'editar'], { relativeTo: this.route });
  }

  onDelete(l: Livro): void {
    if (l.codL == null) {
      this.toast.error('Livro inválido (sem código).');
      return;
    }

    this.confirmDelete.open('Livro', l.titulo, () => {
      this.service.delete(l.codL!).pipe(take(1)).subscribe({
        next: () => {
          this.toast.deleted('Livro', l.titulo);
          this.reload();
        },
        error: (err) => {
          if (err?.status === 409) {
            this.toast.warning('Não foi possível apagar (há vínculos).');
            return;
          }
          this.toast.error('Erro ao apagar livro.');
        },
      });
    });
  }

  onBuscar(termo: string): void {
    console.log('buscar:', termo);
  }
}

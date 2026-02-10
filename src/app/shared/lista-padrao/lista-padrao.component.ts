import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

export type ListaColuna = {
  field: string;
  label: string;
  width?: string;
  type?: 'text' | 'badge' | 'actions';
};

@Component({
  selector: 'app-lista-padrao',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './lista-padrao.component.html',
  styleUrls: ['./lista-padrao.component.css'],
})
export class ListaPadraoComponent {
  @Input() titulo = 'Listagem';
  @Input() placeholderBusca = 'Pesquisar...';
  @Input() textoBotaoNovo = '+ Novo';

  @Input() colunas: ListaColuna[] = [];
  @Input() campoId: string = 'id';
  @Input() campoAtivo: string = 'ativo';

  @Input() pageSize = 20;

  private _itens: any[] = [];
  originalItens: any[] = []; // guarda a ordem original

  @Input() set itens(value: any[]) {
    this._itens = value || [];
    this.originalItens = [...this._itens]; // <- importante p/ "voltar ao normal"
    this.currentPage = 1;
    this.applyFilter();
  }
  get itens(): any[] {
    return this._itens;
  }

  @Output() novo = new EventEmitter<void>();
  @Output() editar = new EventEmitter<any>();
  @Output() apagar = new EventEmitter<any>();
  @Output() buscar = new EventEmitter<string>();

  termo = '';

  itensFiltrados: any[] = [];
  itensPaginados: any[] = [];

  currentPage = 1;
  totalPages = 1;

  // ===== SORT (3 estados: asc -> desc -> normal) =====
  sortField: string | null = null;
  sortDir: 'asc' | 'desc' | null = null;

  onNovo(): void {
    this.novo.emit();
  }

  onTermoChange(value: string): void {
    this.termo = value;
    this.currentPage = 1;
    this.applyFilter();
    this.buscar.emit(this.termo);
  }

  onBuscar(): void {
    this.currentPage = 1;
    this.applyFilter();
    this.buscar.emit(this.termo);
  }

  // ===== Sort public API =====
  isSortable(col: ListaColuna): boolean {
    const type = col.type || 'text';
    return type !== 'actions' && col.field !== 'acoes';
  }

  toggleSort(col: ListaColuna): void {
    if (!this.isSortable(col)) return;

    // clicou em outra coluna -> começa asc
    if (this.sortField !== col.field) {
      this.sortField = col.field;
      this.sortDir = 'asc';
    } else {
      // loop: asc -> desc -> normal -> asc...
      if (this.sortDir === 'asc') this.sortDir = 'desc';
      else if (this.sortDir === 'desc') {
        this.sortDir = null;
        this.sortField = null;
      } else {
        this.sortDir = 'asc';
      }
    }

    this.currentPage = 1;
    this.applyFilter();
  }

  // ===== Filter + Pagination =====
  private applyFilter(): void {
    const t = (this.termo || '').trim().toLowerCase();

    if (!t) {
      this.itensFiltrados = [...this._itens];
    } else {
      const fields = this.colunas
        .filter(c => (c.type || 'text') !== 'actions' && c.field !== 'acoes')
        .map(c => (c.type === 'badge' ? this.campoAtivo : c.field));

      this.itensFiltrados = this._itens.filter(item => {
        return fields.some(f => {
          const v = this.getValue(item, f);
          const s =
            v === null || v === undefined
              ? ''
              : String(v).trim().toLowerCase();

          return s.startsWith(t);
        });
      });
    }

    // aplica sort (inclui modo "normal" voltando pro original)
    this.itensFiltrados = this.applySort(this.itensFiltrados);

    this.computePagination();
  }

  private applySort(items: any[]): any[] {
    // modo normal: volta pra ordem original (respeitando o filtro)
    if (!this.sortField || !this.sortDir) {
      const originalIndex = new Map<any, number>();
      this.originalItens.forEach((it, idx) => originalIndex.set(it, idx));

      return [...items].sort(
        (a, b) => (originalIndex.get(a) ?? 0) - (originalIndex.get(b) ?? 0)
      );
    }

    const field = this.sortField;
    const dir = this.sortDir;

    return [...items].sort((a, b) => {
      const va = this.getValue(a, field);
      const vb = this.getValue(b, field);

      // null/undefined por último
      if (va === null || va === undefined) return 1;
      if (vb === null || vb === undefined) return -1;

      // números
      if (typeof va === 'number' && typeof vb === 'number') {
        return dir === 'asc' ? va - vb : vb - va;
      }

      // strings (case-insensitive)
      const sa = String(va).trim().toLowerCase();
      const sb = String(vb).trim().toLowerCase();

      if (sa < sb) return dir === 'asc' ? -1 : 1;
      if (sa > sb) return dir === 'asc' ? 1 : -1;
      return 0;
    });
  }

  private computePagination(): void {
    const total = this.itensFiltrados.length;
    this.totalPages = Math.max(1, Math.ceil(total / this.pageSize));

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.itensPaginados = this.itensFiltrados.slice(start, end);
  }

  goToPage(page: number): void {
    const p = Math.max(1, Math.min(this.totalPages, page));
    this.currentPage = p;
    this.computePagination();
  }

  prevPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  firstPage(): void {
    this.goToPage(1);
  }

  lastPage(): void {
    this.goToPage(this.totalPages);
  }

  get pages(): number[] {
    const total = this.totalPages;
    const cur = this.currentPage;

    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const start = Math.max(1, cur - 2);
    const end = Math.min(total, cur + 2);

    const result: number[] = [];
    for (let i = start; i <= end; i++) result.push(i);

    while (result.length < 5 && result[0] > 1) result.unshift(result[0] - 1);
    while (result.length < 5 && result[result.length - 1] < total) {
      result.push(result[result.length - 1] + 1);
    }

    return result;
  }

  getValue(item: any, field: string): any {
    if (!item || !field) return '';

    if (!field.includes('.')) {
      return item?.[field];
    }

    return field.split('.').reduce((acc, key) => acc?.[key], item);
  }

  badgeText(valor: boolean): string {
    return valor ? 'Sim' : 'Não';
  }

  get footerText(): string {
    const total = this.itensFiltrados.length;
    if (total === 0) return 'Mostrando 0 até 0 de 0 entradas';

    const start = (this.currentPage - 1) * this.pageSize + 1;
    const end = Math.min(this.currentPage * this.pageSize, total);
    return `Mostrando ${start} até ${end} de ${total} entradas`;
  }
}

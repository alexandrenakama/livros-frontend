import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { take } from 'rxjs/operators';

import { Livro } from '../../../../store/Livro/livro.model';
import { Autor } from '../../../../store/Autor/autor.model';
import { Assunto } from '../../../../store/Assunto/assunto.model';

import { LivroService } from '../../../../core/services/livro.service';
import { AutorService } from '../../../../core/services/autor.service';
import { AssuntoService } from '../../../../core/services/assunto.service';

import { ToastService } from '../../../../shared/toast/toast.service';

@Component({
  selector: 'app-cadastro-livro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './cadastro-livro.component.html',
  styleUrls: ['./cadastro-livro.component.css'],
})
export class CadastroLivroComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  private editingId?: number;

  allLivros: Livro[] = [];
  autores: Autor[] = [];
  assuntos: Assunto[] = [];

  autoresSelecionados = new Set<number>();
  assuntosSelecionados = new Set<number>();

  // limites do banco (pelo seu diagrama)
  readonly TITULO_MAX = 40;
  readonly EDITORA_MAX = 40;
  readonly ANO_MAX = 4;

  constructor(
    private fb: FormBuilder,
    private livroService: LivroService,
    private autorService: AutorService,
    private assuntoService: AssuntoService,
    private router: Router,
    private route: ActivatedRoute,
    private toast: ToastService
  ) {
    this.buildForm();
  }

  ngOnInit(): void {
    this.livroService.getAll().pipe(take(1)).subscribe({
      next: list => (this.allLivros = list ?? []),
      error: () => this.toast.error('Erro ao carregar livros.'),
    });

    this.autorService.getAll().pipe(take(1)).subscribe({
      next: list => (this.autores = list ?? []),
      error: () => this.toast.error('Erro ao carregar autores.'),
    });

    this.assuntoService.getAll().pipe(take(1)).subscribe({
      next: list => (this.assuntos = list ?? []),
      error: () => this.toast.error('Erro ao carregar assuntos.'),
    });

    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (!idParam) return;

      this.isEdit = true;
      this.editingId = +idParam;

      this.livroService.getById(this.editingId).pipe(take(1)).subscribe({
        next: item => {
          this.form.patchValue(item);
          this.form.get('codL')?.disable({ emitEvent: false });

          // Swagger: autores[] e assuntos[]
          this.autoresSelecionados = new Set((item.autores ?? []).map(a => a.codAu));
          this.assuntosSelecionados = new Set((item.assuntos ?? []).map(s => s.codAs));

          this.form.markAsPristine();
        },
        error: () => this.toast.error('Erro ao carregar livro para edição.'),
      });
    });
  }

  private buildForm(): void {
    this.form = this.fb.group(
      {
        // ✅ no CREATE ele pode existir no form, mas NÃO será enviado no POST
        codL: [null, [Validators.pattern(/^\d+$/)]],

        titulo: ['', [Validators.required, Validators.maxLength(this.TITULO_MAX)]],
        editora: ['', [Validators.required, Validators.maxLength(this.EDITORA_MAX)]],
        edicao: [1, [Validators.required, Validators.pattern(/^\d+$/)]],
        anoPublicacao: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
        valor: [0, [Validators.required]],
        ativo: [true],
      },
      { validators: [this.uniqueCodigoValidator.bind(this)] }
    );
  }

  private uniqueCodigoValidator(c: AbstractControl): ValidationErrors | null {
    // ✅ se o backend gera codL, você pode até desativar essa validação.
    // Vou deixar aqui só pra caso você use codL manual no futuro.
    if (this.isEdit) return null;

    const id = c.get('codL')?.value;
    if (!id) return null;

    const exists = this.allLivros.some(l => l.codL === +id);
    return exists ? { uniqueCodigo: 'Já existe um livro com este código.' } : null;
  }

  toggleAutor(codAu: number, checked: boolean): void {
    checked ? this.autoresSelecionados.add(codAu) : this.autoresSelecionados.delete(codAu);
    this.form.markAsDirty();
  }

  toggleAssunto(codAs: number, checked: boolean): void {
    checked ? this.assuntosSelecionados.add(codAs) : this.assuntosSelecionados.delete(codAs);
    this.form.markAsDirty();
  }

  save(): void {
    this.form.updateValueAndValidity();

    if (this.form.invalid || (this.isEdit && !this.form.dirty)) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    // ✅ payload no formato do Swagger
    const payload: any = {
      titulo: String(v.titulo ?? '').trim().slice(0, this.TITULO_MAX),
      editora: String(v.editora ?? '').trim().slice(0, this.EDITORA_MAX),
      edicao: +v.edicao,
      anoPublicacao: String(v.anoPublicacao ?? '').trim().slice(0, this.ANO_MAX),
      valor: +v.valor,
      ativo: !!v.ativo,
      autores: Array.from(this.autoresSelecionados).map(id => ({ codAu: id })),
      assuntos: Array.from(this.assuntosSelecionados).map(id => ({ codAs: id })),
    };

    // ✅ EDIT: manda codL
    if (this.isEdit) {
      const id = this.editingId!;
      payload.codL = id;

      this.livroService.update(id, payload).pipe(take(1)).subscribe({
        next: () => {
          this.toast.updated('Livro', payload.titulo);
          this.router.navigate(['/cadastro/livro']);
        },
        error: (err) => {
          console.log('409 BODY:', err?.error);
          if (err?.status === 409) {
            this.toast.warning(err?.error?.message ?? 'Conflito (409).');
            return;
          }
          this.toast.error('Erro ao atualizar livro.');
        },
      });

      return;
    }

    // ✅ CREATE: NÃO manda codL nunca (resolve seu 409 Livro#4)
    this.livroService.create(payload).pipe(take(1)).subscribe({
      next: () => {
        this.toast.created('Livro', payload.titulo);
        this.router.navigate(['/cadastro/livro']);
      },
      error: (err) => {
        console.log('409 BODY:', err?.error);
        if (err?.status === 409) {
          this.toast.warning(err?.error?.message ?? 'Conflito (409).');
          return;
        }
        this.toast.error('Erro ao salvar livro.');
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/cadastro/livro']);
  }
}

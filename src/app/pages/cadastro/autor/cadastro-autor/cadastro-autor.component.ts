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

import { Autor } from '../../../../store/Autor/autor.model';
import { AutorService } from '../../../../core/services/autor.service';
import { ToastService } from '../../../../shared/toast/toast.service';

@Component({
  selector: 'app-cadastro-autor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './cadastro-autor.component.html',
  styleUrls: ['./cadastro-autor.component.css'],
})
export class CadastroAutorComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  private editingId?: number;

  // lista carregada via API (usada só pra validação de nome)
  allAutores: Autor[] = [];

  constructor(
    private fb: FormBuilder,
    private service: AutorService,
    private router: Router,
    private route: ActivatedRoute,
    private toast: ToastService
  ) {
    this.buildForm();
  }

  ngOnInit(): void {
    this.reloadList();

    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (!idParam) return;

      this.isEdit = true;
      this.editingId = +idParam;

      this.service.getById(this.editingId).pipe(take(1)).subscribe({
        next: item => {
          this.form.patchValue(item);
          this.form.get('codAu')?.disable(); // readonly no edit
          this.form.markAsPristine();
          this.form.updateValueAndValidity();
        },
        error: () => this.toast.error('Erro ao carregar autor para edição.'),
      });
    });
  }

  private reloadList(): void {
    this.service.getAll().pipe(take(1)).subscribe({
      next: list => {
        this.allAutores = list ?? [];
        this.form.updateValueAndValidity();
      },
      error: () => this.toast.error('Erro ao carregar autores.'),
    });
  }

  private buildForm(): void {
    this.form = this.fb.group(
      {
        // ✅ não obrigatório (create não usa)
        codAu: [null, [Validators.pattern(/^\d+$/)]],
        nome: ['', Validators.required],
        ativo: [true],
      },
      {
        validators: [
          this.uniqueCodigoValidator.bind(this),
          this.uniqueNomeValidator.bind(this),
        ],
      }
    );
  }

  // ✅ só valida código no EDIT (no create backend gera)
  private uniqueCodigoValidator(c: AbstractControl): ValidationErrors | null {
    if (!this.isEdit) return null;

    const id = c.get('codAu')?.value;
    if (!id) return null;

    const exists = this.allAutores.find(a => a.codAu === +id);

    return exists && exists.codAu !== this.editingId
      ? { uniqueCodigo: 'Já existe um autor com este código.' }
      : null;
  }

  private uniqueNomeValidator(c: AbstractControl): ValidationErrors | null {
    const nome = String(c.get('nome')?.value ?? '').trim().toLowerCase();
    if (!nome) return null;

    const exists = this.allAutores.some(a =>
      a.nome.trim().toLowerCase() === nome &&
      (!this.isEdit || a.codAu !== this.editingId)
    );

    return exists ? { uniqueNome: 'Já existe um autor com este nome.' } : null;
  }

  save(): void {
    if (this.form.invalid || (this.isEdit && !this.form.dirty)) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    // ✅ EDIT: manda codAu + nome + ativo
    if (this.isEdit) {
      const autor: Autor = {
        codAu: +this.editingId!,
        nome: String(v.nome ?? '').trim(),
        ativo: !!v.ativo,
      };

      this.service.update(autor).pipe(take(1)).subscribe({
        next: () => {
          this.toast.updated('Autor', autor.nome);
          this.router.navigate(['/cadastro/autor']);
        },
        error: (err) => {
          if (err?.status === 409) {
            this.toast.warning('Já existe um autor com esse nome.');
            this.reloadList();
            return;
          }
          this.toast.error('Erro ao atualizar autor.');
        },
      });

      return;
    }

    // ✅ CREATE: NÃO envia codAu (backend gera)
    const payload = {
      nome: String(v.nome ?? '').trim(),
      ativo: !!v.ativo,
    };

    this.service.create(payload as any).pipe(take(1)).subscribe({
      next: () => {
        this.toast.created('Autor', payload.nome);
        this.router.navigate(['/cadastro/autor']);
      },
      error: (err) => {
        if (err?.status === 409) {
          this.toast.warning('Já existe um autor com esse nome.');
          this.reloadList();
          return;
        }
        this.toast.error('Erro ao salvar autor.');
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/cadastro/autor']);
  }
}

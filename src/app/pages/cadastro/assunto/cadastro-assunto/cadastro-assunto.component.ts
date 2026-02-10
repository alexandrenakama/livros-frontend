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

import { Assunto } from '../../../../store/Assunto/assunto.model';
import { AssuntoService } from '../../../../core/services/assunto.service';
import { ToastService } from '../../../../shared/toast/toast.service';

@Component({
  selector: 'app-cadastro-assunto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './cadastro-assunto.component.html',
  styleUrls: ['./cadastro-assunto.component.css'],
})
export class CadastroAssuntoComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  private editingId?: number;

  allAssuntos: Assunto[] = [];

  // ✅ ajuste esse número pro tamanho real da coluna no banco (ex: 45, 100, 255)
  readonly DESC_MAX = 45;

  constructor(
    private fb: FormBuilder,
    private service: AssuntoService,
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

          // readonly no edit
          this.form.get('codAs')?.disable({ emitEvent: false });

          this.form.markAsPristine();
          this.form.updateValueAndValidity();
        },
        error: () => this.toast.error('Erro ao carregar assunto para edição.'),
      });
    });
  }

  private normalizeDesc(v: any): string {
    // ✅ trim só na hora de salvar/validar duplicidade
    return String(v ?? '').trim();
  }

  private normalizeDescKey(v: any): string {
    return this.normalizeDesc(v).toLowerCase();
  }

  private reloadList(): void {
    this.service.getAll().pipe(take(1)).subscribe({
      next: list => {
        this.allAssuntos = list ?? [];
        this.form.updateValueAndValidity();
      },
      error: () => this.toast.error('Erro ao carregar assuntos.'),
    });
  }

  private buildForm(): void {
    // ✅ OPÇÃO 1: NÃO normaliza enquanto digita
    this.form = this.fb.group(
      {
        codAs: [null],
        descricao: ['', [Validators.required, Validators.maxLength(this.DESC_MAX)]],
        ativo: [true],
      },
      {
        validators: [this.uniqueDescricaoValidator.bind(this)],
      }
    );
  }

  private uniqueDescricaoValidator(c: AbstractControl): ValidationErrors | null {
    const descKey = this.normalizeDescKey(c.get('descricao')?.value);
    if (!descKey) return null;

    const exists = this.allAssuntos.some(a => {
      const aKey = this.normalizeDescKey(a.descricao);
      const sameDesc = aKey === descKey;
      const sameRecord = this.isEdit && a.codAs === this.editingId;
      return sameDesc && !sameRecord;
    });

    return exists
      ? { uniqueDescricao: 'Já existe um assunto com esta descrição.' }
      : null;
  }

  save(): void {
    this.form.updateValueAndValidity();

    if (this.form.invalid || (this.isEdit && !this.form.dirty)) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    // ✅ trim só aqui
    const payload = {
      descricao: this.normalizeDesc(raw.descricao),
      ativo: !!raw.ativo,
    };

    // ✅ EDIT
    if (this.isEdit) {
      const id = this.editingId!;

      // ✅ se seu backend exigir codAs no body, descomenta e envia isso:
      // const payloadEdit: Assunto = { codAs: id, ...payload };

      this.service.update(id, payload).pipe(take(1)).subscribe({
        next: () => {
          this.toast.updated('Assunto', payload.descricao);
          this.router.navigate(['/cadastro/assunto']);
        },
        error: (err) => {
          const msg = String(err?.error?.message ?? '').toLowerCase();

          if (err?.status === 409) {
            // ✅ truncation (texto grande demais)
            if (msg.includes('data truncation') || msg.includes('trunc')) {
              this.form.get('descricao')?.setErrors({ maxlength: true });
              this.toast.warning(`Descrição muito grande. Máximo ${this.DESC_MAX} caracteres.`);
              return;
            }

            // ✅ duplicidade
            this.form.get('descricao')?.setErrors({
              uniqueDescricao: 'Já existe um assunto com essa descrição.',
            });
            this.toast.warning('Já existe um assunto com essa descrição.');
            this.reloadList();
            return;
          }

          this.toast.error('Erro ao atualizar assunto.');
        },
      });

      return;
    }

    // ✅ CREATE
    this.service.create(payload).pipe(take(1)).subscribe({
      next: () => {
        this.toast.created('Assunto', payload.descricao);
        this.router.navigate(['/cadastro/assunto']);
      },
      error: (err) => {
        const msg = String(err?.error?.message ?? '').toLowerCase();

        if (err?.status === 409) {
          if (msg.includes('data truncation') || msg.includes('trunc')) {
            this.form.get('descricao')?.setErrors({ maxlength: true });
            this.toast.warning(`Descrição muito grande. Máximo ${this.DESC_MAX} caracteres.`);
            return;
          }

          this.form.get('descricao')?.setErrors({
            uniqueDescricao: 'Já existe um assunto com essa descrição.',
          });
          this.toast.warning('Já existe um assunto com essa descrição.');
          this.reloadList();
          return;
        }

        this.toast.error('Erro ao salvar assunto.');
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/cadastro/assunto']);
  }
}

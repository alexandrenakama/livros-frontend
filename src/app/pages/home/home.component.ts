import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent {
  cpf = '';
  modalAberto = false;
  whatsapp = '';
  email = '';
  aceitouTermos = false;

  constructor(private router: Router) {}

  /* ================= CPF ================= */

  get cpfLimpo(): string {
    return this.cpf.replace(/\D/g, '');
  }

  get cpfValido(): boolean {
    return this.cpfLimpo.length === 11;
  }

  onCpfInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = (input.value || '').replace(/\D/g, '').slice(0, 11);
    this.cpf = this.formatarCpf(value);
  }

  private formatarCpf(value: string): string {
    const v = (value || '').replace(/\D/g, '').slice(0, 11);

    if (v.length <= 3) return v;
    if (v.length <= 6) return v.replace(/^(\d{3})(\d{0,3})$/, '$1.$2');
    if (v.length <= 9) return v.replace(/^(\d{3})(\d{3})(\d{0,3})$/, '$1.$2.$3');
    if (v.length === 10)
      return v.replace(/^(\d{3})(\d{3})(\d{3})(\d{1})$/, '$1.$2.$3-$4');

    return v.replace(
      /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
      '$1.$2.$3-$4'
    );
  }

  /* ================= WHATSAPP ================= */

  get whatsappLimpo(): string {
    return this.whatsapp.replace(/\D/g, '');
  }

  get whatsappValido(): boolean {
    const n = this.whatsappLimpo.length;
    return n === 10 || n === 11;
  }

  onWhatsappInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = (input.value || '').replace(/\D/g, '').slice(0, 11);
    this.whatsapp = this.formatarWhatsapp(value);
  }

  private formatarWhatsapp(value: string): string {
    const v = value.replace(/\D/g, '').slice(0, 11);

    if (v.length <= 2) return v;

    if (v.length <= 10) {
      return v.replace(
        /^(\d{2})(\d{0,4})(\d{0,4})$/,
        (_m, ddd, p1, p2) =>
          `(${ddd}) ${p1}${p2 ? '-' + p2 : ''}`.trim()
      );
    }

    return v.replace(
      /^(\d{2})(\d{0,5})(\d{0,4})$/,
      (_m, ddd, p1, p2) =>
        `(${ddd}) ${p1}${p2 ? '-' + p2 : ''}`.trim()
    );
  }

  /* ================= EMAIL ================= */

  get emailValido(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((this.email || '').trim());
  }

  get podeAcessar(): boolean {
    return this.whatsappValido && this.emailValido && this.aceitouTermos;
  }

  /* ================= AÇÕES ================= */

  consultar(): void {
    if (!this.cpfValido) return;

    // CPF específico vai para tela de erro
    if (this.cpfLimpo === '11111111111') {
      this.router.navigate(['/erro-cpf']);
      return;
    }

    // Qualquer outro CPF válido abre o modal
    this.modalAberto = true;
  }

  fecharModal(): void {
    this.modalAberto = false;
  }

  acessar(): void {
    if (!this.podeAcessar) return;

    this.fecharModal();

    this.router.navigate(['/pagamentos'], {
      queryParams: {
        cpf: this.cpfLimpo,
        whatsapp: this.whatsappLimpo,
        email: this.email.trim(),
      },
    });
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    if (this.modalAberto) this.fecharModal();
  }
}

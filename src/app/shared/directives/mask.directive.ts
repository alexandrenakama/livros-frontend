import { Directive, ElementRef, HostListener, Input } from '@angular/core';

export type MaskType = 'zip' | 'cnpj' | 'phone' | 'cpf';

@Directive({
  selector: '[mask]',
  standalone: true
})
export class MaskDirective {
  @Input('mask') type!: MaskType;

  constructor(private el: ElementRef<HTMLInputElement>) {}

  @HostListener('input')
  onInput(): void {
    const input = this.el.nativeElement;

    let value = input.value.replace(/\D/g, '');
    let masked = value;

    switch (this.type) {
      case 'zip':
        value = value.slice(0, 8);
        masked = value.replace(/^(\d{5})(\d)/, '$1-$2');
        break;

      case 'cpf':
        value = value.slice(0, 11);
        masked = value
          .replace(/^(\d{3})(\d)/, '$1.$2')
          .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
          .replace(/\.(\d{3})(\d)/, '.$1-$2');
        break;

      case 'cnpj':
        value = value.slice(0, 14);
        masked = value
          .replace(/^(\d{2})(\d)/, '$1.$2')
          .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
          .replace(/\.(\d{3})(\d)/, '.$1/$2')
          .replace(/(\d{4})(\d)/, '$1-$2');
        break;

      case 'phone':
        value = value.slice(0, 11);
        if (value.length <= 10) {
          masked = value
            .replace(/^(\d{2})(\d)/, '($1) $2')
            .replace(/(\d{4})(\d)/, '$1-$2');
        } else {
          masked = value
            .replace(/^(\d{2})(\d)/, '($1) $2')
            .replace(/(\d{5})(\d)/, '$1-$2');
        }
        break;
    }

    input.value = masked;
  }
}

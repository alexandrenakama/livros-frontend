import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toasts$ = new BehaviorSubject<ToastItem[]>([]);
  toastList$ = this.toasts$.asObservable();

  private autoId = 0;

  show(message: string, type: ToastType = 'success', durationMs = 4500): void {
    const id = ++this.autoId;

    const toast: ToastItem = { id, message, type };
    this.toasts$.next([...this.toasts$.value, toast]);

    setTimeout(() => this.remove(id), durationMs);
  }

  remove(id: number): void {
    this.toasts$.next(this.toasts$.value.filter(t => t.id !== id));
  }

  /* Helpers */

  created(entityLabel: string, itemName: string): void {
    const name = (itemName ?? '').trim();
    this.show(`${entityLabel} "${name}" criado!`, 'success');
  }

  updated(entityLabel: string, itemName: string): void {
    const name = (itemName ?? '').trim();
    this.show(`${entityLabel} "${name}" atualizado!`, 'info');
  }

  deleted(entityLabel: string, itemName: string): void {
    const name = (itemName ?? '').trim();
    this.show(`${entityLabel} "${name}" apagado com sucesso!`, 'error');
  }

  warning(message: string): void {
    this.show(message, 'warning');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  info(message: string): void {
    this.show(message, 'info');
  }

  success(message: string): void {
    this.show(message, 'success');
  }
}

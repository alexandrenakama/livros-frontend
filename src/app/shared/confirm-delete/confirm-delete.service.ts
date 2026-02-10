import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ConfirmDeleteState {
  visible: boolean;
  entity: string; // ex: "Ramo", "Grupo de Usuário"
  name: string;   // ex: "Casa Segura"
  onConfirm?: () => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDeleteService {
  private state$ = new BehaviorSubject<ConfirmDeleteState>({
    visible: false,
    entity: '',
    name: '',
  });

  confirm$ = this.state$.asObservable();

  open(entity: string, name: string, onConfirm: () => void): void {
    this.state$.next({
      visible: true,
      entity,
      name,
      onConfirm,
    });
  }

  close(): void {
    const cur = this.state$.value;
    this.state$.next({ ...cur, visible: false, onConfirm: undefined });
  }

  confirm(): void {
    const cur = this.state$.value;
    cur.onConfirm?.();
    this.close();
  }
}

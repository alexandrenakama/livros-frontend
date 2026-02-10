import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

import { ToastService, ToastItem } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css'],
})
export class ToastComponent {
  toasts$!: Observable<ToastItem[]>;

  constructor(private toastService: ToastService) {
    this.toasts$ = this.toastService.toastList$;
  }

  close(id: number): void {
    this.toastService.remove(id);
  }
}

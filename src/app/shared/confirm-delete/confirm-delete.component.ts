import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Observable } from 'rxjs';

import { ConfirmDeleteService, ConfirmDeleteState } from './confirm-delete.service';

@Component({
  selector: 'app-confirm-delete',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './confirm-delete.component.html',
  styleUrls: ['./confirm-delete.component.css'],
})
export class ConfirmDeleteComponent {
  state$!: Observable<ConfirmDeleteState>;

  constructor(private confirmService: ConfirmDeleteService) {
    this.state$ = this.confirmService.confirm$;
  }

  cancel(): void {
    this.confirmService.close();
  }

  confirm(): void {
    this.confirmService.confirm();
  }
}

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent {
  // valor do input de busca
  searchTerm = '';

  constructor(private router: Router) {}

  onSearch(): void {
    const termo = this.searchTerm.trim();
    if (!termo) return;

    // aqui você decide pra onde ir com o termo
    // exemplo: navegar pra uma rota de busca
    // this.router.navigate(['/pesquisa'], { queryParams: { q: termo } });

    console.log('Pesquisar:', termo);
  }

  onUserClick(): void {
    // aqui você pode abrir menu, modal, navegar pra perfil, etc.
    // this.router.navigate(['/perfil']);
    console.log('Clique no usuário');
  }
}

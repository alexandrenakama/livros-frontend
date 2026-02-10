import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import { Livro } from '../../store/Livro/livro.model';
import { API_CONFIG, ApiConfig } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class LivroService {
  private API: string;

  constructor(
    private http: HttpClient,
    @Inject(API_CONFIG) private config: ApiConfig
  ) {
    // ✅ é /livros (plural) no seu Swagger
    this.API = `${this.config.baseUrl}/livros`;
  }

  getAll(): Observable<Livro[]> {
    return this.http.get<Livro[]>(this.API);
  }

  getById(codL: number): Observable<Livro> {
    return this.http.get<Livro>(`${this.API}/${codL}`);
  }

  create(payload: Partial<Livro>): Observable<Livro> {
    return this.http.post<Livro>(this.API, payload);
  }

  update(codL: number, payload: Partial<Livro>): Observable<Livro> {
    return this.http.put<Livro>(`${this.API}/${codL}`, payload);
  }

  delete(codL: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${codL}`);
  }
}

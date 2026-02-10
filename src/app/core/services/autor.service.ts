import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import { Autor } from '../../store/Autor/autor.model';
import { API_CONFIG, ApiConfig } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class AutorService {
  private API: string;

  constructor(
    private http: HttpClient,
    @Inject(API_CONFIG) private config: ApiConfig
  ) {
    // ✅ se no Swagger for /autor (singular), troque aqui
    this.API = `${this.config.baseUrl}/autores`;
  }

  // READ (lista)
  getAll(): Observable<Autor[]> {
    return this.http.get<Autor[]>(this.API);
  }

  // READ (por id)
  getById(codAu: number): Observable<Autor> {
    return this.http.get<Autor>(`${this.API}/${codAu}`);
  }

  // CREATE (backend pode gerar codAu)
  create(payload: Partial<Autor>): Observable<Autor> {
    return this.http.post<Autor>(this.API, payload);
  }

  // UPDATE
  update(autor: Autor): Observable<Autor> {
    return this.http.put<Autor>(`${this.API}/${autor.codAu}`, autor);
  }

  // DELETE
  delete(codAu: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${codAu}`);
  }
}

import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import { Assunto } from '../../store/Assunto/assunto.model';
import { API_CONFIG, ApiConfig } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class AssuntoService {
  private API: string;

  constructor(
    private http: HttpClient,
    @Inject(API_CONFIG) private config: ApiConfig
  ) {
    this.API = `${this.config.baseUrl}/assuntos`;
  }

  getAll(): Observable<Assunto[]> {
    return this.http.get<Assunto[]>(this.API);
  }

  getById(codAs: number): Observable<Assunto> {
    return this.http.get<Assunto>(`${this.API}/${codAs}`);
  }

  create(payload: Pick<Assunto, 'descricao' | 'ativo'>): Observable<Assunto> {
    return this.http.post<Assunto>(this.API, payload);
  }

  update(codAs: number, payload: Pick<Assunto, 'descricao' | 'ativo'>): Observable<Assunto> {
    return this.http.put<Assunto>(`${this.API}/${codAs}`, payload);
  }

  delete(codAs: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${codAs}`);
  }
}

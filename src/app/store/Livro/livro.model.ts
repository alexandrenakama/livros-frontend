import { Autor } from '../Autor/autor.model';
import { Assunto } from '../Assunto/assunto.model';

export interface Livro {
  codL?: number;
  titulo: string;
  editora: string;
  edicao: number;
  anoPublicacao: string; // VARCHAR(4)
  valor: number;         // DECIMAL(10,2)
  ativo: boolean;

  autores?: Autor[];
  assuntos?: Assunto[];
}

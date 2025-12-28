import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Book } from '../../models/book.model';

@Injectable({
  providedIn: 'root'
})
export class BooksHttpService {

  private readonly apiUrl = environment.API_URL;
  private readonly pageSize = 10;

  constructor(private http: HttpClient) {}

  /**
   * Obtener libros por género (subject)
   */
  getBooksByGenre(
    genre: string,
    page: number,
    limit: number = this.pageSize
  ): Observable<Book[]> {

    const offset = (page - 1) * limit;

    const url = `${this.apiUrl}/subjects/${genre}.json?limit=${limit}&offset=${offset}`;

    return this.http.get<any>(url).pipe(
      map(response => this.mapToBooks(response.works || []))
    );
  }

  /**
   * Búsqueda general
   */
  searchBooks(
    term: string,
    page: number,
    limit: number = this.pageSize
  ): Observable<Book[]> {

    const offset = (page - 1) * limit;
    const encodedTerm = encodeURIComponent(term.trim());
    const url = `${this.apiUrl}/search.json?q=${encodedTerm}&limit=${limit}&offset=${offset}`;

    return this.http.get<any>(url).pipe(
      map(response => this.mapSearchToBooks(response.docs || []))
    );
  }

  /**
   * Mapper común
   */
  private mapToBooks(works: any[]): Book[] {
    return works.map(work => ({
      key: work.key?.replace('/works/', '') ?? '',
      title: work.title,
      authors: work.authors?.map((a: any) => a.name) ?? [],
      coverId: work.cover_id ?? null,
      publishYear: work.first_publish_year ?? null
    }));
  }

  private mapSearchToBooks(docs: any[]): Book[] {
    return docs.map(doc => ({
      key: doc.key?.replace('/works/', '') ?? '',
      title: doc.title,
      authors: doc.author_name ?? [],
      coverId: doc.cover_i ?? null,
      publishYear: doc.first_publish_year ?? null
    }));
  }

  /**
   * Obtener detalles completos de un libro
   */
  getBookDetail(key: string): Observable<Book> {
    const url = `${this.apiUrl}/works/${key}.json`;
    
    return this.http.get<any>(url).pipe(
      map(work => {
        // Obtener descripción si existe
        let description = null;
        if (work.description) {
          if (typeof work.description === 'string') {
            description = work.description;
          } else if (work.description.value) {
            description = work.description.value;
          }
        }

        return {
          key: key,
          title: work.title ?? '',
          authors: work.authors?.map((a: any) => a.author?.key ? 
            a.author.name ?? a.name ?? 'Autor desconocido' : 
            (a.name ?? 'Autor desconocido')) ?? [],
          coverId: work.covers?.[0] ?? null,
          publishYear: work.first_publish_year ?? work.publish_date ?? null,
          description: description
        } as Book;
      })
    );
  }
}

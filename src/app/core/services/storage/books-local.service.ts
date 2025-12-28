import { Injectable } from '@angular/core';
import { SqliteService } from '../storage/sqlite.service';
import { Book } from '../../models/book.model';

@Injectable({
  providedIn: 'root'
})
export class BooksLocalService {

  constructor(private sqliteService: SqliteService) {}

  async saveBooks(books: Book[], genre?: string): Promise<void> {
    await this.sqliteService.init();
    
    for (const book of books) {
      await this.sqliteService.addBook({
        ...book,
        genre: book.genre || genre || ''
      });
    }
  }

  async getBooksByGenre(
    genre: string,
    limit = 10,
    offset = 0
  ): Promise<Book[]> {
    await this.sqliteService.init();
    return await this.sqliteService.getBooksByGenre(genre, limit, offset);
  }

  async searchBooks(term: string, limit = 10, offset = 0): Promise<Book[]> {
    await this.sqliteService.init();
    return await this.sqliteService.searchBooks(term, limit, offset);
  }

  async getBookByKey(key: string): Promise<Book | null> {
    await this.sqliteService.init();
    return await this.sqliteService.getBookByKey(key);
  }
}

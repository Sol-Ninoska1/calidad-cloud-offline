import { Book } from './book.model';

export interface CustomList {
  id: number;
  name: string;
  books: Book[];
}

export interface Book {
  key: string;              // id real de Open Library
  title: string;
  authors: string[];
  genre?: string | null;
  coverId?: number | null;
  publishYear?: number | null;
  description?: string | null;
}

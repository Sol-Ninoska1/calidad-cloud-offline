import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Book } from '../../models/book.model';
import { CustomList } from '../../models/custom-list.model';
import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection,
  capSQLiteResult
} from '@capacitor-community/sqlite';

@Injectable({
  providedIn: 'root'
})
export class SqliteService {
  isService: boolean = false;
  platform: string = '';
  sqlitePlugin: any;
  native: boolean = false;
  private sqlite!: SQLiteConnection;
  private db!: SQLiteDBConnection;
  private readonly dbName = 'books_database.db';
  private initialized = false;

  constructor() {
    this.platform = Capacitor.getPlatform();
    if (this.platform === 'ios' || this.platform === 'android') {
      this.native = true;
    }
    this.sqlitePlugin = CapacitorSQLite;
    this.sqlite = new SQLiteConnection(this.sqlitePlugin);
    this.isService = true;
  }

  async init(): Promise<void> {
    if (this.initialized && this.db) {
      return;
    }

    try {
      console.log(`[SQLite] Inicializando en plataforma: ${this.platform}`);
      
      if (this.platform === 'web') {
        // Verificar si el elemento jeep-sqlite existe, si no, crearlo y configurarlo
        let jeepSqliteElement = document.querySelector('jeep-sqlite') as any;
        if (!jeepSqliteElement) {
          jeepSqliteElement = document.createElement('jeep-sqlite');
          (jeepSqliteElement as any).setAttribute('wasm-path', '/assets');
          (jeepSqliteElement as any).setAttribute('auto-save', 'true');
          document.body.appendChild(jeepSqliteElement);
        }
        // Esperar a que el elemento esté definido
        await customElements.whenDefined('jeep-sqlite');
        await this.sqlite.initWebStore();
      }

      // Verificar si ya existe una conexión
      const isConn = await this.sqlite.isConnection(this.dbName, false);
      console.log(`[SQLite] Conexión existente: ${isConn.result}`);
      
      if (isConn.result) {
        this.db = await this.sqlite.retrieveConnection(this.dbName, false);
        console.log(`[SQLite] Conexión recuperada`);
      } else {
        this.db = await this.sqlite.createConnection(this.dbName, false, 'no-encryption', 1, false);
        console.log(`[SQLite] Nueva conexión creada`);
      }

      if (!this.db) {
        throw new Error('No se pudo crear la conexión a la base de datos');
      }

      await this.db.open();
      console.log(`[SQLite] Base de datos abierta`);
      
      await this.createTables();
      console.log(`[SQLite] Tablas creadas/verificadas`);

      this.initialized = true;
      console.log(`[SQLite] Inicialización completada exitosamente`);
    } catch (error) {
      console.error('[SQLite] Error en init:', error);
      this.initialized = false;
      this.db = null as any;
      throw error;
    }
  }


  private async createTables(): Promise<void> {
    const query = `
      CREATE TABLE IF NOT EXISTS books (
        key TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        authors TEXT NOT NULL,
        genre TEXT,
        coverId INTEGER,
        publishYear INTEGER,
        description TEXT
      );
      CREATE TABLE IF NOT EXISTS lists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
      );
      CREATE TABLE IF NOT EXISTS list_books (
        listId INTEGER NOT NULL,
        bookKey TEXT NOT NULL,
        PRIMARY KEY (listId, bookKey),
        FOREIGN KEY (listId) REFERENCES lists(id),
        FOREIGN KEY (bookKey) REFERENCES books(key)
      );
    `;
    await this.db.execute(query);
  }

  private async ensureConnection(): Promise<void> {
    if (!this.initialized || !this.db) {
      await this.init();
    }
    
    // Verificar que la conexión esté realmente abierta
    if (!this.db) {
      throw new Error('La conexión a la base de datos no está disponible');
    }
  }

  // CRUD para Libros
  async addBook(book: any): Promise<void> {
    await this.ensureConnection();
    const query = `
      INSERT OR REPLACE INTO books (key, title, authors, genre, coverId, publishYear, description)
      VALUES (?, ?, ?, ?, ?, ?, ?);
    `;
    const values = [
      book.key,
      book.title,
      JSON.stringify(book.authors),
      book.genre,
      book.coverId,
      book.publishYear,
      book.description
    ];
    try {
      await this.db.run(query, values);
    } catch (error) {
      // Error al agregar libro
    }
  }

  async getBooksByGenre(genre: string, limit?: number, offset?: number): Promise<Book[]> {
    await this.ensureConnection();
    let query = `SELECT * FROM books WHERE genre = ?`;
    const params: any[] = [genre];
    
    if (limit !== undefined) {
      query += ` LIMIT ?`;
      params.push(limit);
      if (offset !== undefined) {
        query += ` OFFSET ?`;
        params.push(offset);
      }
    }
    
    try {
      const result = await this.db.query(query, params);
      if (!result.values) return [];
      
      return result.values.map((row: any) => ({
        key: row.key,
        title: row.title,
        authors: typeof row.authors === 'string' ? JSON.parse(row.authors) : row.authors,
        genre: row.genre,
        coverId: row.coverId,
        publishYear: row.publishYear,
        description: row.description
      })) as Book[];
    } catch (error) {
      return [];
    }
  }

  async searchBooks(term: string, limit?: number, offset?: number): Promise<Book[]> {
    await this.ensureConnection();
    const searchTerm = `%${term}%`;
    let query = `SELECT * FROM books WHERE title LIKE ? OR authors LIKE ?`;
    const params: any[] = [searchTerm, searchTerm];
    
    if (limit !== undefined) {
      query += ` LIMIT ?`;
      params.push(limit);
      if (offset !== undefined) {
        query += ` OFFSET ?`;
        params.push(offset);
      }
    }
    
    try {
      const result = await this.db.query(query, params);
      if (!result.values) return [];
      
      return result.values.map((row: any) => ({
        key: row.key,
        title: row.title,
        authors: typeof row.authors === 'string' ? JSON.parse(row.authors) : row.authors,
        genre: row.genre,
        coverId: row.coverId,
        publishYear: row.publishYear,
        description: row.description
      })) as Book[];
    } catch (error) {
      return [];
    }
  }

  async getBookByKey(key: string): Promise<Book | null> {
    await this.ensureConnection();
    const query = `SELECT * FROM books WHERE key = ?;`;
    try {
      const result = await this.db.query(query, [key]);
      if (result.values && result.values.length > 0) {
        const row = result.values[0] as any;
        return {
          key: row.key,
          title: row.title,
          authors: typeof row.authors === 'string' ? JSON.parse(row.authors) : row.authors,
          genre: row.genre,
          coverId: row.coverId,
          publishYear: row.publishYear,
          description: row.description
        } as Book;
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  async deleteBook(key: string): Promise<void> {
    await this.ensureConnection();
    const query = `DELETE FROM books WHERE key = ?;`;
    try {
      await this.db.run(query, [key]);
    } catch (error) {
      // Error al eliminar libro
    }
  }

  // CRUD para Listas Personalizadas
  async addList(name: string): Promise<boolean> {
    await this.ensureConnection();
    const trimmedName = name.trim();
    
    if (!trimmedName || trimmedName.length === 0) {
      return false;
    }
    
    const lists = await this.getLists();
    if (lists.length >= 3) {
      return false;
    }
    
    const nameExists = lists.some(l => l.name.toLowerCase() === trimmedName.toLowerCase());
    if (nameExists) {
      return false;
    }
    
    const query = `INSERT INTO lists (name) VALUES (?);`;
    try {
      await this.db.run(query, [trimmedName]);
      return true;
    } catch (error) {
      return false;
    }
  }

  async getLists(): Promise<CustomList[]> {
    try {
      await this.ensureConnection();
      const query = `SELECT * FROM lists ORDER BY name;`;
      const result = await this.db.query(query);
      
      if (!result.values || result.values.length === 0) {
        return [];
      }
      
      // Cargar libros para cada lista
      const lists = await Promise.all(
        (result.values as any[]).map(async (row) => {
          const books = await this.getBooksInList(row.id);
          return {
            id: row.id,
            name: row.name,
            books: books
          } as CustomList;
        })
      );
      
      return lists;
    } catch (error) {
      console.error('Error en getLists:', error);
      return [];
    }
  }

  async deleteList(id: number): Promise<void> {
    await this.ensureConnection();
    const query = `DELETE FROM lists WHERE id = ?;`;
    try {
      await this.db.run(query, [id]);
    } catch (error) {
      // Error al eliminar lista
    }
  }

  async addBookToList(listId: number, bookKey: string): Promise<boolean> {
    await this.ensureConnection();
    // Evitar duplicados
    const books = await this.getBooksInList(listId);
    if (books.some(b => b.key === bookKey)) {
      return false;
    }
    const query = `INSERT INTO list_books (listId, bookKey) VALUES (?, ?);`;
    try {
      await this.db.run(query, [listId, bookKey]);
      return true;
    } catch (error) {
      return false;
    }
  }

  async getBooksInList(listId: number): Promise<Book[]> {
    await this.ensureConnection();
    const query = `
      SELECT b.* FROM books b
      INNER JOIN list_books lb ON b.key = lb.bookKey
      WHERE lb.listId = ?;
    `;
    try {
      const result = await this.db.query(query, [listId]);
      if (!result.values) return [];
      
      return result.values.map((row: any) => ({
        key: row.key,
        title: row.title,
        authors: typeof row.authors === 'string' ? JSON.parse(row.authors) : row.authors,
        genre: row.genre,
        coverId: row.coverId,
        publishYear: row.publishYear,
        description: row.description
      })) as Book[];
    } catch (error) {
      return [];
    }
  }

  async updateListName(id: number, newName: string): Promise<boolean> {
    await this.ensureConnection();
    const trimmedName = newName.trim();
    
    // Validar nombre no vacío
    if (!trimmedName || trimmedName.length === 0) {
      return false;
    }
    
    // Validar que no exista otra lista con el mismo nombre (case-insensitive)
    const lists = await this.getLists();
    const nameExists = lists.some(l => l.id !== id && l.name.toLowerCase() === trimmedName.toLowerCase());
    if (nameExists) {
      return false;
    }
    
    const query = `UPDATE lists SET name = ? WHERE id = ?;`;
    try {
      await this.db.run(query, [trimmedName, id]);
      return true;
    } catch (error) {
      return false;
    }
  }

  async removeBookFromList(listId: number, bookKey: string): Promise<void> {
    await this.ensureConnection();
    const query = `DELETE FROM list_books WHERE listId = ? AND bookKey = ?;`;
    try {
      await this.db.run(query, [listId, bookKey]);
    } catch (error) {
      // Error al remover libro de lista
    }
  }

  getDB(): SQLiteDBConnection {
    return this.db;
  }

    async isDatabase(database: string): Promise<capSQLiteResult> {
    if (this.sqlite != null) {
      try {
        return Promise.resolve(await this.sqlite.isDatabase(database));
      } catch (err) {
        return Promise.reject(new Error(String(err)));
      }
    } else {
      return Promise.reject(new Error(`no connection open`));
    }
  }

    /**
   * Close a connection to a database
   * @param database 
   */
  async closeConnection(database: string): Promise<void> {
    if (this.sqlite != null) {
      try {
        await this.sqlite.closeConnection(database, false);
        return Promise.resolve();
      } catch (err) {
        return Promise.reject(new Error(String(err)));
      }
    } else {
      return Promise.reject(new Error(`no connection open for ${database}`));
    }
  }

   /**
   * Add "SQLite" suffix to old database's names
   */
  async addSQLiteSuffix(folderPath?: string, dbNameList?: string[]): Promise<void> {
    if (!this.native) {
      return Promise.reject(new Error(`Not implemented for ${this.platform} platform`));
    }
    if (this.sqlite != null) {
      try {
        const path: string = folderPath ? folderPath : "default";
        const dbList: string[] = dbNameList ? dbNameList : [];
        return Promise.resolve(await this.sqlite.addSQLiteSuffix(path, dbList));
      } catch (err) {
        return Promise.reject(new Error(String(err)));
      }
    } else {
      return Promise.reject(new Error(`no connection open`));
    }
  }

   /**
   * Delete a database
   * @param database
   */
  async deleteDatabase(database: string): Promise<void> {
    if (this.sqlitePlugin != null) {
      try {
        await this.sqlitePlugin.deleteDatabase({ database: database, readonly: false });
        return Promise.resolve();
      } catch (err) {
        return Promise.reject(new Error(String(err)));
      }
    } else {
      return Promise.reject(new Error(`no connection open for ${database}`));
    }
  }
  /**
   * Check Connections Consistency
   * @returns 
   */
  async checkConnectionsConsistency(): Promise<capSQLiteResult> {
    if (this.sqlite != null) {
      try {
        const res = await this.sqlite.checkConnectionsConsistency();
        return Promise.resolve(res);
      } catch (err) {
        return Promise.reject(new Error(String(err)));
      }
    } else {
      return Promise.reject(new Error(`no connection open`));
    }
  }
    /**
   * Check if connection exists
   * @param database 
   */
  async isConnection(database: string): Promise<capSQLiteResult> {
    if (this.sqlite != null) {
      try {
        return Promise.resolve(await this.sqlite.isConnection(database, false));
      } catch (err) {
        return Promise.reject(new Error(String(err)));
      }
    } else {
      return Promise.reject(new Error(`no connection open`));
    }
  }
  /**
   * Retrieve an existing connection to a database
   * @param database 
   */
  async retrieveConnection(database: string):
    Promise<SQLiteDBConnection> {
    if (this.sqlite != null) {
      try {
        return Promise.resolve(await this.sqlite.retrieveConnection(database, false));
      } catch (err) {
        return Promise.reject(new Error(String(err)));
      }
    } else {
      return Promise.reject(new Error(`no connection open for ${database}`));
    }
  }
   /**
   * Create a connection to a database
   * @param database 
   * @param encrypted 
   * @param mode 
   * @param version 
   */
  async createConnection(database: string, encrypted: boolean,
    mode: string, version: number
  ): Promise<SQLiteDBConnection> {
    if (this.sqlite != null) {
      try {
        /*                if(encrypted) {
                            if(this.native) {
                                const isSet = await this.sqlite.isSecretStored()
                                if(!isSet.result) {
                                    return Promise.reject(new Error(`no secret phrase registered`));
                                }
                            }
                        }
        */
        const db: SQLiteDBConnection = await this.sqlite.createConnection(
          database, encrypted, mode, version, false);
        if (db != null) {
          return Promise.resolve(db);
        } else {
          return Promise.reject(new Error(`no db returned is null`));
        }
      } catch (err) {
        return Promise.reject(new Error(String(err)));
      }
    } else {
      return Promise.reject(new Error(`no connection open for ${database}`));
    }
  }
  /**
   * Save a database to store
   * @param database 
   */
  async saveToStore(database: string): Promise<void> {
    if (this.platform !== 'web') {
      return Promise.reject(new Error(`not implemented for this platform: ${this.platform}`));
    }
    if (this.sqlite != null) {
      try {
        await this.sqlite.saveToStore(database);
        return Promise.resolve();
      } catch (err) {
        return Promise.reject(new Error(String(err)));
      }
    } else {
      return Promise.reject(new Error(`no connection open for ${database}`));
    }
  }



}

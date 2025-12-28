import { SqliteService } from './sqlite.service';

describe('SqliteService', () => {
  let service: SqliteService;

  beforeEach(() => {
    service = new SqliteService();
    spyOn(service as any, 'ensureConnection').and.returnValue(Promise.resolve());
    // Mock db object
    (service as any).db = {
      run: jasmine.createSpy('run').and.returnValue(Promise.resolve()),
      query: jasmine.createSpy('query').and.returnValue(Promise.resolve({ values: [] }))
    };
  });

  it('no permite crear más de 3 listas', async () => {
    spyOn(service, 'getLists').and.returnValue(Promise.resolve([
      { id: 1, name: 'Lista1', books: [] },
      { id: 2, name: 'Lista2', books: [] },
      { id: 3, name: 'Lista3', books: [] }
    ]));
    const result = await service.addList('Nueva');
    expect(result).toBeFalse();
  });

  it('no permite nombres vacíos o duplicados', async () => {
    spyOn(service, 'getLists').and.returnValue(Promise.resolve([{ id: 1, name: 'Lista1', books: [] }]));
    expect(await service.addList('')).toBeFalse();
    expect(await service.addList('Lista1')).toBeFalse();
  });

  it('evita duplicados al agregar libro a lista', async () => {
    spyOn(service, 'getBooksInList').and.returnValue(Promise.resolve([{ key: '1', title: '', authors: [] }]));
    const result = await service.addBookToList(1, '1');
    expect(result).toBeFalse();
  });

  it('permite eliminar libros de una lista', async () => {
    const spy = (service as any).db.run;
    await service.removeBookFromList(1, '1');
    expect(spy).toHaveBeenCalled();
  });

  it('maneja errores en CRUD', async () => {
    (service as any).db.run.and.returnValue(Promise.reject('error'));
    try {
      await service.addBook({ key: '1', title: '', authors: [] });
    } catch (e) {
      expect(e).toBeDefined();
    }
  });
});
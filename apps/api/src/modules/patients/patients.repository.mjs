import { indexById, paginateByCursor } from '../../../../../packages/database/src/index.mjs';
export class PatientsRepository {
  constructor(store) {
    this.store = store;
  }
  indexCollection(items) {
    return indexById(items);
  }
  paginate(items, opts) {
    return paginateByCursor(items, opts);
  }
}

import { indexById, paginateByCursor } from '../../../../../packages/database/src/index.mjs';
export class ConsultationsRepository {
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

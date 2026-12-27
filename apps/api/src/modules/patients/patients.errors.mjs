import { HttpError } from '../../common/errors.mjs';
export class PatientsDomainError extends HttpError {
  constructor(code, message, statusCode = 400) {
    super(statusCode, code, message);
  }
}

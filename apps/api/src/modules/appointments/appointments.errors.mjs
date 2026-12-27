import { HttpError } from '../../common/errors.mjs';
export class AppointmentsDomainError extends HttpError {
  constructor(code, message, statusCode = 400) {
    super(statusCode, code, message);
  }
}

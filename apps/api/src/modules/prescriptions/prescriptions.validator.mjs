export function validatePrescriptionsInput(payload = {}) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Request payload must be a JSON object.');
  }
  return payload;
}

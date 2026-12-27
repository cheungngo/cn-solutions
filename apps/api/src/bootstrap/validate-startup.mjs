import { loadAndValidateConfig } from '../../../../packages/configuration/src/index.mjs';

export function validateApplicationStartup(env = process.env) {
  return loadAndValidateConfig(env);
}

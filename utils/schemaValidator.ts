import * as fs from 'fs';

import Ajv, { type AnySchema, type ValidateFunction } from 'ajv';

const ajv = new Ajv({ allErrors: true });
const validatorCache = new Map<string, ValidateFunction>();

export type SchemaValidationResult = {
  valid: boolean;
  errors: string;
};

/**
 * Validate a value against a JSON schema file using ajv.
 * Compiled validators are cached per schema path for reuse across tests.
 */
export function validateSchema(schemaPath: string, data: unknown): SchemaValidationResult {
  let validate = validatorCache.get(schemaPath);
  if (!validate) {
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8')) as AnySchema;
    validate = ajv.compile(schema);
    validatorCache.set(schemaPath, validate);
  }

  const valid = validate(data);
  return {
    valid,
    errors: valid ? '' : ajv.errorsText(validate.errors, { separator: '\n' }),
  };
}

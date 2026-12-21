import { NewCompany } from '../models/company';

export const IMPORT_FIELD_SEPARATOR = '\t\t';

export function buildCompanyImportFile(company: NewCompany): File {
  const fields: Array<string | number> = [company.name.trim(), company.maxContacts];

  if (company.maxContactAge !== null) {
    fields.push(company.maxContactAge);
  }

  const content = `${fields.join(IMPORT_FIELD_SEPARATOR)}\r\n`;
  return new File([content], 'new-company.txt', { type: 'text/plain' });
}

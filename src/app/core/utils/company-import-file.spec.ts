import { buildCompanyImportFile, IMPORT_FIELD_SEPARATOR } from './company-import-file';

describe('buildCompanyImportFile', () => {
  it('builds a one-line double-tab separated file including the age limit', async () => {
    const file = buildCompanyImportFile({ name: '  Orbit9™  ', maxContacts: 2, maxContactAge: 30 });

    expect(file.name).toBe('new-company.txt');
    expect(file.type).toBe('text/plain');
    expect(await file.text()).toBe(['Orbit9™', '2', '30'].join(IMPORT_FIELD_SEPARATOR) + '\r\n');
  });

  it('omits the age limit when it is not specified', async () => {
    const file = buildCompanyImportFile({
      name: 'Nova9@Labs',
      maxContacts: 5,
      maxContactAge: null,
    });

    expect(await file.text()).toBe(['Nova9@Labs', '5'].join(IMPORT_FIELD_SEPARATOR) + '\r\n');
  });
});

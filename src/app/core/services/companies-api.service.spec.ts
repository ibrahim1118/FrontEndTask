import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { CompaniesApiService } from './companies-api.service';

describe('CompaniesApiService', () => {
  let service: CompaniesApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(CompaniesApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('loads companies and normalizes missing fields and contacts', () => {
    service.getCompanies().subscribe((companies) => {
      expect(companies).toEqual([
        {
          id: 1,
          name: 'the7™',
          maxContacts: 2,
          maxContactAge: 35,
          contacts: [
            {
              id: 10,
              companyId: 1,
              name: 'Layla Hassan',
              phoneNumber: '+20 100 555 0199',
              birthday: '1996-12-20',
            },
          ],
        },
        { id: 2, name: '', maxContacts: 1, maxContactAge: null, contacts: [] },
      ]);
    });

    const request = httpTesting.expectOne('/api/companies');
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        id: 1,
        name: 'the7™',
        maxContacts: 2,
        maxContactAge: 35,
        contacts: [
          {
            id: 10,
            companyId: 1,
            name: 'Layla Hassan',
            phoneNumber: '+20 100 555 0199',
            birthday: '1996-12-20',
          },
        ],
      },
      { id: 2, name: null, maxContacts: 1, maxContactAge: null, contacts: null },
    ]);
  });

  it('loads a single company', () => {
    service.getCompany(7).subscribe((company) => {
      expect(company.name).toBe('Orbit9™');
      expect(company.contacts).toEqual([]);
    });

    const request = httpTesting.expectOne('/api/companies/7');
    expect(request.request.method).toBe('GET');
    request.flush({ id: 7, name: 'Orbit9™', maxContacts: 2, maxContactAge: 30, contacts: null });
  });

  it('deletes a company and its contacts', () => {
    service.deleteCompany(7).subscribe();
    service.deleteContact(7, 3).subscribe();

    const companyRequest = httpTesting.expectOne('/api/companies/7');
    expect(companyRequest.request.method).toBe('DELETE');
    companyRequest.flush(null, { status: 204, statusText: 'No Content' });

    const contactRequest = httpTesting.expectOne('/api/companies/7/contacts/3');
    expect(contactRequest.request.method).toBe('DELETE');
    contactRequest.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('trims contact fields before posting them', () => {
    service
      .createContact(7, {
        name: '  Layla Hassan  ',
        phoneNumber: '  +20 100 555 0199  ',
        birthday: '1996-12-20',
      })
      .subscribe((contact) => {
        expect(contact.name).toBe('Layla Hassan');
      });

    const request = httpTesting.expectOne('/api/companies/7/contacts');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'Layla Hassan',
      phoneNumber: '+20 100 555 0199',
      birthday: '1996-12-20',
    });
    request.flush({
      id: 11,
      companyId: 7,
      name: 'Layla Hassan',
      phoneNumber: '+20 100 555 0199',
      birthday: '1996-12-20',
    });
  });

  it('uploads the selected file through the importer and normalizes the result', async () => {
    const file = new File(['the7™\t\t2\r\n'], 'companies.txt', { type: 'text/plain' });
    let receivedResult: unknown;

    service.importCompanies(file).subscribe((result) => (receivedResult = result));

    const request = httpTesting.expectOne('/api/companies');
    expect(request.request.method).toBe('POST');
    expect(request.request.body instanceof FormData).toBe(true);

    const uploaded = (request.request.body as FormData).get('file') as File;
    expect(uploaded.name).toBe('companies.txt');
    expect(await uploaded.text()).toBe('the7™\t\t2\r\n');

    request.flush({
      totalLines: 2,
      importedCompanies: 1,
      skippedCompanies: 1,
      importedContacts: 0,
      skippedContacts: 0,
      messages: null,
    });

    expect(receivedResult).toEqual({
      totalLines: 2,
      importedCompanies: 1,
      skippedCompanies: 1,
      importedContacts: 0,
      skippedContacts: 0,
      messages: [],
    });
  });

  it('creates a company by sending a one-line import file', async () => {
    service.createCompany({ name: ' Orbit9™ ', maxContacts: 2, maxContactAge: 30 }).subscribe();

    const request = httpTesting.expectOne('/api/companies');
    expect(request.request.method).toBe('POST');

    const uploaded = (request.request.body as FormData).get('file') as File;
    expect(uploaded.name).toBe('new-company.txt');
    expect(await uploaded.text()).toBe('Orbit9™\t\t2\t\t30\r\n');

    request.flush({
      totalLines: 1,
      importedCompanies: 1,
      skippedCompanies: 0,
      importedContacts: 0,
      skippedContacts: 0,
      messages: [],
    });
  });

  it('omits the age limit when creating a company without one', async () => {
    service.createCompany({ name: 'Nova9@Labs', maxContacts: 3, maxContactAge: null }).subscribe();

    const request = httpTesting.expectOne('/api/companies');
    const uploaded = (request.request.body as FormData).get('file') as File;
    expect(await uploaded.text()).toBe('Nova9@Labs\t\t3\r\n');

    request.flush({
      totalLines: 1,
      importedCompanies: 1,
      skippedCompanies: 0,
      importedContacts: 0,
      skippedContacts: 0,
      messages: [],
    });
  });
});

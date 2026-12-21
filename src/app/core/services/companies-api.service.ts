import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import {
  Company,
  CompanyDto,
  Contact,
  ContactDto,
  CreateContactRequest,
  CreateContactRequestDto,
  ImportResult,
  ImportResultDto,
  NewCompany,
} from '../models/company';
import { buildCompanyImportFile } from '../utils/company-import-file';

@Injectable({ providedIn: 'root' })
export class CompaniesApiService {
  private readonly http = inject(HttpClient);
  private readonly companiesUrl = '/api/companies';

  getCompanies(): Observable<Company[]> {
    return this.http
      .get<CompanyDto[]>(this.companiesUrl)
      .pipe(map((companies) => companies.map(toCompany)));
  }

  getCompany(id: number): Observable<Company> {
    return this.http.get<CompanyDto>(`${this.companiesUrl}/${id}`).pipe(map(toCompany));
  }

  deleteCompany(id: number): Observable<void> {
    return this.http.delete<void>(`${this.companiesUrl}/${id}`);
  }

  createContact(companyId: number, request: CreateContactRequest): Observable<Contact> {
    const payload: CreateContactRequestDto = {
      name: request.name.trim(),
      phoneNumber: request.phoneNumber.trim(),
      birthday: request.birthday,
    };

    return this.http
      .post<ContactDto>(`${this.companiesUrl}/${companyId}/contacts`, payload)
      .pipe(map(toContact));
  }

  deleteContact(companyId: number, contactId: number): Observable<void> {
    return this.http.delete<void>(`${this.companiesUrl}/${companyId}/contacts/${contactId}`);
  }

  importCompanies(file: File): Observable<ImportResult> {
    const formData = new FormData();
    formData.append('file', file, file.name);

    return this.http.post<ImportResultDto>(this.companiesUrl, formData).pipe(map(toImportResult));
  }

  // The API exposes company creation only through its importer, so the form builds a one-line file.
  createCompany(company: NewCompany): Observable<ImportResult> {
    return this.importCompanies(buildCompanyImportFile(company));
  }
}

function toCompany(dto: CompanyDto): Company {
  return {
    id: dto.id,
    name: dto.name ?? '',
    maxContacts: dto.maxContacts,
    maxContactAge: dto.maxContactAge,
    contacts: (dto.contacts ?? []).map(toContact),
  };
}

function toContact(dto: ContactDto): Contact {
  return {
    id: dto.id,
    companyId: dto.companyId,
    name: dto.name ?? '',
    phoneNumber: dto.phoneNumber ?? '',
    birthday: dto.birthday,
  };
}

function toImportResult(dto: ImportResultDto): ImportResult {
  return {
    totalLines: dto.totalLines,
    importedCompanies: dto.importedCompanies,
    skippedCompanies: dto.skippedCompanies,
    importedContacts: dto.importedContacts,
    skippedContacts: dto.skippedContacts,
    messages: dto.messages ?? [],
  };
}

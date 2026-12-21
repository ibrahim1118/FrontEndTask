export interface Contact {
  id: number;
  companyId: number;
  name: string;
  phoneNumber: string;
  birthday: string;
}

export interface Company {
  id: number;
  name: string;
  maxContacts: number;
  maxContactAge: number | null;
  contacts: Contact[];
}

export interface CreateContactRequest {
  name: string;
  phoneNumber: string;
  birthday: string;
}

export interface NewCompany {
  name: string;
  maxContacts: number;
  maxContactAge: number | null;
}

export interface ImportResult {
  totalLines: number;
  importedCompanies: number;
  skippedCompanies: number;
  importedContacts: number;
  skippedContacts: number;
  messages: string[];
}

export interface CompanyDto {
  id: number;
  name: string | null;
  maxContacts: number;
  maxContactAge: number | null;
  contacts: ContactDto[] | null;
}

export interface ContactDto {
  id: number;
  companyId: number;
  name: string | null;
  phoneNumber: string | null;
  birthday: string;
}

export interface CreateContactRequestDto {
  name: string;
  phoneNumber: string;
  birthday: string;
}

export interface ImportResultDto {
  totalLines: number;
  importedCompanies: number;
  skippedCompanies: number;
  importedContacts: number;
  skippedContacts: number;
  messages: string[] | null;
}

import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'companies',
  },
  {
    path: 'companies',
    title: 'Companies | Addressary',
    loadComponent: () => import('./features/companies/companies-page').then((m) => m.CompaniesPage),
  },
  {
    path: 'companies/new',
    title: 'Add company | Addressary',
    loadComponent: () =>
      import('./features/add-company/add-company-page').then((m) => m.AddCompanyPage),
  },
  {
    path: 'companies/:id',
    title: 'Company details | Addressary',
    loadComponent: () =>
      import('./features/company-detail/company-detail-page').then((m) => m.CompanyDetailPage),
  },
  {
    path: 'companies/:id/contacts/new',
    title: 'Add contact | Addressary',
    loadComponent: () =>
      import('./features/add-contact/add-contact-page').then((m) => m.AddContactPage),
  },
  {
    path: 'import',
    title: 'Import companies | Addressary',
    loadComponent: () =>
      import('./features/import-companies/import-companies-page').then(
        (m) => m.ImportCompaniesPage,
      ),
  },
  {
    path: '**',
    redirectTo: 'companies',
  },
];

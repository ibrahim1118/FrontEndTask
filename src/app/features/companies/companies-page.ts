import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { Company } from '../../core/models/company';
import { CompaniesApiService } from '../../core/services/companies-api.service';
import { NotificationService } from '../../core/services/notification.service';
import { getApiErrorMessage } from '../../core/utils/api-error';
import { monogram } from '../../core/utils/display';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-companies-page',
  imports: [RouterLink, Icon],
  templateUrl: './companies-page.html',
  styleUrl: './companies-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompaniesPage implements OnInit {
  private readonly api = inject(CompaniesApiService);
  private readonly notifications = inject(NotificationService);

  protected readonly companies = signal<Company[]>([]);
  protected readonly loading = signal(true);
  protected readonly refreshing = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly searchTerm = signal('');
  protected readonly deletingId = signal<number | null>(null);

  protected readonly totalContacts = computed(() =>
    this.companies().reduce((total, company) => total + company.contacts.length, 0),
  );

  protected readonly fullCompanies = computed(
    () => this.companies().filter((company) => this.isFull(company)).length,
  );

  protected readonly filteredCompanies = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();

    if (!query) {
      return this.companies();
    }

    return this.companies().filter(
      (company) =>
        company.name.toLowerCase().includes(query) ||
        company.contacts.some(
          (contact) =>
            contact.name.toLowerCase().includes(query) ||
            contact.phoneNumber.toLowerCase().includes(query),
        ),
    );
  });

  protected readonly monogram = monogram;

  ngOnInit(): void {
    this.loadCompanies();
  }

  protected loadCompanies(manual = false): void {
    if (manual) {
      this.refreshing.set(true);
    } else {
      this.loading.set(true);
      this.error.set(null);
    }

    this.api.getCompanies().subscribe({
      next: (companies) => {
        this.companies.set(companies);
        this.loading.set(false);
        this.refreshing.set(false);
      },
      error: (error: unknown) => {
        const message = getApiErrorMessage(error, 'Could not load companies.');
        this.loading.set(false);
        this.refreshing.set(false);

        if (manual) {
          this.notifications.error('Refresh failed', message);
        } else {
          this.error.set(message);
        }
      },
    });
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected clearSearch(): void {
    this.searchTerm.set('');
  }

  protected deleteCompany(company: Company): void {
    const confirmed = window.confirm(
      `Delete "${company.name}" and all of its contacts? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    this.deletingId.set(company.id);

    this.api.deleteCompany(company.id).subscribe({
      next: () => {
        this.companies.update((companies) => companies.filter((item) => item.id !== company.id));
        this.deletingId.set(null);
        this.notifications.success(
          'Company deleted',
          `"${company.name}" was removed from the address book.`,
        );
      },
      error: (error: unknown) => {
        this.deletingId.set(null);
        this.notifications.error(
          'Could not delete company',
          getApiErrorMessage(error, 'Please try again.'),
        );
      },
    });
  }

  protected isFull(company: Company): boolean {
    return company.contacts.length >= company.maxContacts;
  }

  protected capacityPercent(company: Company): number {
    if (company.maxContacts <= 0) {
      return 100;
    }

    return Math.min(100, (company.contacts.length / company.maxContacts) * 100);
  }
}

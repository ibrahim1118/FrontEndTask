import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Company, Contact } from '../../core/models/company';
import { CompaniesApiService } from '../../core/services/companies-api.service';
import { NotificationService } from '../../core/services/notification.service';
import { getApiErrorMessage } from '../../core/utils/api-error';
import { calculateAge, formatDateOnly } from '../../core/utils/date-only';
import { monogram } from '../../core/utils/display';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-company-detail-page',
  imports: [RouterLink, Icon],
  templateUrl: './company-detail-page.html',
  styleUrl: './company-detail-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanyDetailPage implements OnInit {
  private readonly api = inject(CompaniesApiService);
  private readonly notifications = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly company = signal<Company | null>(null);
  protected readonly loading = signal(true);
  protected readonly notFound = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly deletingCompany = signal(false);
  protected readonly deletingContactId = signal<number | null>(null);

  protected readonly isFull = computed(() => {
    const company = this.company();
    return company ? company.contacts.length >= company.maxContacts : false;
  });

  protected readonly remainingSlots = computed(() => {
    const company = this.company();
    return company ? Math.max(0, company.maxContacts - company.contacts.length) : 0;
  });

  protected readonly capacityPercent = computed(() => {
    const company = this.company();

    if (!company) {
      return 0;
    }

    if (company.maxContacts <= 0) {
      return 100;
    }

    return Math.min(100, (company.contacts.length / company.maxContacts) * 100);
  });

  protected readonly monogram = monogram;
  protected readonly formatDateOnly = formatDateOnly;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));
      this.loadCompany(id);
    });
  }

  protected contactAge(birthday: string): number | null {
    return calculateAge(birthday);
  }

  protected retry(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadCompany(id);
  }

  protected deleteContact(contact: Contact): void {
    const company = this.company();

    if (!company || this.deletingContactId() !== null) {
      return;
    }

    const confirmed = window.confirm(`Delete contact "${contact.name}" from "${company.name}"?`);

    if (!confirmed) {
      return;
    }

    this.deletingContactId.set(contact.id);

    this.api.deleteContact(company.id, contact.id).subscribe({
      next: () => {
        this.company.update((current) =>
          current
            ? { ...current, contacts: current.contacts.filter((item) => item.id !== contact.id) }
            : current,
        );
        this.deletingContactId.set(null);
        this.notifications.success(
          'Contact deleted',
          `"${contact.name}" was removed from ${company.name}.`,
        );
      },
      error: (error: unknown) => {
        this.deletingContactId.set(null);
        this.notifications.error(
          'Could not delete contact',
          getApiErrorMessage(error, 'Please try again.'),
        );
      },
    });
  }

  protected deleteCompany(): void {
    const company = this.company();

    if (!company || this.deletingCompany()) {
      return;
    }

    const confirmed = window.confirm(
      `Delete "${company.name}" and all of its contacts? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    this.deletingCompany.set(true);

    this.api.deleteCompany(company.id).subscribe({
      next: () => {
        this.notifications.success(
          'Company deleted',
          `"${company.name}" was removed from the address book.`,
        );
        this.router.navigate(['/companies']);
      },
      error: (error: unknown) => {
        this.deletingCompany.set(false);
        this.notifications.error(
          'Could not delete company',
          getApiErrorMessage(error, 'Please try again.'),
        );
      },
    });
  }

  private loadCompany(id: number): void {
    if (!Number.isInteger(id) || id <= 0) {
      this.loading.set(false);
      this.notFound.set(true);
      this.company.set(null);
      return;
    }

    this.loading.set(true);
    this.notFound.set(false);
    this.error.set(null);

    this.api.getCompany(id).subscribe({
      next: (company) => {
        this.company.set(company);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.company.set(null);
        this.loading.set(false);

        if (error instanceof HttpErrorResponse && error.status === 404) {
          this.notFound.set(true);
          return;
        }

        this.error.set(getApiErrorMessage(error, 'Could not load the company.'));
      },
    });
  }
}

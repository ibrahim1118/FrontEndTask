import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { NewCompany } from '../../core/models/company';
import { CompaniesApiService } from '../../core/services/companies-api.service';
import { NotificationService } from '../../core/services/notification.service';
import { getApiErrorMessage } from '../../core/utils/api-error';
import {
  COMPANY_NAME_MAX_LENGTH,
  MAX_AGE_MAX,
  MAX_AGE_MIN,
  MAX_CONTACTS_MAX,
  MAX_CONTACTS_MIN,
  isValidCompanyName,
} from '../../core/validation/business-rules';
import {
  companyNameRule,
  integerInRange,
  maxTrimmedLength,
  noControlCharacters,
  trimmedRequired,
} from '../../core/validation/validators';
import { Icon } from '../../shared/icon/icon';

type NameRuleStatus = 'empty' | 'valid' | 'missing-rule' | 'too-long' | 'invalid-characters';

@Component({
  selector: 'app-add-company-page',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './add-company-page.html',
  styleUrl: './add-company-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCompanyPage {
  private readonly api = inject(CompaniesApiService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly companyNameMaxLength = COMPANY_NAME_MAX_LENGTH;
  protected readonly maxContactsMin = MAX_CONTACTS_MIN;
  protected readonly maxContactsMax = MAX_CONTACTS_MAX;
  protected readonly maxAgeMin = MAX_AGE_MIN;
  protected readonly maxAgeMax = MAX_AGE_MAX;

  protected readonly form = this.fb.group({
    name: this.fb.control('', [
      trimmedRequired,
      maxTrimmedLength(COMPANY_NAME_MAX_LENGTH),
      noControlCharacters,
      companyNameRule,
    ]),
    maxContacts: this.fb.control(MAX_CONTACTS_MIN, [
      integerInRange(MAX_CONTACTS_MIN, MAX_CONTACTS_MAX),
    ]),
    maxContactAge: this.fb.control<number | null>(null, [
      integerInRange(MAX_AGE_MIN, MAX_AGE_MAX, true),
    ]),
  });

  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  private readonly nameValue = toSignal(
    this.form.controls.name.valueChanges.pipe(map((value) => value.trim())),
    { initialValue: '' },
  );

  protected readonly nameStatus = computed<NameRuleStatus>(() => {
    const name = this.nameValue();

    if (!name) {
      return 'empty';
    }

    if (/[\t\r\n]/.test(name)) {
      return 'invalid-characters';
    }

    if (name.length > COMPANY_NAME_MAX_LENGTH) {
      return 'too-long';
    }

    return isValidCompanyName(name) ? 'valid' : 'missing-rule';
  });

  protected submit(): void {
    if (this.submitting()) {
      return;
    }

    this.serverError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const company: NewCompany = {
      name: raw.name.trim(),
      maxContacts: raw.maxContacts,
      maxContactAge: raw.maxContactAge,
    };

    this.submitting.set(true);

    this.api.createCompany(company).subscribe({
      next: (result) => {
        if (result.importedCompanies < 1) {
          this.submitting.set(false);

          if (result.skippedCompanies > 0) {
            this.serverError.set(
              `A company named "${company.name}" already exists. Company names are unique regardless of letter case.`,
            );
          } else {
            this.serverError.set(
              result.messages[0] ?? 'The company was not saved. Check the details and try again.',
            );
          }
          return;
        }

        this.notifications.success(
          'Company added',
          `"${company.name}" has been saved. You can add contacts now.`,
        );
        this.openCreatedCompany(company.name);
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.serverError.set(getApiErrorMessage(error, 'Could not add the company.'));
      },
    });
  }

  protected resetForm(): void {
    this.form.reset({
      name: '',
      maxContacts: MAX_CONTACTS_MIN,
      maxContactAge: null,
    });
    this.serverError.set(null);
  }

  private openCreatedCompany(name: string): void {
    const normalizedName = name.trim().toLowerCase();

    this.api.getCompanies().subscribe({
      next: (companies) => {
        this.submitting.set(false);
        const created = companies.find(
          (company) => company.name.trim().toLowerCase() === normalizedName,
        );
        this.router.navigate(created ? ['/companies', created.id] : ['/companies']);
      },
      error: () => {
        this.submitting.set(false);
        this.router.navigate(['/companies']);
      },
    });
  }
}

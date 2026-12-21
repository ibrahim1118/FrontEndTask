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
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Company } from '../../core/models/company';
import { CompaniesApiService } from '../../core/services/companies-api.service';
import { NotificationService } from '../../core/services/notification.service';
import { getApiErrorMessage } from '../../core/utils/api-error';
import {
  calculateAge,
  formatDateOnly,
  latestBirthdayForMaxAge,
  todayDateOnly,
} from '../../core/utils/date-only';
import { monogram } from '../../core/utils/display';
import { CONTACT_NAME_MAX_LENGTH } from '../../core/validation/business-rules';
import {
  BIRTHDAY_BASE_VALIDATORS,
  CONTACT_NAME_VALIDATORS,
  maxContactAgeRule,
  phoneNumberRule,
  trimmedRequired,
} from '../../core/validation/validators';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-add-contact-page',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './add-contact-page.html',
  styleUrl: './add-contact-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddContactPage implements OnInit {
  private readonly api = inject(CompaniesApiService);
  private readonly notifications = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly company = signal<Company | null>(null);
  protected readonly loading = signal(true);
  protected readonly notFound = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly contactNameMaxLength = CONTACT_NAME_MAX_LENGTH;
  protected readonly today = todayDateOnly();
  protected readonly monogram = monogram;
  protected readonly formatDateOnly = formatDateOnly;

  protected readonly form = this.fb.group({
    name: this.fb.control('', CONTACT_NAME_VALIDATORS),
    phoneNumber: this.fb.control('', [trimmedRequired, phoneNumberRule]),
    birthday: this.fb.control('', [
      ...BIRTHDAY_BASE_VALIDATORS,
      maxContactAgeRule(() => this.company()?.maxContactAge ?? null),
    ]),
  });

  private readonly birthdayValue = toSignal(this.form.controls.birthday.valueChanges, {
    initialValue: '',
  });

  protected readonly agePreview = computed(() => {
    const birthday = this.birthdayValue();
    return birthday ? calculateAge(birthday) : null;
  });

  protected readonly isFull = computed(() => {
    const company = this.company();
    return company ? company.contacts.length >= company.maxContacts : false;
  });

  protected readonly remainingSlots = computed(() => {
    const company = this.company();
    return company ? Math.max(0, company.maxContacts - company.contacts.length) : 0;
  });

  protected readonly minimumBirthday = computed(() => {
    const company = this.company();

    if (!company || company.maxContactAge === null) {
      return null;
    }

    return latestBirthdayForMaxAge(company.maxContactAge);
  });

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));
      this.loadCompany(id);
    });
  }

  protected retry(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadCompany(id);
  }

  protected submit(): void {
    const company = this.company();

    if (!company || this.submitting()) {
      return;
    }

    this.serverError.set(null);

    if (this.isFull()) {
      this.serverError.set(
        `${company.name} already has the maximum of ${company.maxContacts} contacts. Delete a contact before adding another one.`,
      );
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.submitting.set(true);

    this.api
      .createContact(company.id, {
        name: raw.name.trim(),
        phoneNumber: raw.phoneNumber.trim(),
        birthday: raw.birthday,
      })
      .subscribe({
        next: (contact) => {
          this.submitting.set(false);
          this.notifications.success(
            'Contact added',
            `"${contact.name}" was added to ${company.name}.`,
          );
          this.router.navigate(['/companies', company.id]);
        },
        error: (error: unknown) => {
          this.submitting.set(false);
          this.serverError.set(getApiErrorMessage(error, 'Could not add the contact.'));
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
        this.form.controls.birthday.updateValueAndValidity();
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

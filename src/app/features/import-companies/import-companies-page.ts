import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { ImportResult } from '../../core/models/company';
import { CompaniesApiService } from '../../core/services/companies-api.service';
import { NotificationService } from '../../core/services/notification.service';
import { getApiErrorMessage } from '../../core/utils/api-error';
import { formatFileSize } from '../../core/utils/display';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-import-companies-page',
  imports: [RouterLink, Icon],
  templateUrl: './import-companies-page.html',
  styleUrl: './import-companies-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImportCompaniesPage {
  private readonly api = inject(CompaniesApiService);
  private readonly notifications = inject(NotificationService);
  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly selectedFile = signal<File | null>(null);
  protected readonly dragging = signal(false);
  protected readonly importing = signal(false);
  protected readonly result = signal<ImportResult | null>(null);
  protected readonly lastFileName = signal('');
  protected readonly fileError = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  protected readonly formatFileSize = formatFileSize;

  protected openFilePicker(): void {
    this.fileInput().nativeElement.click();
  }

  protected onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (file) {
      this.chooseFile(file);
    }
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }

    this.dragging.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);

    const file = event.dataTransfer?.files?.[0];

    if (file) {
      this.chooseFile(file);
    }
  }

  protected removeFile(): void {
    this.selectedFile.set(null);
    this.fileError.set(null);
    this.error.set(null);
  }

  protected importFile(): void {
    const file = this.selectedFile();

    if (!file || this.importing()) {
      return;
    }

    this.importing.set(true);
    this.error.set(null);
    this.fileError.set(null);
    this.result.set(null);
    this.lastFileName.set(file.name);

    this.api.importCompanies(file).subscribe({
      next: (result) => {
        this.importing.set(false);
        this.result.set(result);
        this.selectedFile.set(null);

        if (result.importedCompanies > 0) {
          this.notifications.success(
            'Import completed',
            `${result.importedCompanies} ${result.importedCompanies === 1 ? 'company' : 'companies'} added to the address book.`,
          );
        } else {
          this.notifications.info(
            'Import finished',
            'No new companies were added. Review the import notes.',
          );
        }
      },
      error: (error: unknown) => {
        this.importing.set(false);
        this.error.set(getApiErrorMessage(error, 'Could not import the file.'));
      },
    });
  }

  protected importAnother(): void {
    this.result.set(null);
    this.error.set(null);
    this.fileError.set(null);
    this.selectedFile.set(null);
  }

  private chooseFile(file: File): void {
    this.result.set(null);
    this.error.set(null);
    this.fileError.set(null);

    if (!file.name.toLowerCase().endsWith('.txt')) {
      this.selectedFile.set(null);
      this.fileError.set(
        `"${file.name}" is not a .txt file. Choose a double-tab separated .txt file.`,
      );
      return;
    }

    if (file.size === 0) {
      this.selectedFile.set(null);
      this.fileError.set(
        `"${file.name}" is empty. Choose a file that contains at least one company line.`,
      );
      return;
    }

    this.selectedFile.set(file);
  }
}

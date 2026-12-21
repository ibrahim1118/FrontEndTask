import { HttpErrorResponse } from '@angular/common/http';

interface ProblemDetails {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

function isProblemDetails(value: unknown): value is ProblemDetails {
  return typeof value === 'object' && value !== null;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }

  if (error.status === 0) {
    return 'Unable to reach the API. Make sure the backend is running and reachable through /api.';
  }

  const body: unknown = error.error;

  if (typeof body === 'string' && body.trim().length > 0) {
    return body.trim();
  }

  if (isProblemDetails(body)) {
    const validationMessages = Object.values(body.errors ?? {})
      .flat()
      .filter((message) => message.trim().length > 0);

    if (validationMessages.length > 0) {
      return validationMessages.join(' ');
    }

    if (body.detail?.trim()) {
      return body.detail.trim();
    }

    if (body.title?.trim()) {
      return `${body.title.trim()} (HTTP ${error.status})`;
    }
  }

  return `${fallback} (HTTP ${error.status})`;
}

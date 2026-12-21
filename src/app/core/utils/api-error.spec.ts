import { HttpErrorResponse } from '@angular/common/http';

import { getApiErrorMessage } from './api-error';

describe('getApiErrorMessage', () => {
  const fallback = 'Something went wrong';

  it('returns the fallback for non-HTTP errors', () => {
    expect(getApiErrorMessage(new Error('boom'), fallback)).toBe(fallback);
  });

  it('explains network failures', () => {
    const error = new HttpErrorResponse({ error: 'Failed to connect', status: 0 });

    expect(getApiErrorMessage(error, fallback)).toContain('Unable to reach the API');
  });

  it('returns plain text error bodies', () => {
    const error = new HttpErrorResponse({ error: '  The uploaded file is empty.  ', status: 400 });

    expect(getApiErrorMessage(error, fallback)).toBe('The uploaded file is empty.');
  });

  it('joins validation error messages from ProblemDetails', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: {
        title: 'Validation failed',
        detail: 'One or more validation errors occurred.',
        errors: {
          Name: ['Contact name is required.', 'Contact name is too long.'],
          PhoneNumber: ['Phone number is invalid.'],
        },
      },
    });

    expect(getApiErrorMessage(error, fallback)).toBe(
      'Contact name is required. Contact name is too long. Phone number is invalid.',
    );
  });

  it('falls back to detail, then title, then the generic message', () => {
    expect(
      getApiErrorMessage(
        new HttpErrorResponse({ status: 404, error: { detail: 'Company not found.' } }),
        fallback,
      ),
    ).toBe('Company not found.');
    expect(
      getApiErrorMessage(
        new HttpErrorResponse({ status: 500, error: { title: 'Server error' } }),
        fallback,
      ),
    ).toBe('Server error (HTTP 500)');
    expect(getApiErrorMessage(new HttpErrorResponse({ status: 500, error: {} }), fallback)).toBe(
      'Something went wrong (HTTP 500)',
    );
  });
});

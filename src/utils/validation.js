import { CAPABILITIES } from '../data/content.js';

export const INTEREST_OPTIONS = CAPABILITIES.map((c) => c.title);
export const FIELD_ORDER = ['name', 'email', 'company', 'interest'];
export const EMPTY_VALUES = { name: '', email: '', company: '', interest: '' };

// Local-part@domain.tld : no spaces, at least one dot in the domain, 2+ letter TLD.
const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

export const MESSAGES = {
  nameMissing: 'Enter your full name.',
  nameShort: 'Full name must be at least 2 characters.',
  emailMissing: 'Enter your work email.',
  emailInvalid: 'Enter a valid email address, for example name@example.com.',
  companyMissing: 'Enter your company name.',
  companyShort: 'Company must be at least 2 characters.',
  interestMissing: 'Select an area of interest.',
  interestInvalid: 'Select one of the listed capabilities.',
};

export function validateField(field, rawValue) {
  const value = typeof rawValue === 'string' ? rawValue.trim() : '';
  switch (field) {
    case 'name':
      if (!value) return MESSAGES.nameMissing;
      return value.length < 2 ? MESSAGES.nameShort : '';
    case 'email':
      if (!value) return MESSAGES.emailMissing;
      return EMAIL_PATTERN.test(value) ? '' : MESSAGES.emailInvalid;
    case 'company':
      if (!value) return MESSAGES.companyMissing;
      return value.length < 2 ? MESSAGES.companyShort : '';
    case 'interest':
      if (!value) return MESSAGES.interestMissing;
      return INTEREST_OPTIONS.includes(value) ? '' : MESSAGES.interestInvalid;
    default:
      return '';
  }
}

// Returns an object containing only the fields that have an error.
export function validateAll(values) {
  const errors = {};
  for (const field of FIELD_ORDER) {
    const message = validateField(field, values[field]);
    if (message) errors[field] = message;
  }
  return errors;
}

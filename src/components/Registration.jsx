import { useRef, useState } from 'react';
import FormField from './FormField.jsx';
import { REGISTRATION } from '../data/content.js';
import {
  EMPTY_VALUES,
  FIELD_ORDER,
  INTEREST_OPTIONS,
  validateAll,
  validateField,
} from '../utils/validation.js';

export default function Registration() {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [confirmed, setConfirmed] = useState(false);
  const refs = useRef({});
  const { fields } = REGISTRATION;

  const handleChange = (field) => (event) => {
    const next = event.target.value;
    setValues((prev) => ({ ...prev, [field]: next }));
    setConfirmed(false);
    // Once a field has been flagged, re-check it live so the error clears as soon as it is fixed.
    if (errors[field]) {
      const message = validateField(field, next);
      setErrors((prev) => {
        const copy = { ...prev };
        if (message) copy[field] = message;
        else delete copy[field];
        return copy;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault(); // local demo only: no navigation, no network request
    const found = validateAll(values);
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      setConfirmed(false);
      refs.current[firstInvalid]?.focus();
      return; // entered values are preserved
    }
    setValues(EMPTY_VALUES); // nothing is stored or sent
    setConfirmed(true);
  };

  const fieldProps = (field) => ({
    id: field,
    label: fields[field].label,
    placeholder: fields[field].placeholder,
    value: values[field],
    error: errors[field],
    onChange: handleChange(field),
    inputRef: (el) => {
      refs.current[field] = el;
    },
  });

  return (
    <section id="registration" className="registration" aria-labelledby="registration-title">
      <div className="container registration__inner">
        <div className="registration__intro">
          <h2 id="registration-title" className="registration__title">
            {REGISTRATION.heading}
          </h2>
          <p className="registration__sub">{REGISTRATION.subheading}</p>
        </div>
        <form className="form" onSubmit={handleSubmit} noValidate aria-labelledby="registration-title">
          <FormField {...fieldProps('name')} type="text" autoComplete="name" maxLength={100} />
          <FormField {...fieldProps('email')} type="email" autoComplete="email" inputMode="email" maxLength={254} />
          <FormField {...fieldProps('company')} type="text" autoComplete="organization" maxLength={100} />
          <FormField {...fieldProps('interest')} control="select" options={INTEREST_OPTIONS} />
          <div className="form__actions">
            <button className="btn btn--wide" type="submit">
              {REGISTRATION.submit}
            </button>
            <p className="form__helper">{REGISTRATION.helper}</p>
            <div className="form__status" role="status" aria-live="polite" aria-atomic="true">
              {confirmed && <p className="form__confirmation">{REGISTRATION.confirmation}</p>}
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

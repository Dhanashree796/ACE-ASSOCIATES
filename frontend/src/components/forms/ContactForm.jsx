import { useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { Button } from '../common';
import FormField from './FormField';
import FormStatusBanner from './FormStatusBanner';
import api from '../../services/api';

const INITIAL_VALUES = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{7,18}$/;

export function ContactForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitState, setSubmitState] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef(null);

  const validateField = (name, value) => {
    const trimmed = value.trim();
    switch (name) {
      case 'name':
        return trimmed.length < 2 ? 'Please enter your name.' : '';
      case 'email':
        return !EMAIL_RE.test(trimmed)
          ? 'Please enter a valid email address.'
          : '';
      case 'phone':
        return trimmed && !PHONE_RE.test(trimmed)
          ? 'Please enter a valid phone number.'
          : '';
      case 'subject':
        return trimmed.length < 3 ? 'Please enter a subject.' : '';
      case 'message':
        return trimmed.length < 10
          ? 'Please enter a message (at least 10 characters).'
          : '';
      default:
        return '';
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    if (value.trim()) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitState(null);

    const nextErrors = {};
    Object.keys(values).forEach((key) => {
      const err = validateField(key, values[key]);
      if (err) nextErrors[key] = err;
    });

    setErrors(nextErrors);

    const firstErrorKey = Object.keys(nextErrors)[0];
    if (firstErrorKey) {
      formRef.current?.querySelector(`[name="${firstErrorKey}"]`)?.focus();
      setSubmitState({
        status: 'error',
        title: 'Please check the form',
        message: 'Resolve the highlighted fields before sending your message.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/contact', values);
      setSubmitState({
        status: 'success',
        title: 'Message Sent Successfully',
        message:
          'Thank you for contacting ACE ASSOCIATES. Our team will respond to your message soon.',
      });
      setValues(INITIAL_VALUES);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Failed to send message. Please try again.';
      setSubmitState({
        status: 'error',
        title: 'Submission Failed',
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >
      <FormStatusBanner
        status={submitState?.status}
        title={submitState?.title}
        message={submitState?.message}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="contact-name"
          name="name"
          label="Full Name"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.name}
          required
          autoComplete="name"
          placeholder="Your full name"
        />

        <FormField
          id="contact-email"
          name="email"
          type="email"
          label="Email Address"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          required
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@company.com"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="contact-phone"
          name="phone"
          type="tel"
          label="Phone Number"
          value={values.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.phone}
          autoComplete="tel"
          inputMode="tel"
          placeholder="Optional contact number"
        />

        <FormField
          id="contact-subject"
          name="subject"
          label="Subject"
          value={values.subject}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.subject}
          required
          placeholder="How can we help?"
        />
      </div>

      <FormField
        id="contact-message"
        name="message"
        as="textarea"
        label="Message"
        value={values.message}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.message}
        required
        rows={4}
        placeholder="Write your message here..."
      />

      <Button type="submit" size="lg" loading={isSubmitting}>
        <Send className="h-4 w-4" aria-hidden="true" />
        Send Message
      </Button>
    </form>
  );
}

export default ContactForm;

import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { SERVICES_DATA } from '../../data/siteData';
import { Button } from '../common';
import FormField from './FormField';
import FormStatusBanner from './FormStatusBanner';
import api from '../../services/api';

const INITIAL_VALUES = {
  fullName: '',
  companyName: '',
  email: '',
  phone: '',
  interest: '',
  subject: '',
  requirement: '',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{7,18}$/;

export function EnquiryForm({ initialInterest = '' }) {
  const [values, setValues] = useState({
    ...INITIAL_VALUES,
    interest: initialInterest,
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitState, setSubmitState] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    if (initialInterest) {
      setValues((prev) => ({ ...prev, interest: initialInterest }));
    }
  }, [initialInterest]);

  const validateField = (name, value) => {
    const trimmed = value.trim();
    switch (name) {
      case 'fullName':
        return trimmed.length < 2 ? 'Please enter your full name.' : '';
      case 'companyName':
        return trimmed.length < 2 ? 'Please enter your company name.' : '';
      case 'email':
        return !EMAIL_RE.test(trimmed)
          ? 'Please enter a valid email address.'
          : '';
      case 'phone':
        return !PHONE_RE.test(trimmed)
          ? 'Please enter a valid phone number.'
          : '';
      case 'interest':
        return !trimmed ? 'Please select a service or product.' : '';
      case 'subject':
        return trimmed.length < 3 ? 'Please enter an enquiry subject.' : '';
      case 'requirement':
        return trimmed.length < 10
          ? 'Please describe your requirement (at least 10 characters).'
          : '';
      default:
        return '';
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      const nextErr = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: nextErr }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    if (value.trim() || touched[name]) {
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
      const el = formRef.current?.querySelector(`[name="${firstErrorKey}"]`);
      el?.focus();
      setSubmitState({
        status: 'error',
        title: 'Please check the highlighted fields',
        message: 'Complete all required fields before submitting your enquiry.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/enquiries', values);
      setSubmitState({
        status: 'success',
        title: 'Enquiry Submitted Successfully',
        message:
          'Thank you for your enquiry. Our engineering team will review your requirements and get back to you soon.',
      });
      setValues({ ...INITIAL_VALUES, interest: initialInterest });
      setTouched({});
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Failed to submit enquiry. Please try again.';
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
      className="space-y-6"
    >
      <FormStatusBanner
        status={submitState?.status}
        title={submitState?.title}
        message={submitState?.message}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="enquiry-fullName"
          name="fullName"
          label="Full Name"
          value={values.fullName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.fullName}
          required
          autoComplete="name"
          placeholder="e.g. Rajesh Kulkarni"
        />

        <FormField
          id="enquiry-companyName"
          name="companyName"
          label="Company Name"
          value={values.companyName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.companyName}
          required
          autoComplete="organization"
          placeholder="e.g. Precision Engineering Pvt. Ltd."
        />

        <FormField
          id="enquiry-email"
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
          placeholder="name@company.com"
        />

        <FormField
          id="enquiry-phone"
          name="phone"
          type="tel"
          label="Phone Number"
          value={values.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.phone}
          required
          autoComplete="tel"
          inputMode="tel"
          placeholder="e.g. 9890259717"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="enquiry-interest"
          name="interest"
          as="select"
          label="Interested Service / Product"
          value={values.interest}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.interest}
          required
        >
          <option value="">Select a service or product category</option>
          {SERVICES_DATA.map((service) => (
            <option key={service.id} value={service.title}>
              {service.title}
            </option>
          ))}
          <option value="CNC Systems & Machinery">CNC Systems &amp; Machinery</option>
          <option value="PLC & Control Systems">PLC &amp; Control Systems</option>
          <option value="Electrical Automation">Electrical Automation</option>
          <option value="Mechanical Components">Mechanical Components</option>
          <option value="General Industrial Enquiry">General Industrial Enquiry</option>
        </FormField>

        <FormField
          id="enquiry-subject"
          name="subject"
          label="Subject"
          value={values.subject}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.subject}
          required
          placeholder="e.g. CNC Retrofitting Requirement"
        />
      </div>

      <FormField
        id="enquiry-requirement"
        name="requirement"
        as="textarea"
        label="Detailed Requirement"
        value={values.requirement}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.requirement}
        required
        rows={5}
        hint="Include machine type, control system, or project timeline if applicable."
        placeholder="Describe your automation, retrofitting, or spares requirement..."
      />

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="text-xs text-charcoal-500">
          Fields marked with <span className="text-brand-600">*</span> are required.
        </p>
        <Button type="submit" size="lg" loading={isSubmitting}>
          <Send className="h-4 w-4" aria-hidden="true" />
          Submit Enquiry
        </Button>
      </div>
    </form>
  );
}

export default EnquiryForm;

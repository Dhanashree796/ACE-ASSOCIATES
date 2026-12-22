import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { CAREER_OPENINGS } from '../../data/siteData';
import { Button } from '../common';
import FormField from './FormField';
import FormStatusBanner from './FormStatusBanner';
import api from '../../services/api';

const INITIAL_VALUES = {
  name: '',
  email: '',
  phone: '',
  position: '',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{7,18}$/;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export function CareerApplicationForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [resumeFile, setResumeFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitState, setSubmitState] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  const validateField = (name, value, file = resumeFile) => {
    if (name === 'resume') {
      if (!file) return 'Please attach your resume (PDF, DOC, or DOCX).';
      const lower = file.name.toLowerCase();
      const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
      if (!validExt) return 'Accepted formats: .pdf, .doc, or .docx.';
      if (file.size > MAX_RESUME_BYTES) {
        return 'Resume file size must be 5 MB or smaller.';
      }
      return '';
    }

    const trimmed = String(value || '').trim();
    switch (name) {
      case 'name':
        return trimmed.length < 2 ? 'Please enter your full name.' : '';
      case 'email':
        return !EMAIL_RE.test(trimmed)
          ? 'Please enter a valid email address.'
          : '';
      case 'phone':
        return !PHONE_RE.test(trimmed)
          ? 'Please enter a valid phone number.'
          : '';
      case 'position':
        return !trimmed ? 'Please select or enter a position.' : '';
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

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setResumeFile(file);
    setErrors((prev) => ({
      ...prev,
      resume: validateField('resume', '', file),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitState(null);

    const nextErrors = {};
    Object.keys(values).forEach((key) => {
      const err = validateField(key, values[key]);
      if (err) nextErrors[key] = err;
    });
    const resumeErr = validateField('resume', '', resumeFile);
    if (resumeErr) nextErrors.resume = resumeErr;

    setErrors(nextErrors);

    const firstErrorKey = Object.keys(nextErrors)[0];
    if (firstErrorKey) {
      formRef.current?.querySelector(`[name="${firstErrorKey}"]`)?.focus();
      setSubmitState({
        status: 'error',
        title: 'Application incomplete',
        message: 'Please fix the highlighted fields before submitting.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('applicantName', values.name);
      formData.append('email', values.email);
      formData.append('phone', values.phone);
      formData.append('position', values.position);
      if (resumeFile) formData.append('resume', resumeFile);

      await api.post('/careers', formData);
      setSubmitState({
        status: 'success',
        title: 'Application Submitted Successfully',
        message:
          'Thank you for your application. Our HR team will review your resume and get back to you soon.',
      });
      setValues(INITIAL_VALUES);
      setResumeFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Failed to submit application. Please try again.';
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
          id="career-name"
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
          id="career-email"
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
          placeholder="you@example.com"
        />

        <FormField
          id="career-phone"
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

        <FormField
          id="career-position"
          name="position"
          as="select"
          label="Position Applied For"
          value={values.position}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.position}
          required
        >
          <option value="">Select a position</option>
          {CAREER_OPENINGS.map((role) => (
            <option key={role.id} value={role.title}>
              {role.title}
            </option>
          ))}
          <option value="General Engineering / Technical Application">
            General Engineering / Technical Application
          </option>
        </FormField>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="career-resume"
          className="text-sm font-semibold text-charcoal-900"
        >
          Resume Upload <span className="text-brand-600" aria-hidden="true">*</span>
        </label>
        <span id="career-resume-hint" className="text-xs text-charcoal-500">
          Accepted formats: PDF, DOC, DOCX (max 5 MB).
        </span>
        <input
          ref={fileInputRef}
          id="career-resume"
          name="resume"
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
          required
          aria-invalid={errors.resume ? 'true' : undefined}
          aria-describedby={
            errors.resume ? 'career-resume-hint career-resume-error' : 'career-resume-hint'
          }
          className="block w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-sm text-charcoal-800 file:mr-4 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
        />
        {resumeFile && !errors.resume && (
          <p className="text-xs text-emerald-700 font-medium">
            Selected: {resumeFile.name}
          </p>
        )}
        {errors.resume && (
          <p id="career-resume-error" className="text-xs font-medium text-red-700">
            {errors.resume}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" loading={isSubmitting} disabled={isSubmitting}>
        <Upload className="h-4 w-4" aria-hidden="true" />
        {isSubmitting ? 'Submitting...' : 'Submit Application'}
      </Button>
    </form>
  );
}

export default CareerApplicationForm;

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Clock, Loader2, Mail, Phone, Send } from 'lucide-react';
import { submitContactForm } from '../services/contactService';
import AlertBanner from '../components/ui/AlertBanner';
import PageHeader from '../components/ui/PageHeader';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    userType: 'jobseeker',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const navigate = useNavigate();

  const userTypes = [
    { value: 'jobseeker', label: 'Job Seeker' },
    { value: 'employer', label: 'Employer' },
    { value: 'other', label: 'Other' },
  ];

  const subjectOptions = [
    'Technical Issue',
    'Account Problem',
    'Employer Onboarding',
    'Job Posting Issue',
    'Application Question',
    'Feature Request',
    'General Inquiry',
    'Other',
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Please select a subject';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess(false);

    try {
      await submitContactForm(formData);
      setIsSubmitting(false);
      setSubmitSuccess(true);

      setFormData({
        name: '',
        email: '',
        userType: 'jobseeker',
        subject: '',
        message: '',
      });

      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
    } catch (error) {
      console.error('Error submitting contact form:', error);
      setIsSubmitting(false);
      setSubmitError(error.message || 'Failed to submit contact form. Please try again.');

      setTimeout(() => {
        setSubmitError('');
      }, 7000);
    }
  };

  return (
    <div className="page-shell relative isolate overflow-hidden">
      <div className="hero-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="container-page max-w-4xl">
        <PageHeader
          eyebrow="Support"
          title="Get in touch"
          description="Have questions or need help? Send us a message and our team will respond within 24–48 hours."
        />

        {submitSuccess && (
          <AlertBanner
            variant="success"
            title="Message sent successfully!"
            message="Thank you for contacting us. We'll get back to you within 24–48 hours."
            onDismiss={() => setSubmitSuccess(false)}
            className="mb-6"
          />
        )}

        {submitError && (
          <AlertBanner
            variant="error"
            title="Submission failed"
            message={submitError}
            onDismiss={() => setSubmitError('')}
            className="mb-6"
          />
        )}

        <div className="card p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="field-label">Full Name *</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`field ${errors.name ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                  placeholder="John Doe"
                />
                {errors.name && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="contact-email" className="field-label">Email Address *</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`field ${errors.email ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                  placeholder="john@example.com"
                />
                {errors.email && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors.email}</p>}
              </div>
            </div>

            <div>
              <span className="field-label">I am a *</span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {userTypes.map((type) => {
                  const selected = formData.userType === type.value;
                  return (
                    <label
                      key={type.value}
                      className={`relative flex cursor-pointer items-center justify-center rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                        selected
                          ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-500/20 dark:border-primary-500 dark:bg-primary-950/50 dark:text-primary-300'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="userType"
                        value={type.value}
                        checked={selected}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      <span>{type.label}</span>
                      {selected && (
                        <span className="absolute right-2.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-white">
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="field-label">Subject *</label>
              <select
                id="contact-subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className={`field ${errors.subject ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
              >
                <option value="">Select a subject</option>
                {subjectOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.subject && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors.subject}</p>}
            </div>

            <div>
              <label htmlFor="contact-message" className="field-label">Message *</label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={5}
                className={`field resize-y ${errors.message ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                placeholder="Please describe your issue or inquiry in detail..."
              />
              <div className="mt-1.5 flex items-center justify-between text-xs">
                {errors.message ? (
                  <span className="font-medium text-red-600 dark:text-red-400">{errors.message}</span>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400">Minimum 10 characters</span>
                )}
                <span className="tabular text-slate-400 dark:text-slate-500">{formData.message.length} chars</span>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send message
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200 pt-8 text-center sm:grid-cols-3 dark:border-slate-800">
            <div className="space-y-2">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Email Us</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">support@jobportal.com</p>
            </div>

            <div className="space-y-2">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Response Time</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Within 24–48 hours</p>
            </div>

            <div className="space-y-2">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Call Us</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">+1 (555) 123-4567</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;

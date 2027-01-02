'use client';

import React, {useEffect, useMemo, useState} from 'react';
import {useSearchParams} from 'next/navigation';
import {AlertCircle, Check, CheckCircle2, Copy, Mail, Plus, Send} from 'lucide-react';
import {z} from 'zod';
import {SERVICES} from '../data/services';
import {SITE_CONFIG} from '../data/siteConfig';
import {SratoLogo} from '../components/SratoLogo';
import {ActionButton} from '../components/Button';
import {Reveal} from '../components/Reveal';

const contactFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  businessName: z.string().trim().min(1, 'Please enter your business or brand name.').max(140),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  country: z.string().trim().min(2, 'Please enter your country.').max(100),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine(
      (val) => val === '' || /^[+\d\s\-()]{6,40}$/.test(val),
      'Please enter a valid phone number or leave blank.',
    ),
  service: z.string().trim().min(1, 'Please select at least one service.').max(400),
  budget: z.string().trim().min(1, 'Please enter your estimated budget.').max(100),
  description: z
    .string()
    .trim()
    .min(20, 'Please share at least a short project summary (20+ characters).')
    .max(3000),
  companyWebsite: z.string().max(200).optional(),
});

type FormValues = z.infer<typeof contactFormSchema>;
type FieldErrors = Partial<Record<keyof FormValues, string>>;

type SubmitState =
  | {status: 'idle'}
  | {status: 'submitting'}
  | {status: 'delivered'; referenceId?: string; message: string}
  | {status: 'not-configured'; message: string}
  | {status: 'error'; message: string};

const SERVICE_OPTIONS = [
  ...SERVICES.map((s) => s.title),
  'Multiple Services / Full Digital Partnership',
];

export function ContactPage() {
  const searchParams = useSearchParams();
  const initialServices = useMemo(() => {
    const param = searchParams.get('service');
    if (param && SERVICE_OPTIONS.includes(param)) return [param];
    return [];
  }, [searchParams]);

  const [selectedServices, setSelectedServices] = useState<string[]>(initialServices);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  const [values, setValues] = useState<FormValues>({
    fullName: '',
    businessName: '',
    email: '',
    country: '',
    phone: '',
    service: initialServices.join(', '),
    budget: '',
    description: '',
    companyWebsite: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [agreed, setAgreed] = useState(false);
  const [agreedError, setAgreedError] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>({status: 'idle'});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const param = searchParams.get('service');
    if (param && SERVICE_OPTIONS.includes(param)) {
      setSelectedServices((prev) => (prev.includes(param) ? prev : [...prev, param]));
      setValues((prev) => {
        const list = prev.service
          ? prev.service.split(', ').filter(Boolean)
          : [];
        if (list.includes(param)) return prev;
        return {...prev, service: [...list, param].join(', ')};
      });
    }
  }, [searchParams]);

  const toggleService = (option: string) => {
    setSelectedServices((prev) => {
      const next = prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option];
      setValues((v) => ({...v, service: next.join(', ')}));
      return next;
    });
    if (errors.service) {
      setErrors((prev) => {
        const next = {...prev};
        delete next.service;
        return next;
      });
    }
  };

  const updateField = <K extends keyof FormValues>(key: K, val: string) => {
    setValues((prev) => ({...prev, [key]: val}));
    if (errors[key]) {
      setErrors((prev) => {
        const next = {...prev};
        delete next[key];
        return next;
      });
    }
  };

  const summaryText = useMemo(() => {
    return [
      `Name: ${values.fullName}`,
      `Business: ${values.businessName}`,
      `Email: ${values.email}`,
      `Country: ${values.country}`,
      values.phone ? `Phone: ${values.phone}` : null,
      `Service: ${values.service}`,
      `Estimated Budget: ${values.budget ? `${currency === 'INR' ? '₹' : '$'}${values.budget} (${currency})` : ''}`,
      '',
      'Project Description:',
      values.description,
    ]
      .filter((line): line is string => line !== null)
      .join('\n');
  }, [values]);

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `Project Inquiry — ${values.businessName || values.fullName || 'Sratome'}`,
    );
    const body = encodeURIComponent(summaryText);
    return `mailto:${SITE_CONFIG.contact.email}?subject=${subject}&body=${body}`;
  }, [summaryText, values.businessName, values.fullName]);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setAgreedError('');
    setSubmitState({status: 'idle'});

    const parsed = contactFormSchema.safeParse(values);
    if (!parsed.success || !agreed) {
      const fieldErrors: FieldErrors = {};
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const pathKey = issue.path[0] as keyof FormValues | undefined;
          if (pathKey && !fieldErrors[pathKey]) {
            fieldErrors[pathKey] = issue.message;
          }
        }
      }
      setErrors(fieldErrors);
      if (!agreed) {
        setAgreedError('Please agree to be contacted before submitting.');
      }
      setSubmitState({
        status: 'error',
        message: 'Please review the highlighted fields before sending your brief.',
      });
      return;
    }

    setSubmitState({status: 'submitting'});

    try {
      const payloadBody = {
        ...parsed.data,
        budget: `${currency === 'INR' ? '₹' : '$'}${parsed.data.budget} (${currency})`,
      };
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payloadBody),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        delivered?: boolean;
        configured?: boolean;
        referenceId?: string;
        message?: string;
        errors?: FieldErrors;
      };

      if (res.ok && payload.ok && payload.delivered) {
        setSubmitState({
          status: 'delivered',
          referenceId: payload.referenceId,
          message:
            payload.message ||
            'Your inquiry has been delivered to our team. We will respond with next steps shortly.',
        });
        setSelectedServices([]);
        setCurrency('INR');
        setAgreed(false);
        setAgreedError('');
        setValues({
          fullName: '',
          businessName: '',
          email: '',
          country: '',
          phone: '',
          service: '',
          budget: '',
          description: '',
          companyWebsite: '',
        });
        return;
      }

      if (res.status === 503 && payload.configured === false) {
        setSubmitState({
          status: 'not-configured',
          message:
            payload.message ||
            'Your inquiry passed validation, but outbound email delivery is not connected on this server yet.',
        });
        return;
      }

      if (payload.errors) {
        setErrors(payload.errors);
      }

      setSubmitState({
        status: 'error',
        message:
          payload.message ||
          'We could not submit your inquiry right now. Please try again or email us directly.',
      });
    } catch {
      setSubmitState({
        status: 'error',
        message:
          'Unable to reach the server right now. Please check your connection or use the email address listed on this page.',
      });
    }
  };

  const inputBase =
    'w-full bg-white border px-4 py-3 text-[15px] text-[#141413] placeholder:text-[#7E7B73] rounded-[8px] transition-colors focus:border-[#EE5836] focus:outline-none min-h-[46px]';

  return (
    <div className="bg-[#FAF6EC]">
      <section className="border-b border-[#141413]/10 py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="max-w-3xl space-y-5">
            <div className="flex items-center">
              <SratoLogo variant="full" tone="light" drawOnMount waveFlag className="w-[210px] h-auto" />
            </div>
            <h1 className="font-display text-[clamp(2.4rem,4.6vw,3.9rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#141413]">
              Tell us what you&apos;re building.
            </h1>
            <p className="text-[17px] leading-[1.65] text-[#5D5B54] max-w-[56ch]">
              Share your idea with us. We&apos;ll help you explore the right digital solution.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
            <div className="lg:col-span-8">
              <Reveal>
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-7 border-2 border-[#141413] rounded-[18px] shadow-[0_10px_0_#141413] p-6 sm:p-8 md:p-11 bg-[#FAF6EC]"
                >
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="companyWebsite">Company Website</label>
                    <input
                      id="companyWebsite"
                      name="companyWebsite"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.companyWebsite}
                      onChange={(e) => updateField('companyWebsite', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="fullName" className="block text-[13.5px] font-medium text-[#141413] mb-2">
                        Full name <span className="text-[#EE5836]">*</span>
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                        value={values.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        placeholder="Your full name"
                        className={`${inputBase} ${errors.fullName ? 'border-red-600' : 'border-[#141413]/10'}`}
                      />
                      {errors.fullName && (
                        <p id="fullName-error" className="mt-1.5 text-[12.5px] text-red-700">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="businessName" className="block text-[13.5px] font-medium text-[#141413] mb-2">
                        Business name <span className="text-[#EE5836]">*</span>
                      </label>
                      <input
                        id="businessName"
                        name="businessName"
                        type="text"
                        required
                        autoComplete="organization"
                        aria-invalid={Boolean(errors.businessName)}
                        aria-describedby={errors.businessName ? 'businessName-error' : undefined}
                        value={values.businessName}
                        onChange={(e) => updateField('businessName', e.target.value)}
                        placeholder="Company or brand name"
                        className={`${inputBase} ${errors.businessName ? 'border-red-600' : 'border-[#141413]/10'}`}
                      />
                      {errors.businessName && (
                        <p id="businessName-error" className="mt-1.5 text-[12.5px] text-red-700">
                          {errors.businessName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="email" className="block text-[13.5px] font-medium text-[#141413] mb-2">
                        Email <span className="text-[#EE5836]">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'email-error' : undefined}
                        value={values.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="you@company.com"
                        className={`${inputBase} ${errors.email ? 'border-red-600' : 'border-[#141413]/10'}`}
                      />
                      {errors.email && (
                        <p id="email-error" className="mt-1.5 text-[12.5px] text-red-700">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="country" className="block text-[13.5px] font-medium text-[#141413] mb-2">
                        Country <span className="text-[#EE5836]">*</span>
                      </label>
                      <input
                        id="country"
                        name="country"
                        type="text"
                        required
                        autoComplete="country-name"
                        aria-invalid={Boolean(errors.country)}
                        aria-describedby={errors.country ? 'country-error' : undefined}
                        value={values.country}
                        onChange={(e) => updateField('country', e.target.value)}
                        placeholder="United Kingdom, India, USA..."
                        className={`${inputBase} ${errors.country ? 'border-red-600' : 'border-[#141413]/10'}`}
                      />
                      {errors.country && (
                        <p id="country-error" className="mt-1.5 text-[12.5px] text-red-700">
                          {errors.country}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="phone" className="block text-[13.5px] font-medium text-[#141413] mb-2">
                        Phone <span className="text-[#5D5B54] font-normal">(optional)</span>
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'phone-error' : undefined}
                        value={values.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="+1 555 000 0000"
                        className={`${inputBase} ${errors.phone ? 'border-red-600' : 'border-[#141413]/10'}`}
                      />
                      {errors.phone && (
                        <p id="phone-error" className="mt-1.5 text-[12.5px] text-red-700">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <label htmlFor="budget" className="block text-[13.5px] font-medium text-[#141413]">
                          Estimated budget <span className="text-[#EE5836]">*</span>
                        </label>
                        <div
                          role="group"
                          aria-label="Budget currency"
                          className="inline-flex items-center rounded-[6px] border border-[#141413]/12 bg-white p-0.5 text-[11.5px] font-medium"
                        >
                          {(['INR', 'USD'] as const).map((code) => {
                            const active = currency === code;
                            return (
                              <button
                                key={code}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setCurrency(code)}
                                className={`px-2 py-0.5 rounded-[4px] transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#141413] text-white'
                                    : 'text-[#555C6E] hover:text-[#141413]'
                                }`}
                              >
                                {code === 'INR' ? '₹ INR' : '$ USD'}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="relative">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-medium text-[#555C6E]"
                        >
                          {currency === 'INR' ? '₹' : '$'}
                        </span>
                        <input
                          id="budget"
                          name="budget"
                          type="text"
                          inputMode="decimal"
                          required
                          aria-invalid={Boolean(errors.budget)}
                          aria-describedby={errors.budget ? 'budget-error' : undefined}
                          value={values.budget}
                          onChange={(e) => updateField('budget', e.target.value)}
                          placeholder={currency === 'INR' ? 'e.g. 50,000' : 'e.g. 2,500'}
                          className={`${inputBase} pl-9 tabular-nums ${errors.budget ? 'border-red-600' : 'border-[#141413]/10'}`}
                        />
                      </div>
                      {errors.budget && (
                        <p id="budget-error" className="mt-1.5 text-[12.5px] text-red-700">
                          {errors.budget}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        id="service-label"
                        className="block text-[13.5px] font-medium text-[#141413]"
                      >
                        Services interested in <span className="text-[#EE5836]">*</span>
                      </span>
                      <span className="text-[12.5px] text-[#5D5B54] tabular-nums">
                        {selectedServices.length > 0
                          ? `${selectedServices.length} selected`
                          : 'Select one or more'}
                      </span>
                    </div>
                    <input type="hidden" name="service" value={values.service} />
                    <div
                      role="group"
                      aria-labelledby="service-label"
                      aria-invalid={Boolean(errors.service)}
                      aria-describedby={errors.service ? 'service-error' : undefined}
                      className="flex flex-wrap gap-2"
                    >
                      {SERVICE_OPTIONS.map((option) => {
                        const active = selectedServices.includes(option);
                        return (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleService(option)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium rounded-[8px] border transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer min-h-[38px] ${
                              active
                                ? 'bg-[#EE5836] border-[#EE5836] text-white'
                                : errors.service
                                  ? 'bg-white border-red-400 text-[#141413] hover:border-[#EE5836]'
                                  : 'bg-white border-[#141413]/10 text-[#141413] hover:border-[#141413]/40 hover:bg-[#F5EFE2]'
                            }`}
                          >
                            {active ? (
                              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                            ) : (
                              <Plus className="w-3.5 h-3.5 shrink-0 text-[#5D5B54]" strokeWidth={1.75} />
                            )}
                            <span>{option}</span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.service && (
                      <p id="service-error" className="mt-1.5 text-[12.5px] text-red-700">
                        {errors.service}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="description" className="block text-[13.5px] font-medium text-[#141413] mb-2">
                      Project description <span className="text-[#EE5836]">*</span>
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      required
                      rows={5}
                      aria-invalid={Boolean(errors.description)}
                      aria-describedby={errors.description ? 'description-error' : undefined}
                      value={values.description}
                      onChange={(e) => updateField('description', e.target.value)}
                      placeholder="Outline your goals, key deliverables, timeline, and any references."
                      className={`w-full bg-white border px-4 py-3 text-[15px] text-[#141413] placeholder:text-[#7E7B73] rounded-[8px] transition-colors focus:border-[#EE5836] focus:outline-none resize-y ${
                        errors.description ? 'border-red-600' : 'border-[#141413]/10'
                      }`}
                    />
                    {errors.description && (
                      <p id="description-error" className="mt-1.5 text-[12.5px] text-red-700">
                        {errors.description}
                      </p>
                    )}
                  </div>

                  {submitState.status === 'delivered' && (
                    <div
                      role="status"
                      className="border border-emerald-200 bg-emerald-50 rounded-[6px] p-5 flex items-start gap-3 text-[14px] text-emerald-900"
                    >
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-semibold">Inquiry received</p>
                        <p>{submitState.message}</p>
                        {submitState.referenceId && (
                          <p className="text-[12.5px] text-emerald-800 tabular-nums">
                            Reference: {submitState.referenceId}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {submitState.status === 'not-configured' && (
                    <div
                      role="status"
                      className="border border-[#F2C94C] bg-[#F2C94C]/15 rounded-[6px] p-5 space-y-4 text-[14px] text-[#141413]"
                    >
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-[#EE5836] shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-semibold">
                            Brief validated — email delivery not yet connected
                          </p>
                          <p className="text-[#5D5B54] leading-relaxed">{submitState.message}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3 pt-1">
                        <a
                          href={mailtoHref}
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium bg-[#141413] text-[#FAF6EC] rounded-[8px] hover:bg-[#2B2926] transition-colors"
                        >
                          <Mail className="w-4 h-4" />
                          Open Email Draft
                        </a>
                        <button
                          type="button"
                          onClick={handleCopySummary}
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium bg-white text-[#141413] border border-[#141413]/10 rounded-[8px] hover:border-[#141413] transition-colors cursor-pointer"
                        >
                          <Copy className="w-4 h-4" />
                          {copied ? 'Copied Summary' : 'Copy Inquiry Summary'}
                        </button>
                      </div>
                    </div>
                  )}

                  {submitState.status === 'error' && (
                    <div
                      role="alert"
                      className="border border-red-200 bg-red-50 rounded-[6px] p-5 flex items-start gap-3 text-[14px] text-red-900"
                    >
                      <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Submission not completed</p>
                        <p className="mt-0.5 text-red-800">{submitState.message}</p>
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="contact-consent"
                      className="flex items-start gap-3 cursor-pointer select-none group"
                    >
                      <button
                        id="contact-consent"
                        type="button"
                        role="checkbox"
                        aria-checked={agreed}
                        aria-invalid={Boolean(agreedError)}
                        aria-describedby={agreedError ? 'consent-error' : undefined}
                        onClick={() => {
                          setAgreed((prev) => !prev);
                          if (agreedError) setAgreedError('');
                        }}
                        className={`t-check mt-0.5 w-5 h-5 shrink-0 rounded-[6px] border flex items-center justify-center cursor-pointer ${
                          agreed
                            ? 'bg-[#EE5836] border-[#EE5836] text-white'
                            : agreedError
                              ? 'bg-white border-red-600'
                              : 'bg-white border-[#141413]/25 group-hover:border-[#EE5836]'
                        }`}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M2 6.2L4.8 9L10 3"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                      <span className="text-[14px] leading-snug text-[#141413]">
                        I agree to be contacted by Sratome about this request.{' '}
                        <span className="text-[#EE5836]">*</span>
                      </span>
                    </label>
                    {agreedError && (
                      <p id="consent-error" className="mt-1.5 ml-8 text-[12.5px] text-red-700">
                        {agreedError}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <ActionButton
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={submitState.status === 'submitting'}
                    >
                      {submitState.status === 'submitting' ? (
                        'Validating & Sending...'
                      ) : (
                        <>
                          Send Project Brief
                          <Send className="w-4 h-4" />
                        </>
                      )}
                    </ActionButton>
                    <p className="text-[12.5px] text-[#5D5B54]">
                      Protected by server-side validation and spam filtering.
                    </p>
                  </div>
                </form>
              </Reveal>
            </div>

            <aside className="lg:col-span-4 space-y-8">
              <div className="border-2 border-[#141413] bg-[#F2C94C] rounded-[16px] shadow-[0_6px_0_#141413] p-8 flex flex-col items-center text-center">
                <SratoLogo variant="symbol" tone="gold" waveFlag className="w-28 h-32" />
                <p className="mt-4 font-mono text-[12px] font-semibold uppercase tracking-[0.04em] text-[#141413]">
                  {SITE_CONFIG.tagline}
                </p>
              </div>

              <div className="border-2 border-[#141413] bg-[#FAF6EC] rounded-[16px] shadow-[0_6px_0_#141413] p-8 space-y-6">
                <h2 className="font-display text-[20px] font-semibold text-[#141413]">
                  Direct Contact Details
                </h2>

                <div className="space-y-5 text-[14.5px]">
                  <div>
                    <p className="text-[12px] text-[#5D5B54] mb-1">
                      Email
                    </p>
                    <a
                      href={`mailto:${SITE_CONFIG.contact.email}`}
                      className="font-medium text-[#141413] hover:text-[#EE5836] transition-colors break-all"
                    >
                      {SITE_CONFIG.contact.email}
                    </a>
                  </div>

                  <div>
                    <p className="text-[12px] text-[#5D5B54] mb-1">
                      Phone
                    </p>
                    <p className="font-medium text-[#141413] tabular-nums">
                      {SITE_CONFIG.contact.phone}
                    </p>
                  </div>

                  <div>
                    <p className="text-[12px] text-[#5D5B54] mb-1">
                      X / Twitter
                    </p>
                    <a
                      href="https://x.com/Sratome"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="font-medium text-[#141413] hover:text-[#EE5836] transition-colors"
                    >
                      @Sratome
                    </a>
                  </div>

                  <div>
                    <p className="text-[12px] text-[#5D5B54] mb-1">
                      Location
                    </p>
                    <p className="text-[#141413]">{SITE_CONFIG.contact.location}</p>
                    <p className="text-[13px] text-[#5D5B54] mt-1">
                      {SITE_CONFIG.contact.responseNote}
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

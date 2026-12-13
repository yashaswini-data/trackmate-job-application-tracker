import { useState } from 'react';
import { Link } from 'react-router-dom';
import { APPLICATION_STATUSES, JOB_TYPES, toInputDate } from '../services/constants';

function buildInitialState(initialData) {
  return {
    companyName: initialData?.companyName || '',
    jobRole: initialData?.jobRole || '',
    jobType: initialData?.jobType || 'Internship',
    applicationDate: toInputDate(initialData?.applicationDate),
    status: initialData?.status || 'Applied',
    location: initialData?.location || '',
    applicationLink: initialData?.applicationLink || '',
    description: initialData?.description || '',
    notes: initialData?.notes || '',
  };
}

function validateForm(values) {
  const errors = {};

  if (!values.companyName.trim()) {
    errors.companyName = 'Company name is required';
  } else if (values.companyName.trim().length > 120) {
    errors.companyName = 'Company name cannot exceed 120 characters';
  }

  if (!values.jobRole.trim()) {
    errors.jobRole = 'Job role is required';
  } else if (values.jobRole.trim().length > 120) {
    errors.jobRole = 'Job role cannot exceed 120 characters';
  }

  if (!values.applicationDate) {
    errors.applicationDate = 'Application date is required';
  } else if (
    !/^\d{4}-\d{2}-\d{2}$/.test(values.applicationDate) ||
    Number.isNaN(new Date(values.applicationDate).getTime())
  ) {
    errors.applicationDate = 'Please enter a valid application date';
  }

  if (values.location.trim().length > 120) {
    errors.location = 'Location cannot exceed 120 characters';
  }

  if (values.applicationLink.trim()) {
    try {
      const parsed = new URL(values.applicationLink.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.applicationLink = 'URL must start with http:// or https://';
      }
    } catch {
      errors.applicationLink = 'Please enter a valid URL (e.g. https://company.com/jobs)';
    }
  }

  if (values.description.trim().length > 3000) {
    errors.description = 'Description cannot exceed 3000 characters';
  }

  if (values.notes.trim().length > 2000) {
    errors.notes = 'Notes cannot exceed 2000 characters';
  }

  return errors;
}

function ApplicationForm({
  initialData = null,
  onSubmit,
  isSubmitting = false,
  submitLabel = 'Save Application',
  cancelTo = '/applications',
}) {
  const [formData, setFormData] = useState(() => buildInitialState(initialData));
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      companyName: formData.companyName.trim(),
      jobRole: formData.jobRole.trim(),
      jobType: formData.jobType,
      applicationDate: formData.applicationDate,
      status: formData.status,
      location: formData.location.trim(),
      applicationLink: formData.applicationLink.trim(),
      description: formData.description.trim(),
      notes: formData.notes.trim(),
    });
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      <div className="card-header">
        <h2 className="card-title">Application Information</h2>
      </div>

      <div className="card-body">
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="companyName" className="form-label">
              Company Name<span className="required-mark">*</span>
            </label>
            <input
              id="companyName"
              name="companyName"
              type="text"
              className={`form-control ${errors.companyName ? 'is-invalid' : ''}`}
              placeholder="e.g. Frigga Cloud Labs"
              value={formData.companyName}
              onChange={handleChange}
            />
            {errors.companyName && <span className="field-error">{errors.companyName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="jobRole" className="form-label">
              Job Role<span className="required-mark">*</span>
            </label>
            <input
              id="jobRole"
              name="jobRole"
              type="text"
              className={`form-control ${errors.jobRole ? 'is-invalid' : ''}`}
              placeholder="e.g. Software Developer Intern"
              value={formData.jobRole}
              onChange={handleChange}
            />
            {errors.jobRole && <span className="field-error">{errors.jobRole}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="jobType" className="form-label">
              Job Type<span className="required-mark">*</span>
            </label>
            <select
              id="jobType"
              name="jobType"
              className="form-control"
              value={formData.jobType}
              onChange={handleChange}
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="applicationDate" className="form-label">
              Application Date<span className="required-mark">*</span>
            </label>
            <input
              id="applicationDate"
              name="applicationDate"
              type="date"
              className={`form-control ${errors.applicationDate ? 'is-invalid' : ''}`}
              value={formData.applicationDate}
              onChange={handleChange}
            />
            {errors.applicationDate && (
              <span className="field-error">{errors.applicationDate}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="status" className="form-label">
              Application Status<span className="required-mark">*</span>
            </label>
            <select
              id="status"
              name="status"
              className="form-control"
              value={formData.status}
              onChange={handleChange}
            >
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="location" className="form-label">
              Job Location
            </label>
            <input
              id="location"
              name="location"
              type="text"
              className={`form-control ${errors.location ? 'is-invalid' : ''}`}
              placeholder="e.g. Remote, Bengaluru, Hybrid"
              value={formData.location}
              onChange={handleChange}
            />
            {errors.location && <span className="field-error">{errors.location}</span>}
          </div>

          <div className="form-group full-width">
            <label htmlFor="applicationLink" className="form-label">
              Application Link
            </label>
            <input
              id="applicationLink"
              name="applicationLink"
              type="url"
              className={`form-control ${errors.applicationLink ? 'is-invalid' : ''}`}
              placeholder="https://careers.company.com/job/123"
              value={formData.applicationLink}
              onChange={handleChange}
            />
            {errors.applicationLink && (
              <span className="field-error">{errors.applicationLink}</span>
            )}
          </div>

          <div className="form-group full-width">
            <label htmlFor="description" className="form-label">
              Job Description
            </label>
            <textarea
              id="description"
              name="description"
              className={`form-control ${errors.description ? 'is-invalid' : ''}`}
              placeholder="Key responsibilities, tech stack, or eligibility details..."
              value={formData.description}
              onChange={handleChange}
              rows={4}
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>

          <div className="form-group full-width">
            <label htmlFor="notes" className="form-label">
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              className={`form-control ${errors.notes ? 'is-invalid' : ''}`}
              placeholder="Referral contact, assessment deadline, interview prep reminders..."
              value={formData.notes}
              onChange={handleChange}
              rows={3}
            />
            {errors.notes && <span className="field-error">{errors.notes}</span>}
          </div>
        </div>

        <div className="form-actions">
          <Link to={cancelTo} className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

export default ApplicationForm;

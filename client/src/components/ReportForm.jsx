import { useState } from 'react';
import { AlertCircle, Loader2, PackageCheck, SearchX, Send } from 'lucide-react';
import { getTodayInputDate } from '../utils/date.js';

const initialForm = () => ({
  itemName: '',
  description: '',
  location: '',
  date: getTodayInputDate(),
  type: 'lost',
});

function validateForm(values) {
  const errors = {};
  const trimmedName = values.itemName.trim();
  const trimmedDesc = values.description.trim();
  const trimmedLoc = values.location.trim();

  if (!trimmedName) {
    errors.itemName = 'Item name is required.';
  } else if (trimmedName.length < 2) {
    errors.itemName = 'Item name must be at least 2 characters.';
  } else if (trimmedName.length > 100) {
    errors.itemName = 'Item name cannot exceed 100 characters.';
  }

  if (!trimmedDesc) {
    errors.description = 'Description is required.';
  } else if (trimmedDesc.length < 5) {
    errors.description = 'Please enter at least 5 characters describing the item.';
  } else if (trimmedDesc.length > 1000) {
    errors.description = 'Description cannot exceed 1000 characters.';
  }

  if (!trimmedLoc) {
    errors.location = 'Location is required.';
  } else if (trimmedLoc.length < 2) {
    errors.location = 'Location must be at least 2 characters.';
  } else if (trimmedLoc.length > 120) {
    errors.location = 'Location cannot exceed 120 characters.';
  }

  if (!values.date) {
    errors.date = 'Date is required.';
  } else if (values.date > getTodayInputDate()) {
    errors.date = 'Date cannot be in the future.';
  }

  if (values.type !== 'lost' && values.type !== 'found') {
    errors.type = 'Please select either Lost or Found.';
  }

  return errors;
}

export default function ReportForm({ onSubmit, isSubmitting }) {
  const [values, setValues] = useState(initialForm);
  const [errors, setErrors] = useState({});

  function updateField(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const result = await onSubmit({
      itemName: values.itemName.trim(),
      description: values.description.trim(),
      location: values.location.trim(),
      date: values.date,
      type: values.type,
    });

    if (result?.ok) {
      setValues(initialForm());
      setErrors({});
    } else if (result?.fields) {
      setErrors(result.fields);
    }
  }

  return (
    <aside className="panel-card form-panel" aria-labelledby="report-form-title">
      <div className="panel-header">
        <h2 id="report-form-title" className="panel-title">
          Submit a Report
        </h2>
        <p className="panel-description">
          Post a lost or found item so other students can spot and claim it.
        </p>
      </div>

      <form className="report-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <span className="form-label">
            <span>
              Report Type<span className="required-mark">*</span>
            </span>
          </span>
          <div className="type-selector" role="radiogroup" aria-label="Report type">
            <button
              type="button"
              role="radio"
              aria-checked={values.type === 'lost'}
              className={`type-option ${values.type === 'lost' ? 'active-lost' : ''}`}
              onClick={() => updateField('type', 'lost')}
            >
              <SearchX size={16} />
              Lost Item
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={values.type === 'found'}
              className={`type-option ${values.type === 'found' ? 'active-found' : ''}`}
              onClick={() => updateField('type', 'found')}
            >
              <PackageCheck size={16} />
              Found Item
            </button>
          </div>
          {errors.type && (
            <span className="field-error" role="alert">
              <AlertCircle size={13} />
              {errors.type}
            </span>
          )}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="itemName">
            <span>
              Item Name<span className="required-mark">*</span>
            </span>
            <span className="char-hint">{values.itemName.length}/100</span>
          </label>
          <input
            id="itemName"
            name="itemName"
            type="text"
            className={`form-input ${errors.itemName ? 'invalid' : ''}`}
            placeholder="e.g., Blue Hydro Flask Bottle"
            value={values.itemName}
            maxLength={100}
            onChange={(e) => updateField('itemName', e.target.value)}
            aria-invalid={Boolean(errors.itemName)}
          />
          {errors.itemName && (
            <span className="field-error" role="alert">
              <AlertCircle size={13} />
              {errors.itemName}
            </span>
          )}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="description">
            <span>
              Description<span className="required-mark">*</span>
            </span>
            <span className="char-hint">{values.description.length}/1000</span>
          </label>
          <textarea
            id="description"
            name="description"
            className={`form-textarea ${errors.description ? 'invalid' : ''}`}
            placeholder="Add color, brand, stickers, or identifying details..."
            value={values.description}
            maxLength={1000}
            onChange={(e) => updateField('description', e.target.value)}
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description && (
            <span className="field-error" role="alert">
              <AlertCircle size={13} />
              {errors.description}
            </span>
          )}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="location">
            <span>
              Location<span className="required-mark">*</span>
            </span>
          </label>
          <input
            id="location"
            name="location"
            type="text"
            className={`form-input ${errors.location ? 'invalid' : ''}`}
            placeholder="e.g., Central Library, 2nd Floor"
            value={values.location}
            maxLength={120}
            onChange={(e) => updateField('location', e.target.value)}
            aria-invalid={Boolean(errors.location)}
          />
          {errors.location && (
            <span className="field-error" role="alert">
              <AlertCircle size={13} />
              {errors.location}
            </span>
          )}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="date">
            <span>
              Date {values.type === 'lost' ? 'Lost' : 'Found'}
              <span className="required-mark">*</span>
            </span>
          </label>
          <input
            id="date"
            name="date"
            type="date"
            className={`form-input ${errors.date ? 'invalid' : ''}`}
            value={values.date}
            max={getTodayInputDate()}
            onChange={(e) => updateField('date', e.target.value)}
            aria-invalid={Boolean(errors.date)}
          />
          {errors.date && (
            <span className="field-error" role="alert">
              <AlertCircle size={13} />
              {errors.date}
            </span>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="spinner" />
              Submitting...
            </>
          ) : (
            <>
              <Send size={16} />
              Submit {values.type === 'lost' ? 'Lost' : 'Found'} Report
            </>
          )}
        </button>
      </form>
    </aside>
  );
}

import { useState } from 'react';

const initialFormState = {
  name: '',
  email: '',
  message: '',
};

function validateForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Nama wajib diisi.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Nama minimal terdiri dari 2 karakter.';
  }

  if (!values.email.trim()) {
    errors.email = 'Alamat email wajib diisi.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Masukkan format alamat email yang valid (contoh: nama@contoh.com).';
  }

  if (!values.message.trim()) {
    errors.message = 'Pesan wajib diisi.';
  } else if (values.message.trim().length < 10) {
    errors.message = 'Pesan minimal terdiri dari 10 karakter.';
  }

  return errors;
}

export default function Contact({ socials }) {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [submittedInfo, setSubmittedInfo] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const nextErrors = { ...prev };
        delete nextErrors[name];
        return nextErrors;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmittedInfo(null);
      return;
    }

    setSubmittedInfo({
      name: formData.name.trim(),
      email: formData.email.trim(),
    });
    setErrors({});
    setFormData(initialFormState);
  };

  const handleResetFeedback = () => {
    setSubmittedInfo(null);
  };

  return (
    <section id="contact" className="page-section" aria-labelledby="contact-heading">
      <div className="section-heading">
        <span className="section-kicker">04 &middot; Hubungi Saya</span>
        <h2 id="contact-heading">Contact</h2>
      </div>

      <div className="contact-grid">
        <div className="contact-info">
          <p className="body-text">
            Tertarik untuk berdiskusi mengenai proyek web, kolaborasi perkuliahan, atau peluang
            pengembangan perangkat lunak? Kirim pesan melalui formulir di samping atau hubungi saya
            melalui tautan berikut.
          </p>

          <div className="contact-links">
            {socials.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social-link"
              >
                {item.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>

        <div className="contact-form-wrap">
          {submittedInfo ? (
            <div className="form-feedback" role="status" aria-live="polite">
              <h3>Pesan berhasil dikirim</h3>
              <p>
                Terima kasih, <strong>{submittedInfo.name}</strong>. Pesan Anda dari{' '}
                <strong>{submittedInfo.email}</strong> telah tercatat secara lokal (simulasi
                frontend tanpa backend).
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleResetFeedback}
              >
                Kirim Pesan Lain
              </button>
            </div>
          ) : null}

          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="contact-name">Nama</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Nama lengkap Anda"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                className={errors.name ? 'is-invalid' : ''}
                required
              />
              {errors.name ? (
                <p id="contact-name-error" className="error-msg">
                  <span className="error-icon" role="img" aria-label="Error">
                    !
                  </span>
                  <span>{errors.name}</span>
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="nama@contoh.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
                className={errors.email ? 'is-invalid' : ''}
                required
              />
              {errors.email ? (
                <p id="contact-email-error" className="error-msg">
                  <span className="error-icon" role="img" aria-label="Error">
                    !
                  </span>
                  <span>{errors.email}</span>
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="contact-message">Pesan</label>
              <textarea
                id="contact-message"
                name="message"
                rows="4"
                value={formData.message}
                onChange={handleChange}
                placeholder="Tuliskan pesan Anda di sini..."
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                className={errors.message ? 'is-invalid' : ''}
                required
              />
              {errors.message ? (
                <p id="contact-message-error" className="error-msg">
                  <span className="error-icon" role="img" aria-label="Error">
                    !
                  </span>
                  <span>{errors.message}</span>
                </p>
              ) : null}
            </div>

            <button type="submit" className="btn btn-primary">
              Kirim Pesan
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

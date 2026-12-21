import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../config/api";
import { getFallbackImage } from "../utils/listingImages";

const INITIAL_FORM = {
  title: "",
  description: "",
  city: "",
  monthly_rent: "",
  bedrooms: "",
  image_url: "",
};

function NewListingPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdListingId, setCreatedListingId] = useState(null);
  const [previewError, setPreviewError] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));

    if (name === "image_url") {
      setPreviewError(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setCreatedListingId(null);
    setSubmitting(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/listings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        if (Array.isArray(data.errors) && data.errors.length > 0) {
          throw new Error(
            data.errors.map((item) => item.message || item).join(", "),
          );
        }

        throw new Error(data.message || "Could not create listing");
      }

      const newListing = data.listing || data;
      const newId =
        newListing.id ?? newListing.listing_id ?? data.listing_id ?? null;

      setCreatedListingId(newId);
      setSuccess(data.message || "Property published successfully!");
      setForm(INITIAL_FORM);
      setPreviewError(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  const previewImage = form.image_url.trim();

  return (
    <main className="new-listing-page">
      <div className="container">
        <Link to="/" className="new-listing-back">
          <span>←</span> Back to listings
        </Link>

        <section className="new-listing-heading">
          <span className="dashboard-eyebrow">PROPERTY MANAGEMENT</span>

          <h1>Bring a new place to the market.</h1>

          <p>
            Add your property details and make it available for people searching
            for their next home.
          </p>
        </section>

        <div className="new-listing-layout">
          <section className="new-listing-form-card">
            <div className="new-listing-card-heading">
              <div>
                <span className="new-listing-step">
                  01 / PROPERTY INFORMATION
                </span>
                <h2>Property details</h2>
                <p>Start with the essential information about your property.</p>
              </div>

              <span className="new-listing-heading-icon">⌂</span>
            </div>

            <form onSubmit={handleSubmit} className="new-listing-form">
              <div className="new-listing-field">
                <label htmlFor="property-title">Property title</label>
                <input
                  id="property-title"
                  type="text"
                  name="title"
                  placeholder="e.g. Modern 2-bedroom apartment"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="new-listing-field">
                <label htmlFor="property-description">Description</label>
                <textarea
                  id="property-description"
                  name="description"
                  rows="5"
                  placeholder="Describe the property, its features and what makes it special..."
                  value={form.description}
                  onChange={handleChange}
                  required
                />
                <span className="new-listing-hint">
                  Give prospective tenants a clear picture of the property.
                </span>
              </div>

              <div className="new-listing-field">
                <label htmlFor="property-city">City</label>
                <input
                  id="property-city"
                  type="text"
                  name="city"
                  placeholder="Enter property city"
                  value={form.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="new-listing-two-columns">
                <div className="new-listing-field">
                  <label htmlFor="property-rent">Monthly rent (₹)</label>
                  <input
                    id="property-rent"
                    type="number"
                    name="monthly_rent"
                    min="1"
                    placeholder="e.g. 15000"
                    value={form.monthly_rent}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="new-listing-field">
                  <label htmlFor="property-bedrooms">Bedrooms</label>
                  <input
                    id="property-bedrooms"
                    type="number"
                    name="bedrooms"
                    min="0"
                    placeholder="e.g. 2"
                    value={form.bedrooms}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="new-listing-field">
                <label htmlFor="property-image">Property image URL</label>
                <input
                  id="property-image"
                  type="url"
                  name="image_url"
                  placeholder="https://example.com/property-image.jpg"
                  value={form.image_url}
                  onChange={handleChange}
                  required
                />
                <span className="new-listing-hint">
                  Paste a direct image URL to display your property photo.
                </span>
              </div>

              {error && (
                <div
                  className="new-listing-feedback new-listing-feedback-error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  className="new-listing-feedback new-listing-feedback-success"
                  role="status"
                >
                  <strong>{success}</strong>
                  {createdListingId && (
                    <Link to={`/listings/${createdListingId}`}>
                      View published property →
                    </Link>
                  )}
                </div>
              )}

              <div className="new-listing-form-footer">
                <p>Review your information before publishing.</p>

                <button
                  type="submit"
                  className="new-listing-submit"
                  disabled={submitting}
                >
                  {submitting ? "Publishing..." : "Publish property"}
                  <span>→</span>
                </button>
              </div>
            </form>
          </section>

          <aside className="new-listing-preview-column">
            <div className="new-listing-preview-card">
              <div className="new-listing-preview-heading">
                <span className="new-listing-step">LIVE PREVIEW</span>
                <h2>Property appearance</h2>
                <p>This is how your image preview will look.</p>
              </div>

              <div className="new-listing-preview-image">
                <img
                  src={
                    previewImage && !previewError
                      ? previewImage
                      : getFallbackImage()
                  }
                  alt="Property preview"
                  onError={() => setPreviewError(true)}
                />

                <span>PROPERTY PREVIEW</span>
              </div>

              <div className="new-listing-preview-info">
                <span className="new-listing-preview-city">
                  {form.city || "Your property city"}
                </span>

                <h3>{form.title || "Your property title"}</h3>

                <div className="new-listing-preview-bottom">
                  <strong>
                    ₹
                    {form.monthly_rent
                      ? Number(form.monthly_rent).toLocaleString("en-IN")
                      : "0"}
                    <small> / month</small>
                  </strong>

                  <span>{form.bedrooms || "—"} bedrooms</span>
                </div>
              </div>
            </div>

            <div className="new-listing-tip">
              <span>✦</span>
              <div>
                <strong>Make your listing stand out</strong>
                <p>
                  Use a clear property image and an informative description to
                  help people understand your space.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default NewListingPage;

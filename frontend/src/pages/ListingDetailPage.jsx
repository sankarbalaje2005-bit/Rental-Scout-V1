import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { getFallbackImage, getListingImage } from "../utils/listingImages";
import { API_URL } from "../config/api";

function ListingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [favoriteMessage, setFavoriteMessage] = useState("");
  const [favoriteError, setFavoriteError] = useState("");
  const [savingFavorite, setSavingFavorite] = useState(false);
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadListing() {
      try {
        const response = await fetch(`${API_URL}/listings/${id}`);

        if (response.status === 404) {
          throw new Error("Listing not found");
        }

        if (!response.ok) {
          throw new Error("Could not load the listing");
        }

        const data = await response.json();
        setListing(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadListing();
  }, [id]);

  async function handleSaveFavorite() {
    setFavoriteMessage("");
    setFavoriteError("");
    setSavingFavorite(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/favorites`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          listing_id: Number(id),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save favorite");
      }

      setFavoriteMessage(data.message);
    } catch (requestError) {
      setFavoriteError(requestError.message);
    } finally {
      setSavingFavorite(false);
    }
  }

  if (loading) {
    return (
      <main className="container main-content">
        <div className="detail-loading">
          <div className="loading-spinner"></div>
          <p>Loading property details...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="container main-content">
        <div className="detail-error">
          <h2>Unable to load property</h2>
          <p>{error}</p>
          <Link to="/" className="primary-button">
            Back to listings
          </Link>
        </div>
      </main>
    );
  }

  if (!listing) return null;

  const formattedRent = Number(listing.monthly_rent).toLocaleString("en-IN");

  return (
    <main className="detail-page">
      <div className="container">
        <Link to="/" className="detail-back-link">
          <span>←</span> Back to listings
        </Link>

        <section className="detail-heading">
          <div>
            <span className="detail-eyebrow">PROPERTY OVERVIEW</span>

            <h1>{listing.title}</h1>

            <p className="detail-location">
              <span>⌖</span> {listing.city}
            </p>
          </div>

          <span className="detail-availability">
            <span></span> Available for rent
          </span>
        </section>

        <section className="detail-image-wrapper">
          <img
            className="detail-main-image"
            src={getListingImage(listing)}
            alt={listing.title}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = getFallbackImage();
            }}
          />

          <div className="detail-image-label">Property Preview</div>
        </section>

        <div className="detail-content-grid">
          <article className="detail-main-content">
            <section className="detail-overview-card">
              <div className="detail-section-heading">
                <span>PROPERTY DETAILS</span>
                <h2>Everything you need to know</h2>
              </div>

              <div className="detail-specifications">
                <div className="detail-spec-item">
                  <span className="detail-spec-icon">⌂</span>
                  <div>
                    <span>Bedrooms</span>
                    <strong>{listing.bedrooms}</strong>
                  </div>
                </div>

                <div className="detail-spec-item">
                  <span className="detail-spec-icon">⌖</span>
                  <div>
                    <span>Location</span>
                    <strong>{listing.city}</strong>
                  </div>
                </div>

                <div className="detail-spec-item">
                  <span className="detail-spec-icon">₹</span>
                  <div>
                    <span>Monthly rent</span>
                    <strong>₹{formattedRent}</strong>
                  </div>
                </div>
              </div>
            </section>

            <section className="detail-description-card">
              <div className="detail-section-heading">
                <span>ABOUT THIS PROPERTY</span>
                <h2>Property description</h2>
              </div>

              <p className="detail-description-text">
                {listing.description ||
                  "No description has been provided for this property yet."}
              </p>
            </section>
          </article>

          <aside className="detail-price-sidebar">
            <div className="detail-price-card">
              <span className="detail-price-label">MONTHLY RENT</span>

              <div className="detail-price">
                <span>₹</span>
                {formattedRent}
                <small>/ month</small>
              </div>

              <div className="detail-price-divider"></div>

              <div className="detail-price-info">
                <span>Property location</span>
                <strong>{listing.city}</strong>
              </div>

              <div className="detail-price-info">
                <span>Bedrooms</span>
                <strong>{listing.bedrooms}</strong>
              </div>

              <div className="detail-price-divider"></div>

              {user ? (
                <button
                  className="detail-favorite-button"
                  onClick={handleSaveFavorite}
                  disabled={savingFavorite}
                >
                  {savingFavorite ? "Saving..." : "♡ Save to favorites"}
                </button>
              ) : (
                <div className="detail-login-prompt">
                  <p>Want to save this property?</p>
                  <Link to="/login">Log in to save favorites</Link>
                </div>
              )}

              {favoriteMessage && (
                <p className="success-message">{favoriteMessage}</p>
              )}

              {favoriteError && (
                <p className="error-message">{favoriteError}</p>
              )}

              <p className="detail-sidebar-note">
                Save this listing to easily find it again.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default ListingDetailPage;

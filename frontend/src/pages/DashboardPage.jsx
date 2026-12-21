import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { getFallbackImage, getListingImage } from "../utils/listingImages";
import { API_URL } from "../config/api";

function DashboardPage() {
  const { user } = useAuth();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [removeError, setRemoveError] = useState("");
  const [removeSuccess, setRemoveSuccess] = useState("");

  useEffect(() => {
    async function loadFavorites() {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API_URL}/favorites`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Could not load your saved properties");
        }

        const data = await response.json();

        setFavorites(
          Array.isArray(data)
            ? data
            : Array.isArray(data.favorites)
              ? data.favorites
              : [],
        );
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }

    loadFavorites();
  }, []);

  const displayName = user?.name || "Member";
  const displayEmail = user?.email || "Email unavailable";
const accountRole = user?.is_admin ? "Administrator" : "User";

  const savedProperties = favorites.map((favorite) => {
    const listing = favorite.listing || favorite;

    return {
      ...listing,
      id: listing.id ?? listing.listing_id ?? favorite.listing_id,
    };
  });

  async function handleRemoveFavorite(listingId) {
    setRemovingId(listingId);
    setRemoveError("");
    setRemoveSuccess("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/favorites/${listingId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not remove favorite");
      }

      setFavorites((previousFavorites) =>
        previousFavorites.filter((favorite) => {
          const id = favorite.listing?.id ?? favorite.id ?? favorite.listing_id;

          return Number(id) !== Number(listingId);
        }),
      );

      setRemoveSuccess("Property removed from your saved list.");
    } catch (requestError) {
      setRemoveError(requestError.message);
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <main className="dashboard-page">
      <div className="container">
        <section className="dashboard-welcome">
          <div className="dashboard-welcome-copy">
            <span className="dashboard-eyebrow">YOUR PERSONAL SPACE</span>

            <h1>Welcome back, {displayName.split(" ")[0]}.</h1>

            <p>
              Keep track of the places you love and explore your next
              opportunity.
            </p>
          </div>

          <Link to="/" className="dashboard-explore-button">
            Explore properties <span>→</span>
          </Link>
        </section>

        <section className="dashboard-overview">
          <article className="dashboard-profile-card">
            <div className="dashboard-profile-top">
              <div className="dashboard-avatar">
                {displayName.charAt(0).toUpperCase()}
              </div>

              <div>
                <span className="dashboard-card-label">ACCOUNT PROFILE</span>
                <h2>{displayName}</h2>
                <p>{displayEmail}</p>
              </div>
            </div>

            <div className="dashboard-profile-divider"></div>

            <div className="dashboard-profile-bottom">
              <span>Account type</span>
              <strong>{accountRole}</strong>
            </div>
          </article>

          <article className="dashboard-stat-card">
            <span className="dashboard-stat-icon">♡</span>
            <span className="dashboard-card-label">YOUR COLLECTION</span>
            <strong className="dashboard-stat-number">
              {favorites.length}
            </strong>
            <p>Saved properties</p>
            <span className="dashboard-stat-caption">
              Properties you've bookmarked
            </span>
          </article>

          <article className="dashboard-stat-card dashboard-stat-card-dark">
            <span className="dashboard-stat-icon">⌂</span>
            <span className="dashboard-card-label">RENTAL SCOUT</span>
            <strong className="dashboard-stat-word">Find home.</strong>
            <p>Your next chapter starts here.</p>
            <Link to="/" className="dashboard-stat-link">
              Browse listings <span>→</span>
            </Link>
          </article>
        </section>

        <section className="dashboard-saved-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">YOUR SHORTLIST</span>
              <h2>Saved properties</h2>
              <p>All the places you've kept close.</p>
            </div>

            <span className="dashboard-total-count">
              {favorites.length} saved
            </span>
          </div>

          {removeError && (
            <div className="new-listing-feedback new-listing-feedback-error">
              {removeError}
            </div>
          )}

          {removeSuccess && (
            <div className="new-listing-feedback new-listing-feedback-success">
              {removeSuccess}
            </div>
          )}

          {loading && (
            <div className="dashboard-state">
              <div className="loading-spinner"></div>
              <p>Loading your saved properties...</p>
            </div>
          )}

          {!loading && error && (
            <div className="dashboard-state dashboard-state-error">
              <h3>Something went wrong</h3>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && favorites.length === 0 && (
            <div className="dashboard-empty">
              <div className="dashboard-empty-icon">♡</div>
              <h3>Your collection starts here.</h3>
              <p>
                You haven't saved any properties yet. Explore available listings
                and keep your favourites here.
              </p>
              <Link to="/" className="dashboard-explore-button">
                Explore properties <span>→</span>
              </Link>
            </div>
          )}

          {!loading && !error && savedProperties.length > 0 && (
            <div className="dashboard-property-grid">
              {savedProperties.map((listing, index) => (
                <article
                  className="dashboard-property-card"
                  key={listing.id ?? `saved-${index}`}
                >
                  <Link
                    to={`/listings/${listing.id}`}
                    className="dashboard-property-image-link"
                  >
                    <img
                      src={getListingImage(listing)}
                      alt={listing.title || "Saved property"}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = getFallbackImage();
                      }}
                    />
                    <span className="dashboard-saved-badge">♡ Saved</span>
                  </Link>

                  <div className="dashboard-property-info">
                    <span className="dashboard-property-location">
                      ⌖ {listing.city || "Location unavailable"}
                    </span>

                    <h3>
                      {listing.id ? (
                        <Link to={`/listings/${listing.id}`}>
                          {listing.title || "Untitled property"}
                        </Link>
                      ) : (
                        listing.title || "Untitled property"
                      )}
                    </h3>

                    <div className="dashboard-property-bottom">
                      <div>
                        <strong>
                          ₹
                          {Number(listing.monthly_rent || 0).toLocaleString(
                            "en-IN",
                          )}
                        </strong>
                        <span>/ month</span>
                      </div>

                      <div className="dashboard-property-actions">
                        <Link
                          to={`/listings/${listing.id}`}
                          className="dashboard-view-link"
                        >
                          View details →
                        </Link>

                        <button
                          type="button"
                          className="dashboard-remove-button"
                          onClick={() => handleRemoveFavorite(listing.id)}
                          disabled={removingId === listing.id}
                        >
                          {removingId === listing.id ? "Removing..." : "Remove"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default DashboardPage;

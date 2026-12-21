import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { API_URL } from "../config/api";
import { getFallbackImage, getListingImage } from "../utils/listingImages";

function HomePage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [bedroomFilter, setBedroomFilter] = useState("all");
  const [maxRentFilter, setMaxRentFilter] = useState("");
  const { user, authLoading } = useAuth();

  useEffect(() => {
    async function loadListings() {
      try {
        const response = await fetch(`${API_URL}/listings`);
        if (!response.ok) throw new Error("Could not load rental listings");
        const data = await response.json();
        setListings(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadListings();
  }, []);

  const filteredListings = listings.filter((listing) => {
    const search = cityFilter.trim().toLowerCase();

    const matchesCity =
      !search ||
      listing.city?.toLowerCase().includes(search) ||
      listing.title?.toLowerCase().includes(search);

    const matchesBedrooms =
      bedroomFilter === "all" ||
      (bedroomFilter === "3+"
        ? Number(listing.bedrooms) >= 3
        : Number(listing.bedrooms) === Number(bedroomFilter));

    const matchesRent =
      !maxRentFilter || Number(listing.monthly_rent) <= Number(maxRentFilter);

    return matchesCity && matchesBedrooms && matchesRent;
  });

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="hero-image-overlay" />

        <div className="container hero-content">
          <div className="hero-copy">
            <span className="hero-eyebrow">DISCOVER YOUR NEXT ADDRESS</span>

            <h2>
              Find a place
              <br />
              <span>to call home.</span>
            </h2>

            <p className="hero-description">
              Thoughtfully selected rental homes. Find the right space, in the
              right place, for the way you live.
            </p>

            <div className="hero-trust-line">
              <span className="trust-dot" />
              Explore available rental properties
            </div>
          </div>

          <div className="hero-search-panel">
            <div className="search-panel-heading">
              <div>
                <span className="search-panel-eyebrow">START EXPLORING</span>
                <h3>Find your next home</h3>
              </div>
              <span className="search-panel-icon">⌕</span>
            </div>

            <div className="hero-search-grid">
              <div className="hero-search-field">
                <label htmlFor="city-search">LOCATION</label>
                <input
                  id="city-search"
                  type="text"
                  placeholder="City or property name"
                  value={cityFilter}
                  onChange={(event) => setCityFilter(event.target.value)}
                />
              </div>

              <div className="hero-search-field">
                <label htmlFor="bedroom-search">BEDROOMS</label>
                <select
                  id="bedroom-search"
                  value={bedroomFilter}
                  onChange={(event) => setBedroomFilter(event.target.value)}
                >
                  <option value="all">Any bedrooms</option>
                  <option value="1">1 Bedroom / Studio</option>
                  <option value="2">2 Bedrooms</option>
                  <option value="3+">3+ Bedrooms</option>
                </select>
              </div>

              <div className="hero-search-field">
                <label htmlFor="rent-search">MAXIMUM MONTHLY RENT</label>
                <input
                  id="rent-search"
                  type="number"
                  min="0"
                  placeholder="Enter amount (INR)"
                  value={maxRentFilter}
                  onChange={(event) => setMaxRentFilter(event.target.value)}
                />
              </div>

              <a className="hero-primary-action" href="#rentals">
                Explore homes <span>→</span>
              </a>
            </div>
          </div>
        </div>

        <div className="hero-bottom-label">
          <span>RENTAL SCOUT</span>
          <span>YOUR NEXT CHAPTER STARTS HERE</span>
        </div>
      </section>

      <section id="rentals" className="container rentals-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">EXPLORE OUR COLLECTION</span>
            <h2>Homes worth coming home to.</h2>
            <p>Find a space that feels like yours.</p>
          </div>

          <div className="listing-count">
            <strong>{loading ? "..." : filteredListings.length}</strong>
            <span>Properties found</span>
          </div>
        </div>

        <div className="rental-filter-chips">
          {[
            { value: "all", label: "All homes" },
            { value: "1", label: "1 Bedroom" },
            { value: "2", label: "2 Bedrooms" },
            { value: "3+", label: "3+ Bedrooms" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              className={`chip-btn ${
                bedroomFilter === item.value ? "active" : ""
              }`}
              onClick={() => setBedroomFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {loading && (
          <p className="status-message" role="status">
            Finding available homes...
          </p>
        )}

        {error && (
          <p className="status-message error-message" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && filteredListings.length === 0 && (
          <div className="empty-listings">
            <span className="empty-listings-icon">⌂</span>
            <h3>No homes found</h3>
            <p>Try adjusting your search filters.</p>
            <button
              className="clear-filter-button"
              type="button"
              onClick={() => {
                setCityFilter("");
                setBedroomFilter("all");
                setMaxRentFilter("");
              }}
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && !error && filteredListings.length > 0 && (
          <div className="listing-grid">
            {filteredListings.map((listing) => (
              <article className="listing-card" key={listing.id}>
                <Link
                  className="listing-card-media"
                  to={`/listings/${listing.id}`}
                  aria-label={`View ${listing.title}`}
                >
                  <img
                    src={getListingImage(listing)}
                    alt={listing.title}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = getFallbackImage(listing);
                    }}
                  />

                  <span className="listing-image-label">
                    AVAILABLE FOR RENT
                  </span>

                  <span className="listing-price-badge">
                    INR {Number(listing.monthly_rent).toLocaleString("en-IN")}
                    <small> / month</small>
                  </span>
                </Link>

                <div className="listing-card-body">
                  <div className="listing-card-location">
                    <span className="location-marker">⌖</span>
                    {listing.city}
                  </div>

                  <h3>
                    <Link
                      className="listing-title-link"
                      to={`/listings/${listing.id}`}
                    >
                      {listing.title}
                    </Link>
                  </h3>

                  <div className="listing-card-footer">
                    <span className="listing-bedroom-info">
                      {listing.bedrooms}{" "}
                      {Number(listing.bedrooms) === 1 ? "Bedroom" : "Bedrooms"}
                    </span>

                    <Link
                      className="card-view-btn"
                      to={`/listings/${listing.id}`}
                    >
                      View details <span>→</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {!authLoading && !user && (
        <section className="container home-cta">
          <div>
            <span className="section-eyebrow">MAKE YOUR SEARCH PERSONAL</span>
            <h2>Your next home is closer than you think.</h2>
            <p>Create an account and keep your favorite properties together.</p>
          </div>

          <Link to="/signup" className="hero-primary-action">
            Create your account <span>→</span>
          </Link>
        </section>
      )}
    </main>
  );
}

export default HomePage;

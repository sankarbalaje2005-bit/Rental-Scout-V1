import { Link, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ListingDetailPage from "./pages/ListingDetailPage";
import NewListingPage from "./pages/NewListingPage";
import LoginPage from "./pages/LoginPage";
import useAuth from "./hooks/useAuth";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import ProtectedRoute from "./components/ProtectedRoute";
import "./App.css";

function App() {
  const { user, authLoading, logout } = useAuth();
  return (
    <div className="app">
      <header className="app-header">
        <div className="container header-content">
          <div className="brand-wrapper">
            <span className="brand-icon" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </span>
            <div>
              <h1>
                <Link className="brand-link" to="/">
                  Rental Scout
                </Link>
              </h1>
              <p>Find a rental home that fits your needs.</p>
            </div>
          </div>

          <nav className="nav-actions" aria-label="Main navigation">
            {authLoading ? (
              <span className="current-user">Checking login...</span>
            ) : user ? (
              <>
                <span className="current-user">Hello, {user.name}</span>
                {user.is_admin && (
                  <Link className="nav-link" to="/admin/listings/new">
                    Add listing
                  </Link>
                )}
                <Link className="nav-link" to="/dashboard">
                  Dashboard
                </Link>
                <button className="nav-button" type="button" onClick={logout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="nav-link" to="/login">
                  Login
                </Link>

                <Link className="nav-link nav-link-primary" to="/signup">
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/listings/:id" element={<ListingDetailPage />} />
        <Route
          path="/admin/listings/new"
          element={
            <ProtectedRoute adminOnly>
              <NewListingPage />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;

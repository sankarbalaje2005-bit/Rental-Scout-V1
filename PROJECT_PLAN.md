# Rental Scout Full-Stack v1

## Problem

People need a simple way to browse available rental properties and save the ones they like.

## MVP

- Browse rental listings
- View listing details
- Sign up and log in
- Save and remove favorites
- View a private user dashboard
- Allow an admin to manage listings

## User Roles

### Visitor
- Browse listings
- View listing details
- Sign up or log in

### User
- Do everything a visitor can do
- Save favorites
- Remove favorites
- View a private dashboard

### Admin
- Create listings
- Edit listings
- Delete listings

## Database Schema

### users

| Column | Type | Rules |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password_hash | TEXT | NOT NULL |
| is_admin | BOOLEAN | DEFAULT FALSE |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

### listings

| Column | Type | Rules |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| title | VARCHAR(150) | NOT NULL |
| description | TEXT | NOT NULL |
| city | VARCHAR(100) | NOT NULL |
| monthly_rent | NUMERIC(10,2) | NOT NULL |
| bedrooms | INTEGER | NOT NULL |
| image_url | TEXT | optional |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

### favorites

| Column | Type | Rules |
|---|---|---|
| user_id | INTEGER | FOREIGN KEY -> users.id |
| listing_id | INTEGER | FOREIGN KEY -> listings.id |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

- The combination of `user_id` and `listing_id` must be unique.
- Deleting a user should delete that user's favorites.
- Deleting a listing should delete favorites connected to that listing.

## Backend Routes

### Authentication

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | Public | Create a user account |
| POST | /api/auth/login | Public | Check credentials and return a token |
| GET | /api/auth/me | Logged-in user | Return the current user |

### Listings

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | /api/listings | Public | Return all listings |
| GET | /api/listings/:id | Public | Return one listing |
| POST | /api/listings | Admin | Create a listing |
| PUT | /api/listings/:id | Admin | Update a listing |
| DELETE | /api/listings/:id | Admin | Delete a listing |

### Favorites

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | /api/favorites | Logged-in user | Return the current user's favorites |
| POST | /api/favorites/:listingId | Logged-in user | Save a favorite |
| DELETE | /api/favorites/:listingId | Logged-in user | Remove a favorite |

## Frontend Pages

| Page | Browser Path | Access | Purpose |
|---|---|---|---|
| Home | / | Public | Browse all rental listings |
| Listing Details | /listings/:id | Public | View one rental listing |
| Signup | /signup | Public | Create an account |
| Login | /login | Public | Log in to an account |
| Dashboard | /dashboard | Logged-in user | View and remove saved favorites |
| Admin Listings | /admin/listings | Admin | View and delete listings |
| New Listing | /admin/listings/new | Admin | Create a listing |
| Edit Listing | /admin/listings/:id/edit | Admin | Update a listing |

## Shared Components

- Navbar
- ListingCard
- ListingForm
- ProtectedRoute
- AdminRoute

## User Stories

- As a visitor, I want to browse rental listings, so that I can see available homes.
- As a visitor, I want to view a listing's details, so that I can decide whether it meets my needs.
- As a visitor, I want to create an account and log in, so that I can use private features.
- As a logged-in user, I want to save a listing, so that I can find it again later.
- As a logged-in user, I want to view and remove favorites from my dashboard, so that I can manage my saved listings.
- As an admin, I want to create, edit, and delete listings, so that the rental information stays current.

const express = require("express");
const cors = require("cors");
const pool = require("./db");
const authRoutes = require("./routes/authRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const requireAuth = require("./middleware/auth");
const requireAdmin = require("./middleware/admin");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/favorites", favoriteRoutes);

app.get("/api/health", (req, res) => {
  res.json({ message: "Rental Scout API is running" });
});

app.get("/api/listings", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM listings ORDER BY id");

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not fetch listings" });
  }
});

app.get("/api/listings/:id", async (req, res) => {
  const listingId = Number(req.params.id);

  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({ message: "Invalid listing ID" });
  }

  try {
    const result = await pool.query("SELECT * FROM listings WHERE id = $1", [
      listingId,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Listing not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not fetch listing" });
  }
});

// Temporary Day 37 route.
// Admin protection will be added during the authentication checkpoint.
app.post("/api/listings", requireAuth, requireAdmin, async (req, res) => {
  const { title, description, city, monthly_rent, bedrooms, image_url } =
    req.body;

  const errors = [];
  const rent = Number(monthly_rent);
  const bedroomCount = Number(bedrooms);

  if (typeof title !== "string" || title.trim().length < 3) {
    errors.push("Title must contain at least 3 characters");
  }

  if (typeof description !== "string" || description.trim().length < 10) {
    errors.push("Description must contain at least 10 characters");
  }

  if (typeof city !== "string" || city.trim().length < 2) {
    errors.push("City must contain at least 2 characters");
  }

  if (!Number.isFinite(rent) || rent <= 0) {
    errors.push("Monthly rent must be greater than 0");
  }

  if (!Number.isInteger(bedroomCount) || bedroomCount < 0) {
    errors.push("Bedrooms must be a whole number of 0 or more");
  }

  if (
    image_url !== undefined &&
    image_url !== null &&
    typeof image_url !== "string"
  ) {
    errors.push("Image URL must be text");
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const result = await pool.query(
      `INSERT INTO listings
        (title, description, city, monthly_rent, bedrooms, image_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        title.trim(),
        description.trim(),
        city.trim(),
        rent,
        bedroomCount,
        typeof image_url === "string" && image_url.trim()
          ? image_url.trim()
          : null,
      ],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not create listing" });
  }
});

// Temporary Day 37 route.
// Admin protection will be added during the authentication checkpoint.
app.put("/api/listings/:id", requireAuth, requireAdmin, async (req, res) => {
  const listingId = Number(req.params.id);

  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({ message: "Invalid listing ID" });
  }

  const { title, description, city, monthly_rent, bedrooms, image_url } =
    req.body;

  const errors = [];
  const rent = Number(monthly_rent);
  const bedroomCount = Number(bedrooms);

  if (typeof title !== "string" || title.trim().length < 3) {
    errors.push("Title must contain at least 3 characters");
  }

  if (typeof description !== "string" || description.trim().length < 10) {
    errors.push("Description must contain at least 10 characters");
  }

  if (typeof city !== "string" || city.trim().length < 2) {
    errors.push("City must contain at least 2 characters");
  }

  if (!Number.isFinite(rent) || rent <= 0) {
    errors.push("Monthly rent must be greater than 0");
  }

  if (!Number.isInteger(bedroomCount) || bedroomCount < 0) {
    errors.push("Bedrooms must be a whole number of 0 or more");
  }

  if (
    image_url !== undefined &&
    image_url !== null &&
    typeof image_url !== "string"
  ) {
    errors.push("Image URL must be text");
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const result = await pool.query(
      `UPDATE listings
       SET title = $1,
           description = $2,
           city = $3,
           monthly_rent = $4,
           bedrooms = $5,
           image_url = $6
       WHERE id = $7
       RETURNING *`,
      [
        title.trim(),
        description.trim(),
        city.trim(),
        rent,
        bedroomCount,
        typeof image_url === "string" && image_url.trim()
          ? image_url.trim()
          : null,
        listingId,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Listing not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not update listing" });
  }
});

// Temporary Day 37 route.
// Admin protection will be added during the authentication checkpoint.
app.delete("/api/listings/:id", requireAuth, requireAdmin, async (req, res) => {
  const listingId = Number(req.params.id);

  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({ message: "Invalid listing ID" });
  }

  try {
    const result = await pool.query(
      "DELETE FROM listings WHERE id = $1 RETURNING id",
      [listingId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Listing not found" });
    }

    res.json({ message: "Listing deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not delete listing" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

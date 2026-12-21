const express = require("express");
const pool = require("../db");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// Every route in this file requires a valid JWT.
router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         listings.*,
         favorites.created_at AS favorited_at
       FROM favorites
       JOIN listings
         ON listings.id = favorites.listing_id
       WHERE favorites.user_id = $1
       ORDER BY favorites.created_at DESC`,
      [req.user.id],
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Could not fetch favorites",
    });
  }
});

router.post("/", async (req, res) => {
  const listingId = Number(req.body.listing_id);

  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({
      message: "A valid listing ID is required",
    });
  }

  try {
    const listingResult = await pool.query(
      "SELECT id FROM listings WHERE id = $1",
      [listingId],
    );

    if (listingResult.rows.length === 0) {
      return res.status(404).json({
        message: "Listing not found",
      });
    }

    const result = await pool.query(
      `INSERT INTO favorites (user_id, listing_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, listing_id) DO NOTHING
       RETURNING *`,
      [req.user.id, listingId],
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        message: "Listing is already in your favorites",
      });
    }

    res.status(201).json({
      message: "Listing added to favorites",
      favorite: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Could not save favorite",
    });
  }
});

router.delete("/:listingId", async (req, res) => {
  const listingId = Number(req.params.listingId);

  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({
      message: "Invalid listing ID",
    });
  }

  try {
    const result = await pool.query(
      `DELETE FROM favorites
       WHERE user_id = $1 AND listing_id = $2
       RETURNING listing_id`,
      [req.user.id, listingId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Favorite not found",
      });
    }

    res.json({
      message: "Listing removed from favorites",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Could not remove favorite",
    });
  }
});

module.exports = router;

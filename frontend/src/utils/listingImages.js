const FALLBACK_LISTING_IMAGES = [
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80",
];

export function getFallbackImage(listing) {
  const index =
    Math.abs(Number(listing?.id) || 0) % FALLBACK_LISTING_IMAGES.length;
  return FALLBACK_LISTING_IMAGES[index];
}

export function getListingImage(listing) {
  if (listing?.image_url && listing.image_url.trim() !== "") {
    return listing.image_url;
  }
  return getFallbackImage(listing);
}

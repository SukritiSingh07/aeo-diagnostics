import Fuse from 'fuse.js';

// Fuzzy-matches a product name string against a list of product objects.
// Searches across both product_name and brand fields with a 0.4 similarity threshold.
// Returns the best match with an inverted confidence score (0–1), or null if nothing qualifies.
export function fuzzyMatch(productName, productList) {
  if (!productName || !productList || productList.length === 0) return null;

  const fuse = new Fuse(productList, {
    keys: ['product_name', 'brand'],
    threshold: 0.4,
    includeScore: true,
  });

  const results = fuse.search(productName);
  if (results.length === 0) return null;

  const best = results[0];
  // Fuse score: 0 = perfect match, 1 = no match — invert for a human-readable confidence value
  const confidence = parseFloat((1 - (best.score ?? 1)).toFixed(3));

  return { ...best.item, confidence };
}

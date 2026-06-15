import { semanticSearch } from "../services/searchService.js";
import { SearchLog } from "../models/SearchLog.js";

export async function search(req, res) {
  const { query, limit } = req.body;
  if (!query || !query.trim()) {
    return res.status(400).json({ message: "query is required" });
  }

  const ranked = await semanticSearch(query, limit || 8);
  const productIds = ranked.map(item => item.productId);

  // Save the search log to MongoDB
  const log = new SearchLog({
    query,
    matchedProductIds: productIds,
    resultCount: productIds.length
  });
  await log.save();

  // Return formatted results matching the gateway expectation
  return res.json({
    matches: ranked.map(item => ({
      productId: item.productId,
      score: item.semanticScore,
      reason: item.reason
    })),
    logId: log._id
  });
}


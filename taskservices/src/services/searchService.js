import { GoogleGenerativeAI } from "@google/generative-ai";
import { ProductDescription } from "../models/ProductDescription.js";

let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  console.log("Gemini AI API initialized for Semantic Search");
} else {
  console.log("No GEMINI_API_KEY found, using local TF-IDF lexical semantic fallback");
}

function getProductText(product) {
  return `
    Product SKU: ${product.sku}
    Headline: ${product.headline}
    Description: ${product.longDescription}
    Keywords: ${product.keywords?.join(" ") || ""}
    Use Cases: ${product.useCases?.join(" ") || ""}
  `.trim();
}

async function getEmbedding(text) {
  if (!genAI) return null;
  try {
    const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
    const result = await model.embedContent(text);
    return result.embedding.values;
  } catch (error) {
    console.error("Error generating embedding:", error.message);
    return null;
  }
}

function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

function calculateFallbackScore(query, text) {
  const qWords = query.toLowerCase().split(/\W+/).filter(Boolean);
  const dWords = text.toLowerCase().split(/\W+/).filter(Boolean);
  if (qWords.length === 0) return 0;

  let matches = 0;
  const dWordSet = new Set(dWords);

  qWords.forEach(qw => {
    if (dWordSet.has(qw)) {
      matches += 1.0;
    } else {
      for (const dw of dWords) {
        if (dw.includes(qw) || qw.includes(dw)) {
          matches += 0.5;
          break;
        }
      }
    }
  });

  return matches / qWords.length;
}

export async function semanticSearch(query, limit = 8) {
  const docs = await ProductDescription.find();
  const isSemantic = !!genAI;
  let queryEmbedding = null;

  if (isSemantic) {
    queryEmbedding = await getEmbedding(query);
  }

  const scoredDocs = await Promise.all(
    docs.map(async (doc) => {
      let score = 0;
      let usedEmbedding = false;

      if (isSemantic && queryEmbedding) {
        // If the document doesn't have an embedding cached, generate and save it
        if (!doc.embedding || doc.embedding.length === 0) {
          const productText = getProductText(doc);
          const emb = await getEmbedding(productText);
          if (emb) {
            doc.embedding = emb;
            await doc.save();
          }
        }

        if (doc.embedding && doc.embedding.length > 0) {
          score = cosineSimilarity(queryEmbedding, doc.embedding);
          usedEmbedding = true;
        }
      }

      // Fall back if semantic search failed or isn't enabled
      if (!usedEmbedding) {
        const productText = getProductText(doc);
        score = calculateFallbackScore(query, productText);
      }

      return {
        productId: doc.productId,
        sku: doc.sku,
        headline: doc.headline,
        longDescription: doc.longDescription,
        useCases: doc.useCases,
        keywords: doc.keywords,
        specs: doc.specs,
        semanticScore: score,
        reason: usedEmbedding 
          ? `Semantic similarity: ${(score * 100).toFixed(0)}%`
          : `Keyword match: ${(score * 100).toFixed(0)}%`
      };
    })
  );

  // Filter out zero matches, sort descending, and limit
  const threshold = isSemantic ? 0.35 : 0.05; // Slightly lower threshold for semantic to match natural phrasing
  return scoredDocs
    .filter(item => item.semanticScore >= threshold)
    .sort((a, b) => b.semanticScore - a.semanticScore)
    .slice(0, limit);
}

// Helper to pre-embed during seeding
export async function preEmbedDescription(doc) {
  if (!genAI) return;
  if (!doc.embedding || doc.embedding.length === 0) {
    const productText = getProductText(doc);
    const emb = await getEmbedding(productText);
    if (emb) {
      doc.embedding = emb;
      await doc.save();
      console.log(`Generated and saved embedding for SKU: ${doc.sku}`);
    }
  }
}
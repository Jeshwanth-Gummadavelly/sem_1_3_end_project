import { ProductDescription } from "../models/ProductDescription.js";
import { preEmbedDescription } from "./searchService.js";

const descriptions = [
  {
    productId: 1,
    sku: "NOVA-G15",
    headline: "A performance laptop for gaming, editing, and college projects.",
    longDescription: "NovaBook G15 Pro balances price and performance with dedicated graphics, a high-refresh display, and enough memory for modern games, CAD labs, and video editing.",
    useCases: ["gaming", "engineering college", "video editing", "3D work"],
    keywords: ["affordable", "gaming laptop", "rtx", "performance", "student"]
  },
  {
    productId: 2,
    sku: "ZEN-AIR",
    headline: "A quiet lightweight laptop for productivity and travel.",
    longDescription: "ZenBook Air 14 is built for people who carry a laptop all day and want battery life, a premium body, and smooth everyday performance.",
    useCases: ["office", "travel", "coding", "presentations"],
    keywords: ["thin", "light", "battery", "portable", "business"]
  },
  {
    productId: 3,
    sku: "PIXELUX-9",
    headline: "A camera-first phone for low light, portraits, and creator shots.",
    longDescription: "Pixelux 9 Camera Phone uses a large sensor and advanced night processing to make photography reliable in restaurants, concerts, travel, and everyday memories.",
    useCases: ["photography", "night shots", "content creation", "travel"],
    keywords: ["best phone for photography", "camera", "portrait", "zoom", "night mode"]
  },
  {
    productId: 4,
    sku: "MOTO-EDGE",
    headline: "A clean and fast phone for everyday users.",
    longDescription: "Moto Edge Studio focuses on a crisp display, fast charging, and simple software for users who want a balanced phone without a flagship price.",
    useCases: ["daily phone", "streaming", "social media"],
    keywords: ["budget phone", "oled", "fast charging", "android"]
  },
  {
    productId: 5,
    sku: "SONIC-Q7",
    headline: "Travel headphones with calm noise cancellation and long battery life.",
    longDescription: "SonicQuiet Q7 is tuned for flights, commuting, hostel study sessions, and focused work with adaptive ANC and soft all-day cushions.",
    useCases: ["travel", "study", "office focus", "music"],
    keywords: ["noise cancelling", "headphones", "travel", "anc", "battery"]
  },
  {
    productId: 6,
    sku: "BASS-POD",
    headline: "A small waterproof speaker for casual music anywhere.",
    longDescription: "BassPod Mini fits into a backpack and brings punchy bass to dorm rooms, picnics, and quick outdoor plans.",
    useCases: ["outdoor", "party", "hostel", "portable music"],
    keywords: ["speaker", "waterproof", "bass", "portable"]
  },
  {
    productId: 7,
    sku: "FRAME-X2",
    headline: "A serious mirrorless camera for creators and film students.",
    longDescription: "FrameShot X2 Mirrorless delivers crisp 4K footage, fast autofocus, and lens flexibility for creators who need room to grow.",
    useCases: ["filmmaking", "photography", "youtube", "wedding shoots"],
    keywords: ["mirrorless", "4k", "autofocus", "camera", "creator"]
  },
  {
    productId: 8,
    sku: "VLOG-CAM",
    headline: "A compact camera made for vlogging and quick creator setups.",
    longDescription: "VlogCam Pocket gives new creators a simple flip-screen camera with clean video and wireless microphone support.",
    useCases: ["vlogging", "shorts", "travel video", "beginner creator"],
    keywords: ["vlog", "camera", "creator", "pocket", "video"]
  },
  {
    productId: 9,
    sku: "FIT-ORB",
    headline: "A daily fitness watch for health tracking and campus routines.",
    longDescription: "FitOrb Active Watch tracks workouts, sleep, heart rate, and outdoor runs with a bright AMOLED display and reliable battery life.",
    useCases: ["fitness", "health", "running", "daily tracking"],
    keywords: ["smartwatch", "fitness", "gps", "health", "battery"]
  },
  {
    productId: 10,
    sku: "TAB-STUDIO",
    headline: "A portable tablet for notes, study, drawing, and entertainment.",
    longDescription: "Tab Studio 11 is useful for handwritten notes, streaming, reading PDFs, and multitasking with a stylus-friendly display.",
    useCases: ["study", "notes", "drawing", "tablet productivity"],
    keywords: ["tablet", "stylus", "student", "notes", "display"]
  }
];

export async function seedDescriptions() {
  for (const description of descriptions) {
    let doc = await ProductDescription.findOne({ sku: description.sku });
    if (!doc) {
      doc = new ProductDescription(description);
      await doc.save();
    }
    await preEmbedDescription(doc);
  }
  console.log("Seeded MongoDB product descriptions");
}

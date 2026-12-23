import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const adminPassword = await hash("admin123", 12);
  const userPassword = await hash("user123", 12);

  await prisma.user.upsert({
    where: { email: "admin@nexmart.com" },
    update: {},
    create: {
      email: "admin@nexmart.com",
      name: "Admin User",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "user@nexmart.com" },
    update: {},
    create: {
      email: "user@nexmart.com",
      name: "Demo User",
      password: userPassword,
      role: "USER",
    },
  });

  const px = (id: number, w = 800, h = 800) =>
    `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?w=${w}&h=${h}&fit=crop&auto=compress&cs=tinysrgb`;

  const categoryData = [
    { name: "Electronics", slug: "electronics", description: "Audio, wearables, cameras and desk gear", image: px(3394665, 800, 600), sortOrder: 1 },
    { name: "Clothing", slug: "clothing", description: "Everyday basics, outerwear and accessories", image: px(18186105, 800, 600), sortOrder: 2 },
    { name: "Home & Outdoor", slug: "home-outdoor", description: "Kitchen, decor and camping essentials", image: px(38521023, 800, 600), sortOrder: 3 },
    { name: "Sports", slug: "sports", description: "Training equipment and sports gear", image: px(3931367, 800, 600), sortOrder: 4 },
    { name: "Beauty & Health", slug: "beauty", description: "Skincare, makeup and personal care", image: px(205923, 800, 600), sortOrder: 5 },
  ];

  const categories = await Promise.all(
    categoryData.map((c) =>
      prisma.category.upsert({
        where: { slug: c.slug },
        update: { name: c.name, description: c.description, image: c.image, sortOrder: c.sortOrder },
        create: c,
      })
    )
  );
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  type SeedProduct = {
    name: string; slug: string; description: string; price: number; comparePrice?: number;
    stock: number; sku: string; brand: string; photos: number[]; rating: number;
    reviewCount: number; isFeatured?: boolean; category: string;
  };

  // Every photo was matched to its product by hand (Pexels, free licence).
  const products: SeedProduct[] = [
    // Electronics
    { name: "Wireless Bluetooth Headphones", slug: "wireless-bluetooth-headphones", description: "Over-ear headphones with active noise cancellation, 30-hour battery and a fold-flat frame for travel.", price: 89.99, comparePrice: 129.99, stock: 45, sku: "WBH-001", brand: "AudioTech", photos: [3394665, 3394650, 7772548], rating: 4.5, reviewCount: 128, isFeatured: true, category: "electronics" },
    { name: "Smart Watch Pro", slug: "smart-watch-pro", description: "Heart rate, sleep and GPS run tracking with a 5-day battery and phone notifications.", price: 199.99, comparePrice: 249.99, stock: 30, sku: "SWP-002", brand: "TechGear", photos: [5081914, 31406903, 11700618], rating: 4.3, reviewCount: 89, isFeatured: true, category: "electronics" },
    { name: "Laptop Stand Adjustable", slug: "laptop-stand-adjustable", description: "Aluminium stand that lifts your screen to eye level. Six height settings, folds flat.", price: 49.99, stock: 80, sku: "LSA-006", brand: "DeskPro", photos: [34502055], rating: 4.4, reviewCount: 112, category: "electronics" },
    { name: "Mechanical Gaming Keyboard", slug: "mechanical-gaming-keyboard", description: "Hot-swappable switches, PBT keycaps and per-key RGB lighting in a compact 75% layout.", price: 79.99, comparePrice: 99.99, stock: 35, sku: "MGK-007", brand: "GamePro", photos: [9020272, 12561283], rating: 4.8, reviewCount: 203, isFeatured: true, category: "electronics" },
    { name: "Wireless Mouse Ergonomic", slug: "wireless-mouse-ergonomic", description: "Sculpted wireless mouse with adjustable DPI, silent clicks and a 70-day battery.", price: 39.99, stock: 90, sku: "WME-012", brand: "ErgoTech", photos: [6932748], rating: 4.4, reviewCount: 92, category: "electronics" },
    { name: "Portable Bluetooth Speaker", slug: "portable-bluetooth-speaker", description: "Waterproof speaker with 360° sound and 12 hours of playback. Clips onto a bag.", price: 59.99, comparePrice: 79.99, stock: 64, sku: "PBS-013", brand: "AudioTech", photos: [13465232], rating: 4.5, reviewCount: 141, category: "electronics" },
    { name: "True Wireless Earbuds", slug: "true-wireless-earbuds", description: "Compact earbuds with a pocket charging case, touch controls and 24 hours total listening.", price: 69.99, comparePrice: 89.99, stock: 120, sku: "TWE-014", brand: "AudioTech", photos: [3921827, 16703772], rating: 4.4, reviewCount: 312, isFeatured: true, category: "electronics" },
    { name: "Mirrorless Camera Kit", slug: "mirrorless-camera-kit", description: "24MP mirrorless body with a 15-45mm kit lens, 4K video and a flip-up screen.", price: 649.0, comparePrice: 749.0, stock: 12, sku: "MCK-015", brand: "Lumora", photos: [19969445, 19969447], rating: 4.7, reviewCount: 58, category: "electronics" },
    { name: "Wireless Game Controller", slug: "wireless-game-controller", description: "Low-latency controller for PC and mobile with textured grips and rumble.", price: 49.99, stock: 70, sku: "WGC-016", brand: "GamePro", photos: [30302447, 4714924], rating: 4.6, reviewCount: 187, category: "electronics" },
    { name: "10-inch Tablet", slug: "ten-inch-tablet", description: "Full HD display, 128GB storage and all-day battery for reading, streaming and notes.", price: 229.0, comparePrice: 279.0, stock: 25, sku: "TAB-017", brand: "TechGear", photos: [6373027, 17150248], rating: 4.2, reviewCount: 74, category: "electronics" },

    // Clothing
    { name: "Cotton Casual T-Shirt", slug: "cotton-casual-t-shirt", description: "Heavyweight organic cotton tee with a relaxed fit. Comes in black and white.", price: 24.99, comparePrice: 34.99, stock: 150, sku: "CCT-004", brand: "ComfortWear", photos: [18186105, 8532616, 18186106], rating: 4.2, reviewCount: 67, category: "clothing" },
    { name: "Denim Jacket Classic", slug: "denim-jacket-classic", description: "Mid-blue trucker jacket in rigid denim with a vintage wash and copper buttons.", price: 59.99, stock: 40, sku: "DJC-009", brand: "UrbanStyle", photos: [11096066, 13662420], rating: 4.3, reviewCount: 56, category: "clothing" },
    { name: "Fleece Pullover Hoodie", slug: "fleece-pullover-hoodie", description: "Brushed-back fleece hoodie with a lined hood and kangaroo pocket.", price: 44.99, comparePrice: 54.99, stock: 85, sku: "FPH-018", brand: "ComfortWear", photos: [9594679, 6786666], rating: 4.6, reviewCount: 143, isFeatured: true, category: "clothing" },
    { name: "Everyday White Sneakers", slug: "everyday-white-sneakers", description: "Low-profile leather sneakers with a cushioned insole that go with everything.", price: 74.99, stock: 58, sku: "EWS-019", brand: "UrbanStyle", photos: [11324518], rating: 4.4, reviewCount: 96, category: "clothing" },
    { name: "Ribbed Knit Beanie", slug: "ribbed-knit-beanie", description: "Soft wool-blend beanie with a fold-over cuff. One size.", price: 16.99, stock: 200, sku: "RKB-020", brand: "NorthLoop", photos: [37484033, 33258846], rating: 4.5, reviewCount: 61, category: "clothing" },
    { name: "Leather Travel Backpack", slug: "leather-travel-backpack", description: "Full-grain leather backpack with a padded 15-inch laptop sleeve and brass hardware.", price: 129.0, comparePrice: 159.0, stock: 18, sku: "LTB-021", brand: "NorthLoop", photos: [17426948, 25860811], rating: 4.7, reviewCount: 39, category: "clothing" },
    { name: "Polarised Sunglasses", slug: "polarised-sunglasses", description: "Lightweight frames with polarised UV400 lenses and a hard case.", price: 34.99, comparePrice: 44.99, stock: 95, sku: "PSG-022", brand: "Solara", photos: [5465834, 26575042], rating: 4.3, reviewCount: 88, category: "clothing" },
    { name: "Bifold Leather Wallet", slug: "bifold-leather-wallet", description: "Slim hand-stitched wallet with six card slots and RFID blocking.", price: 29.99, stock: 110, sku: "BLW-023", brand: "NorthLoop", photos: [915917, 28028262], rating: 4.6, reviewCount: 124, category: "clothing" },

    // Home & Outdoor
    { name: "Outdoor Camping Tent", slug: "outdoor-camping-tent", description: "4-person waterproof dome tent that pitches in under ten minutes.", price: 159.99, comparePrice: 199.99, stock: 20, sku: "OCT-005", brand: "WildGear", photos: [4268094, 17192955], rating: 4.6, reviewCount: 45, category: "home-outdoor" },
    { name: "Portable Blender", slug: "portable-blender", description: "USB-C rechargeable blender with a 400ml cup. Blends smoothies in 30 seconds.", price: 29.99, comparePrice: 39.99, stock: 75, sku: "PBL-010", brand: "BlendGo", photos: [27861734, 27861719], rating: 4.1, reviewCount: 134, category: "home-outdoor" },
    { name: "Stoneware Mug Set", slug: "stoneware-mug-set", description: "Set of two 350ml matte stoneware mugs. Dishwasher and microwave safe.", price: 22.99, stock: 140, sku: "SMS-024", brand: "Hearth", photos: [6312194, 6312177], rating: 4.7, reviewCount: 203, category: "home-outdoor" },
    { name: "Glass French Press", slug: "glass-french-press", description: "1-litre borosilicate French press with a bamboo lid and stainless filter.", price: 27.99, comparePrice: 34.99, stock: 66, sku: "GFP-025", brand: "Hearth", photos: [22608921, 12247242], rating: 4.5, reviewCount: 117, isFeatured: true, category: "home-outdoor" },
    { name: "Soy Wax Scented Candle", slug: "soy-wax-scented-candle", description: "Hand-poured soy candle with cotton wick. Around 45 hours of burn time.", price: 18.99, stock: 130, sku: "SWC-026", brand: "Hearth", photos: [9518738, 30199169], rating: 4.6, reviewCount: 158, category: "home-outdoor" },
    { name: "Ceramic Planter with Succulent", slug: "ceramic-planter-succulent", description: "Matte ceramic planter with a drainage hole, shipped with a live succulent.", price: 19.99, stock: 48, sku: "CPS-027", brand: "Greenhouse", photos: [38521023, 11021567], rating: 4.4, reviewCount: 72, category: "home-outdoor" },
    { name: "Vintage Camping Lantern", slug: "vintage-camping-lantern", description: "Rechargeable LED lantern with a warm dimmable glow and a hanging hook.", price: 32.99, stock: 54, sku: "VCL-028", brand: "WildGear", photos: [17494903, 22669473], rating: 4.5, reviewCount: 63, category: "home-outdoor" },
    { name: "Insulated Water Bottle", slug: "insulated-water-bottle", description: "Double-wall steel bottle that keeps drinks cold for 24 hours. 750ml.", price: 24.99, comparePrice: 29.99, stock: 180, sku: "IWB-029", brand: "WildGear", photos: [3737800, 3737799], rating: 4.7, reviewCount: 266, category: "home-outdoor" },
    { name: "Mushroom Desk Lamp", slug: "mushroom-desk-lamp", description: "Compact LED desk lamp with three colour temperatures and a touch dimmer.", price: 39.99, stock: 42, sku: "MDL-030", brand: "Lumen&Co", photos: [28461166], rating: 4.3, reviewCount: 51, category: "home-outdoor" },

    // Sports
    { name: "Running Shoes Elite", slug: "running-shoes-elite", description: "Lightweight knit running shoes with responsive foam cushioning.", price: 129.99, stock: 60, sku: "RSE-003", brand: "SportMax", photos: [1456733], rating: 4.7, reviewCount: 256, isFeatured: true, category: "sports" },
    { name: "Yoga Mat Premium", slug: "yoga-mat-premium", description: "6mm non-slip mat with a carrying strap. Easy to wipe clean.", price: 34.99, comparePrice: 49.99, stock: 100, sku: "YMP-008", brand: "ZenFit", photos: [4325462], rating: 4.5, reviewCount: 89, category: "sports" },
    { name: "Hex Dumbbell Pair", slug: "hex-dumbbell-pair", description: "Rubber-coated hex dumbbells with knurled chrome handles. Sold as a pair.", price: 54.99, stock: 38, sku: "HDP-031", brand: "IronCore", photos: [3931367, 29224210], rating: 4.8, reviewCount: 174, category: "sports" },
    { name: "Indoor/Outdoor Basketball", slug: "indoor-outdoor-basketball", description: "Size 7 composite leather ball with deep channels for grip.", price: 29.99, stock: 72, sku: "IOB-032", brand: "SportMax", photos: [34688570], rating: 4.5, reviewCount: 83, category: "sports" },
    { name: "Graphite Tennis Racket", slug: "graphite-tennis-racket", description: "Pre-strung graphite racket, 100 sq in head, with a protective cover.", price: 89.99, comparePrice: 109.99, stock: 27, sku: "GTR-033", brand: "SportMax", photos: [32201684, 27152933], rating: 4.4, reviewCount: 47, category: "sports" },
    { name: "Cast Iron Kettlebell", slug: "cast-iron-kettlebell", description: "Single-piece cast iron kettlebell with a wide handle. 12kg.", price: 44.99, stock: 33, sku: "CIK-034", brand: "IronCore", photos: [13863727, 8978325], rating: 4.7, reviewCount: 98, category: "sports" },
    { name: "Training Football", slug: "training-football", description: "Size 5 machine-stitched football for grass and turf.", price: 21.99, stock: 90, sku: "TFB-035", brand: "SportMax", photos: [21792470, 38105639], rating: 4.3, reviewCount: 59, category: "sports" },

    // Beauty & Health
    { name: "Skincare Serum Set", slug: "skincare-serum-set", description: "Vitamin C and hyaluronic acid serum duo with glass droppers.", price: 44.99, comparePrice: 59.99, stock: 55, sku: "SSS-011", brand: "GlowLab", photos: [8102129, 4735937], rating: 4.6, reviewCount: 178, isFeatured: true, category: "beauty" },
    { name: "Eau de Parfum 50ml", slug: "eau-de-parfum-50ml", description: "Warm woody fragrance with notes of cedar, amber and bergamot.", price: 64.99, comparePrice: 79.99, stock: 40, sku: "EDP-036", brand: "Maison Vela", photos: [15096784, 1666405], rating: 4.5, reviewCount: 92, category: "beauty" },
    { name: "Makeup Brush Set", slug: "makeup-brush-set", description: "Five vegan brushes with wooden handles for powder, blush and eyes.", price: 26.99, stock: 88, sku: "MBS-037", brand: "GlowLab", photos: [205923, 22481931], rating: 4.6, reviewCount: 131, category: "beauty" },
    { name: "Satin Lipstick Trio", slug: "satin-lipstick-trio", description: "Three long-wear satin lipsticks in everyday nude, rose and red.", price: 24.99, stock: 105, sku: "SLT-038", brand: "GlowLab", photos: [7256093, 34321279], rating: 4.4, reviewCount: 117, category: "beauty" },
    { name: "Daily Moisturising Cream", slug: "daily-moisturising-cream", description: "Lightweight ceramide moisturiser for all skin types. 50ml jar.", price: 19.99, stock: 120, sku: "DMC-039", brand: "GlowLab", photos: [14473476, 10221858], rating: 4.5, reviewCount: 205, category: "beauty" },
    { name: "Bamboo Toothbrush 4-Pack", slug: "bamboo-toothbrush-4-pack", description: "Biodegradable bamboo handles with soft charcoal bristles.", price: 9.99, stock: 250, sku: "BTB-040", brand: "Greenhouse", photos: [7055268], rating: 4.3, reviewCount: 78, category: "beauty" },
  ];

  for (const { photos, category, ...p } of products) {
    const data = {
      ...p,
      comparePrice: p.comparePrice ?? null,
      isFeatured: p.isFeatured ?? false,
      images: photos.map((id) => px(id)),
      categoryId: cat[category],
    };
    // Update existing rows too, so reseeding a live database fixes old photos.
    await prisma.product.upsert({ where: { slug: p.slug }, update: data, create: data });
  }

  console.log("✅ Seed completed successfully");
  console.log(`- Admin: admin@nexmart.com / admin123`);
  console.log(`- User: user@nexmart.com / user123`);
  console.log(`- ${products.length} products created`);
  console.log(`- ${categories.length} categories created`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
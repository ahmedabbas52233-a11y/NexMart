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
    { name: "Wireless Bluetooth Headphones", slug: "wireless-bluetooth-headphones", description: "Over-ear headphones with active noise cancellation, 30-hour battery and a fold-flat frame for travel.", price: 89.99, comparePrice: 129.99, stock: 45, sku: "WBH-001", brand: "AudioTech", photos: [3394665, 3394650, 3394666, 7772548], rating: 4.5, reviewCount: 128, isFeatured: true, category: "electronics" },
    { name: "Smart Watch Pro", slug: "smart-watch-pro", description: "Heart rate, sleep and GPS run tracking with a 5-day battery and phone notifications.", price: 199.99, comparePrice: 249.99, stock: 30, sku: "SWP-002", brand: "TechGear", photos: [5081914, 31406903, 11700618, 30707908], rating: 4.3, reviewCount: 89, isFeatured: true, category: "electronics" },
    { name: "Laptop Stand Adjustable", slug: "laptop-stand-adjustable", description: "Aluminium stand that lifts your screen to eye level. Six height settings, folds flat.", price: 49.99, stock: 80, sku: "LSA-006", brand: "DeskPro", photos: [34502055, 14458078, 7172439, 6045231], rating: 4.4, reviewCount: 112, category: "electronics" },
    { name: "Mechanical Gaming Keyboard", slug: "mechanical-gaming-keyboard", description: "Hot-swappable switches, PBT keycaps and per-key RGB lighting in a compact 75% layout.", price: 79.99, comparePrice: 99.99, stock: 35, sku: "MGK-007", brand: "GamePro", photos: [9020272, 12561283, 5152261, 6804466], rating: 4.8, reviewCount: 203, isFeatured: true, category: "electronics" },
    { name: "Wireless Mouse Ergonomic", slug: "wireless-mouse-ergonomic", description: "Sculpted wireless mouse with adjustable DPI, silent clicks and a 70-day battery.", price: 39.99, stock: 90, sku: "WME-012", brand: "ErgoTech", photos: [13870516, 18295023, 5931186, 20510003], rating: 4.4, reviewCount: 92, category: "electronics" },
    { name: "Portable Bluetooth Speaker", slug: "portable-bluetooth-speaker", description: "Waterproof speaker with 360° sound and 12 hours of playback. Clips onto a bag.", price: 59.99, comparePrice: 79.99, stock: 64, sku: "PBS-013", brand: "AudioTech", photos: [13465232, 9842750, 32300575, 12021852], rating: 4.5, reviewCount: 141, category: "electronics" },
    { name: "True Wireless Earbuds", slug: "true-wireless-earbuds", description: "Compact earbuds with a pocket charging case, touch controls and 24 hours total listening.", price: 69.99, comparePrice: 89.99, stock: 120, sku: "TWE-014", brand: "AudioTech", photos: [16703772, 33797659, 22940565], rating: 4.4, reviewCount: 312, isFeatured: true, category: "electronics" },
    { name: "Mirrorless Camera Kit", slug: "mirrorless-camera-kit", description: "24MP mirrorless body with a 15-45mm kit lens, 4K video and a flip-up screen.", price: 649.0, comparePrice: 749.0, stock: 12, sku: "MCK-015", brand: "Lumora", photos: [19969445, 19969447, 32885764, 31158794], rating: 4.7, reviewCount: 58, category: "electronics" },
    { name: "Wireless Game Controller", slug: "wireless-game-controller", description: "Low-latency controller for PC and mobile with textured grips and rumble.", price: 49.99, stock: 70, sku: "WGC-016", brand: "GamePro", photos: [30302447, 7887636, 7887634, 10414000], rating: 4.6, reviewCount: 187, category: "electronics" },
    { name: "10-inch Tablet", slug: "ten-inch-tablet", description: "Full HD display, 128GB storage and all-day battery for reading, streaming and notes.", price: 229.0, comparePrice: 279.0, stock: 25, sku: "TAB-017", brand: "TechGear", photos: [6372972, 6968201, 30930284, 25809253], rating: 4.2, reviewCount: 74, category: "electronics" },
    { name: "USB-C Power Bank 10000mAh", slug: "usb-c-power-bank", description: "Slim 10,000mAh power bank with 20W USB-C fast charging. Charges a phone about twice.", price: 24.99, comparePrice: 29.99, stock: 95, sku: "PWB-041", brand: "Voltline", photos: [38649063, 3921704, 10104285, 3921718], rating: 4.4, reviewCount: 133, category: "electronics" },
    { name: "4K Action Camera", slug: "four-k-action-camera", description: "Waterproof to 10m with a case, 4K at 30fps, image stabilisation and a wide-angle lens.", price: 119.0, comparePrice: 149.0, stock: 22, sku: "ACM-042", brand: "Lumora", photos: [2378079, 13695990, 19297707, 11031052], rating: 4.3, reviewCount: 57, category: "electronics" },

    // Clothing
    { name: "Cotton Casual T-Shirt", slug: "cotton-casual-t-shirt", description: "Heavyweight organic cotton tee with a relaxed fit. Comes in black and white.", price: 24.99, comparePrice: 34.99, stock: 150, sku: "CCT-004", brand: "ComfortWear", photos: [18186105, 8532616, 18186106, 34156905], rating: 4.2, reviewCount: 67, category: "clothing" },
    { name: "Denim Jacket Classic", slug: "denim-jacket-classic", description: "Mid-blue trucker jacket in rigid denim with a vintage wash and copper buttons.", price: 59.99, stock: 40, sku: "DJC-009", brand: "UrbanStyle", photos: [11096066, 13662420, 16428734, 16390585], rating: 4.3, reviewCount: 56, category: "clothing" },
    { name: "Fleece Pullover Hoodie", slug: "fleece-pullover-hoodie", description: "Brushed-back fleece hoodie with a lined hood and kangaroo pocket.", price: 44.99, comparePrice: 54.99, stock: 85, sku: "FPH-018", brand: "ComfortWear", photos: [9594679, 9594669, 9594667, 6786666], rating: 4.6, reviewCount: 143, isFeatured: true, category: "clothing" },
    { name: "Everyday White Sneakers", slug: "everyday-white-sneakers", description: "Low-profile leather sneakers with a cushioned insole that go with everything.", price: 74.99, stock: 58, sku: "EWS-019", brand: "UrbanStyle", photos: [11324518, 11324525, 27204251, 7193626], rating: 4.4, reviewCount: 96, category: "clothing" },
    { name: "Ribbed Knit Beanie", slug: "ribbed-knit-beanie", description: "Soft wool-blend beanie with a fold-over cuff. One size.", price: 16.99, stock: 200, sku: "RKB-020", brand: "NorthLoop", photos: [37484033, 11512730, 11630886, 11630887], rating: 4.5, reviewCount: 61, category: "clothing" },
    { name: "Leather Travel Backpack", slug: "leather-travel-backpack", description: "Full-grain leather backpack with a padded 15-inch laptop sleeve and brass hardware.", price: 129.0, comparePrice: 159.0, stock: 18, sku: "LTB-021", brand: "NorthLoop", photos: [17426948, 25860811, 38845858, 26649018], rating: 4.7, reviewCount: 39, category: "clothing" },
    { name: "Polarised Sunglasses", slug: "polarised-sunglasses", description: "Lightweight frames with polarised UV400 lenses and a hard case.", price: 34.99, comparePrice: 44.99, stock: 95, sku: "PSG-022", brand: "Solara", photos: [5465834, 26575042, 1013482, 27347004], rating: 4.3, reviewCount: 88, category: "clothing" },
    { name: "Bifold Leather Wallet", slug: "bifold-leather-wallet", description: "Slim hand-stitched wallet with six card slots and RFID blocking.", price: 29.99, stock: 110, sku: "BLW-023", brand: "NorthLoop", photos: [915917, 28028262, 28028171, 28028234], rating: 4.6, reviewCount: 124, category: "clothing" },
    { name: "Chunky Knit Scarf", slug: "chunky-knit-scarf", description: "Long hand-knitted scarf in a soft acrylic and wool blend.", price: 22.99, stock: 70, sku: "CKS-043", brand: "NorthLoop", photos: [30434968, 30434969, 3654773, 6045254], rating: 4.5, reviewCount: 48, category: "clothing" },
    { name: "Canvas Tote Bag", slug: "canvas-tote-bag", description: "Heavy cotton canvas tote with an inner pocket. Carries a laptop and lunch.", price: 14.99, stock: 160, sku: "CTB-044", brand: "UrbanStyle", photos: [1214212, 19245736, 18785062], rating: 4.6, reviewCount: 91, category: "clothing" },
    { name: "Leather Belt", slug: "classic-leather-belt", description: "Full-grain leather belt with a brushed steel buckle. 35mm wide.", price: 27.99, comparePrice: 34.99, stock: 80, sku: "CLB-045", brand: "NorthLoop", photos: [31959216, 31959214, 38053161, 31959215], rating: 4.4, reviewCount: 66, category: "clothing" },
    { name: "Washed Cotton Cap", slug: "washed-cotton-cap", description: "Six-panel washed cotton cap with an adjustable strap.", price: 15.99, stock: 120, sku: "WCC-046", brand: "UrbanStyle", photos: [7562957, 12284599, 4888594, 38621385], rating: 4.2, reviewCount: 52, category: "clothing" },

    // Home & Outdoor
    { name: "Outdoor Camping Tent", slug: "outdoor-camping-tent", description: "4-person waterproof dome tent that pitches in under ten minutes.", price: 159.99, comparePrice: 199.99, stock: 20, sku: "OCT-005", brand: "WildGear", photos: [4268094, 17192955, 15925118, 20471945], rating: 4.6, reviewCount: 45, category: "home-outdoor" },
    { name: "Portable Blender", slug: "portable-blender", description: "USB-C rechargeable blender with a 400ml cup. Blends smoothies in 30 seconds.", price: 29.99, comparePrice: 39.99, stock: 75, sku: "PBL-010", brand: "BlendGo", photos: [27861734, 27861719, 28100422, 7460165], rating: 4.1, reviewCount: 134, category: "home-outdoor" },
    { name: "Stoneware Mug Set", slug: "stoneware-mug-set", description: "Set of two 350ml matte stoneware mugs. Dishwasher and microwave safe.", price: 22.99, stock: 140, sku: "SMS-024", brand: "Hearth", photos: [6312194, 6312177, 39024946, 31452624], rating: 4.7, reviewCount: 203, category: "home-outdoor" },
    { name: "Glass French Press", slug: "glass-french-press", description: "1-litre borosilicate French press with a bamboo lid and stainless filter.", price: 27.99, comparePrice: 34.99, stock: 66, sku: "GFP-025", brand: "Hearth", photos: [22608921, 12247242, 22608915, 34768067], rating: 4.5, reviewCount: 117, isFeatured: true, category: "home-outdoor" },
    { name: "Soy Wax Scented Candle", slug: "soy-wax-scented-candle", description: "Hand-poured soy candle with cotton wick. Around 45 hours of burn time.", price: 18.99, stock: 130, sku: "SWC-026", brand: "Hearth", photos: [9518738, 30199169, 35505880, 11137699], rating: 4.6, reviewCount: 158, category: "home-outdoor" },
    { name: "Ceramic Planter with Succulent", slug: "ceramic-planter-succulent", description: "Matte ceramic planter with a drainage hole, shipped with a live succulent.", price: 19.99, stock: 48, sku: "CPS-027", brand: "Greenhouse", photos: [38521023, 11021567, 773804, 25539615], rating: 4.4, reviewCount: 72, category: "home-outdoor" },
    { name: "Vintage Camping Lantern", slug: "vintage-camping-lantern", description: "Rechargeable LED lantern with a warm dimmable glow and a hanging hook.", price: 32.99, stock: 54, sku: "VCL-028", brand: "WildGear", photos: [17494903, 22669473, 16427495, 40382481], rating: 4.5, reviewCount: 63, category: "home-outdoor" },
    { name: "Insulated Water Bottle", slug: "insulated-water-bottle", description: "Double-wall steel bottle that keeps drinks cold for 24 hours. 750ml.", price: 24.99, comparePrice: 29.99, stock: 180, sku: "IWB-029", brand: "WildGear", photos: [31511254, 41591966, 3737800], rating: 4.7, reviewCount: 266, category: "home-outdoor" },
    { name: "Mushroom Desk Lamp", slug: "mushroom-desk-lamp", description: "Compact LED desk lamp with three colour temperatures and a touch dimmer.", price: 39.99, stock: 42, sku: "MDL-030", brand: "Lumen&Co", photos: [28461166, 31410610, 1552616, 7439756], rating: 4.3, reviewCount: 51, category: "home-outdoor" },
    { name: "Knitted Throw Blanket", slug: "knitted-throw-blanket", description: "Soft cotton knit throw, 130 x 170cm, for the sofa or the end of the bed.", price: 39.99, comparePrice: 49.99, stock: 44, sku: "KTB-047", brand: "Hearth", photos: [30838013, 6717265, 3996529, 10373509], rating: 4.7, reviewCount: 104, category: "home-outdoor" },
    { name: "Cast Iron Skillet 26cm", slug: "cast-iron-skillet", description: "Pre-seasoned cast iron pan for hob, oven or campfire.", price: 34.99, stock: 36, sku: "CIS-048", brand: "Hearth", photos: [30537297, 33429151, 30733431, 6294382], rating: 4.8, reviewCount: 139, isFeatured: true, category: "home-outdoor" },
    { name: "Wooden Wall Clock", slug: "wooden-wall-clock", description: "Silent sweep wall clock with a wooden frame. 30cm diameter.", price: 29.99, comparePrice: 36.99, stock: 30, sku: "WWC-049", brand: "Hearth", photos: [20050353, 191703, 15797564, 14976142], rating: 4.3, reviewCount: 41, category: "home-outdoor" },

    // Sports
    { name: "Running Shoes Elite", slug: "running-shoes-elite", description: "Lightweight knit running shoes with responsive foam cushioning.", price: 129.99, stock: 60, sku: "RSE-003", brand: "SportMax", photos: [1456733, 8858124, 9207813], rating: 4.7, reviewCount: 256, isFeatured: true, category: "sports" },
    { name: "Yoga Mat Premium", slug: "yoga-mat-premium", description: "6mm non-slip mat with a carrying strap. Easy to wipe clean.", price: 34.99, comparePrice: 49.99, stock: 100, sku: "YMP-008", brand: "ZenFit", photos: [4325462, 4325439, 6752177, 6339731], rating: 4.5, reviewCount: 89, category: "sports" },
    { name: "Hex Dumbbell Pair", slug: "hex-dumbbell-pair", description: "Rubber-coated hex dumbbells with knurled chrome handles. Sold as a pair.", price: 54.99, stock: 38, sku: "HDP-031", brand: "IronCore", photos: [3931367, 29224210, 10448088, 7743320], rating: 4.8, reviewCount: 174, category: "sports" },
    { name: "Indoor/Outdoor Basketball", slug: "indoor-outdoor-basketball", description: "Size 7 composite leather ball with deep channels for grip.", price: 29.99, stock: 72, sku: "IOB-032", brand: "SportMax", photos: [34688570, 34688571, 6076409, 38398119], rating: 4.5, reviewCount: 83, category: "sports" },
    { name: "Graphite Tennis Racket", slug: "graphite-tennis-racket", description: "Pre-strung graphite racket, 100 sq in head, with a protective cover.", price: 89.99, comparePrice: 109.99, stock: 27, sku: "GTR-033", brand: "SportMax", photos: [32201684, 27152933, 40265875, 5739115], rating: 4.4, reviewCount: 47, category: "sports" },
    { name: "Cast Iron Kettlebell", slug: "cast-iron-kettlebell", description: "Single-piece cast iron kettlebell with a wide handle. 12kg.", price: 44.99, stock: 33, sku: "CIK-034", brand: "IronCore", photos: [13863727, 8978325, 14502821, 221247], rating: 4.7, reviewCount: 98, category: "sports" },
    { name: "Training Football", slug: "training-football", description: "Size 5 machine-stitched football for grass and turf.", price: 21.99, stock: 90, sku: "TFB-035", brand: "SportMax", photos: [21792470, 38105639, 15749092, 9519554], rating: 4.3, reviewCount: 59, category: "sports" },
    { name: "Speed Jump Rope", slug: "speed-jump-rope", description: "Adjustable steel-cable rope with ball-bearing handles.", price: 12.99, stock: 140, sku: "SJR-050", brand: "IronCore", photos: [8032916, 8032841, 6339679, 6339692], rating: 4.5, reviewCount: 88, category: "sports" },
    { name: "Cycling Helmet", slug: "cycling-helmet", description: "Lightweight vented road and commuter helmet with a dial fit.", price: 49.99, comparePrice: 64.99, stock: 34, sku: "CYH-051", brand: "SportMax", photos: [12956080, 37625583, 33181395, 15292264], rating: 4.6, reviewCount: 73, category: "sports" },
    { name: "High-Density Foam Roller", slug: "foam-roller", description: "Textured 33cm foam roller for warm-ups and recovery.", price: 19.99, stock: 75, sku: "HFR-052", brand: "ZenFit", photos: [6207519, 16513603, 6207527, 39059979], rating: 4.4, reviewCount: 69, category: "sports" },
    { name: "Boxing Gloves 12oz", slug: "boxing-gloves", description: "Synthetic leather training gloves with a hook-and-loop wrist strap.", price: 34.99, comparePrice: 44.99, stock: 40, sku: "BXG-053", brand: "IronCore", photos: [13179513, 6296114, 6296058, 18322889], rating: 4.5, reviewCount: 81, category: "sports" },
    { name: "Maple Skateboard", slug: "maple-skateboard", description: "7-ply maple deck, 52mm wheels and ABEC-7 bearings. Ready to ride.", price: 59.99, stock: 25, sku: "MSB-054", brand: "SportMax", photos: [7936369, 10118262, 10950880, 5158806], rating: 4.4, reviewCount: 37, category: "sports" },

    // Beauty & Health
    { name: "Skincare Serum Set", slug: "skincare-serum-set", description: "Vitamin C and hyaluronic acid serum duo with glass droppers.", price: 44.99, comparePrice: 59.99, stock: 55, sku: "SSS-011", brand: "GlowLab", photos: [8102129, 8101534, 8054400, 35899861], rating: 4.6, reviewCount: 178, isFeatured: true, category: "beauty" },
    { name: "Eau de Parfum 50ml", slug: "eau-de-parfum-50ml", description: "Warm woody fragrance with notes of cedar, amber and bergamot.", price: 64.99, comparePrice: 79.99, stock: 40, sku: "EDP-036", brand: "Maison Vela", photos: [15096784, 1666405, 4735929, 32645088], rating: 4.5, reviewCount: 92, category: "beauty" },
    { name: "Makeup Brush Set", slug: "makeup-brush-set", description: "Five vegan brushes with wooden handles for powder, blush and eyes.", price: 26.99, stock: 88, sku: "MBS-037", brand: "GlowLab", photos: [205923, 22481931, 7290613, 1472098], rating: 4.6, reviewCount: 131, category: "beauty" },
    { name: "Satin Lipstick Trio", slug: "satin-lipstick-trio", description: "Three long-wear satin lipsticks in everyday nude, rose and red.", price: 24.99, stock: 105, sku: "SLT-038", brand: "GlowLab", photos: [7256093, 34321279, 7256082, 7810564], rating: 4.4, reviewCount: 117, category: "beauty" },
    { name: "Daily Moisturising Cream", slug: "daily-moisturising-cream", description: "Lightweight ceramide moisturiser for all skin types. 50ml jar.", price: 19.99, stock: 120, sku: "DMC-039", brand: "GlowLab", photos: [27544670, 30345423, 36339062, 8490112], rating: 4.5, reviewCount: 205, category: "beauty" },
    { name: "Bamboo Toothbrush 4-Pack", slug: "bamboo-toothbrush-4-pack", description: "Biodegradable bamboo handles with soft charcoal bristles.", price: 9.99, stock: 250, sku: "BTB-040", brand: "Greenhouse", photos: [7055268, 6187576, 7607285], rating: 4.3, reviewCount: 78, category: "beauty" },
    { name: "Nail Polish Set", slug: "nail-polish-set", description: "Four long-wear nail colours in 10ml glass bottles.", price: 16.99, comparePrice: 21.99, stock: 95, sku: "NPS-055", brand: "GlowLab", photos: [29100941, 3631691, 20849460, 1373747], rating: 4.3, reviewCount: 64, category: "beauty" },
    { name: "Nourishing Hand Cream", slug: "nourishing-hand-cream", description: "Shea butter hand cream that absorbs quickly. 75ml tube.", price: 8.99, stock: 180, sku: "NHC-056", brand: "GlowLab", photos: [8015462, 7256065, 4938446, 11417936], rating: 4.6, reviewCount: 147, category: "beauty" },
    { name: "Beard Oil 30ml", slug: "beard-oil", description: "Argan and jojoba beard oil with a dropper. Lightly scented.", price: 13.99, stock: 90, sku: "BDO-057", brand: "Maison Vela", photos: [28005718, 17924227, 9379076, 3809173], rating: 4.5, reviewCount: 85, category: "beauty" },
    { name: "Wooden Paddle Hair Brush", slug: "wooden-hair-brush", description: "Beech wood paddle brush with cushioned bristles for detangling.", price: 14.99, stock: 85, sku: "WHB-058", brand: "Greenhouse", photos: [9096593, 30696697, 4154198], rating: 4.4, reviewCount: 58, category: "beauty" },
    { name: "Mineral Sunscreen SPF 50", slug: "mineral-sunscreen-spf50", description: "Broad-spectrum SPF 50 lotion, water resistant for 40 minutes. 100ml.", price: 15.99, comparePrice: 19.99, stock: 110, sku: "MSS-059", brand: "GlowLab", photos: [16378487, 16378490, 16378484, 16378486], rating: 4.5, reviewCount: 96, isFeatured: true, category: "beauty" },
    { name: "Jade Face Roller", slug: "jade-face-roller", description: "Double-ended jade roller for massaging in serums and creams.", price: 17.99, stock: 60, sku: "JFR-060", brand: "GlowLab", photos: [7815022, 6963134, 3737575, 6963139], rating: 4.2, reviewCount: 44, category: "beauty" },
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
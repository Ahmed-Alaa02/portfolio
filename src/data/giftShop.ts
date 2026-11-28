/**
 * Fictional catalog for the gift shop demo at /demo/gift-shop.
 * Every product, price, customer and order here is made up for demonstration.
 * Photos: Unsplash License (see public/images/gift-shop/CREDITS.md).
 */

export const DEMO_STORE = {
  name: "فرحة",
  latinName: "Farha",
  tagline: "هدايا بتوصّل إحساسك",
  basePath: "/demo/gift-shop",
  /** Flat, fictional delivery fee shown in the cart and checkout. */
  deliveryFee: 60,
} as const;

export const DEMO_NOTICE =
  "هذا نموذج تجريبي لأغراض العرض فقط. جميع المنتجات والأسعار والطلبات افتراضية وليست متجرًا حقيقيًا.";

export type CategoryId = "gift-boxes" | "flowers" | "chocolates" | "personalized";

export type Category = {
  id: CategoryId;
  name: string;
  blurb: string;
  image: string;
};

export const categories: Category[] = [
  {
    id: "gift-boxes",
    name: "بوكسات هدايا",
    blurb: "بوكسات متجهزة بكل التفاصيل",
    image: "/images/gift-shop/box-blush-2.webp",
  },
  {
    id: "flowers",
    name: "ورد",
    blurb: "بوكيهات وبوكسات ورد طبيعي",
    image: "/images/gift-shop/roses-lilac.webp",
  },
  {
    id: "chocolates",
    name: "شوكولاتة",
    blurb: "تشكيلات شوكولاتة للمناسبات",
    image: "/images/gift-shop/choc-truffles-2.webp",
  },
  {
    id: "personalized",
    name: "هدايا بالاسم",
    blurb: "هدايا بتتطبع أو تتحفر بالاسم",
    image: "/images/gift-shop/frame-quote.webp",
  },
];

export type Availability = "available" | "limited" | "out";

export const availabilityLabel: Record<Availability, string> = {
  available: "متاح",
  limited: "كمية محدودة",
  out: "غير متاح حالياً",
};

export type Product = {
  id: string;
  name: string;
  category: CategoryId;
  price: number;
  short: string;
  description: string;
  details: string[];
  images: string[];
  availability: Availability;
  stock: number;
  featured?: boolean;
};

export const seedProducts: Product[] = [
  {
    id: "mint-box",
    name: "بوكس النعناع",
    category: "gift-boxes",
    price: 950,
    short: "بوكس أخضر هادي بشريطة كتان وكارت إهداء.",
    description:
      "بوكس كرتون فاخر بلون النعناع، مربوط بشريطة كتان ومعاه كارت تكتب عليه رسالتك. مناسب لأعياد الميلاد والشكر والمناسبات البسيطة.",
    details: [
      "شمعة معطرة صغيرة",
      "علبة شوكولاتة ميني",
      "كارت إهداء برسالتك",
      "تغليف بشريطة كتان",
    ],
    images: ["/images/gift-shop/box-mint.webp"],
    availability: "available",
    stock: 14,
    featured: true,
  },
  {
    id: "blush-box",
    name: "بوكس بلَش بالورد المجفف",
    category: "gift-boxes",
    price: 1250,
    short: "بوكس أبيض بشريطة بينك وبوكيه ورد مجفف.",
    description:
      "بوكس أنيق بشريطة ستان بينك ومعاه بوكيه ورد مجفف بيعيش معاك فترة طويلة. اختيار لطيف للخطوبة وأعياد الميلاد.",
    details: [
      "بوكيه ورد مجفف",
      "بوكس كرتون مقوّى بغطا",
      "شريطة ستان بينك",
      "كارت إهداء",
    ],
    images: ["/images/gift-shop/box-blush.webp", "/images/gift-shop/box-blush-2.webp"],
    availability: "available",
    stock: 9,
    featured: true,
  },
  {
    id: "tower-box",
    name: "برج المفاجآت",
    category: "gift-boxes",
    price: 1650,
    short: "تلات بوكسات فوق بعض، كل دور فيه مفاجأة.",
    description:
      "هدية على شكل برج من تلات بوكسات، كل بوكس بيتفتح على مفاجأة مختلفة. مناسب للمناسبات الكبيرة لما تحب تعمل لحظة مميزة.",
    details: [
      "٣ بوكسات بمقاسات مختلفة",
      "اختيار المحتوى حسب المناسبة",
      "شريطة ستان بلون من اختيارك",
    ],
    images: ["/images/gift-shop/box-tower.webp"],
    availability: "limited",
    stock: 3,
  },
  {
    id: "red-roses-box",
    name: "بوكس ورد أحمر",
    category: "flowers",
    price: 1450,
    short: "ورد أحمر طبيعي مرصوص في بوكس دائري.",
    description:
      "بوكس دائري مليان ورد أحمر طبيعي متنسق بعناية. هدية كلاسيكية بتقول كل حاجة من غير كلام.",
    details: ["ورد أحمر طبيعي", "بوكس دائري فاخر", "كارت إهداء"],
    images: ["/images/gift-shop/roses-red-box.webp"],
    availability: "available",
    stock: 7,
    featured: true,
  },
  {
    id: "pink-roses",
    name: "بوكيه ورد بينك",
    category: "flowers",
    price: 780,
    short: "بوكيه ورد بينك ناعم ومنعش.",
    description:
      "بوكيه ورد بينك بألوان هادية، متغلف بورق خاص ومعاه كارت. مناسب للتهنئة والزيارات.",
    details: ["ورد بينك طبيعي", "تغليف ورق خاص", "كارت إهداء"],
    images: ["/images/gift-shop/roses-pink.webp"],
    availability: "available",
    stock: 12,
  },
  {
    id: "garden-bouquet",
    name: "بوكيه الحديقة",
    category: "flowers",
    price: 890,
    short: "تشكيلة ورد موسمي بألوان مبهجة.",
    description:
      "بوكيه كبير من ورد الموسم بألوان متنوعة، بيتنسق حسب المتاح من الورد في يومها.",
    details: ["ورد موسمي متنوع", "خضرة طبيعية", "تغليف ورق خاص"],
    images: [
      "/images/gift-shop/bouquet-garden.webp",
      "/images/gift-shop/bouquet-garden-2.webp",
    ],
    availability: "out",
    stock: 0,
  },
  {
    id: "heart-chocolates",
    name: "قلب الشوكولاتة المشكّلة",
    category: "chocolates",
    price: 690,
    short: "علبة على شكل قلب فيها شوكولاتة بنكهات مختلفة.",
    description:
      "علبة قلب فيها تشكيلة شوكولاتة ملونة بحشوات مختلفة. هدية حلوة لعيد الحب وأعياد الميلاد.",
    details: ["تشكيلة حشوات متنوعة", "علبة على شكل قلب", "شريطة ستان"],
    images: ["/images/gift-shop/choc-heart.webp"],
    availability: "available",
    stock: 18,
    featured: true,
  },
  {
    id: "dark-tray",
    name: "صينية شوكولاتة داكنة",
    category: "chocolates",
    price: 540,
    short: "قطع شوكولاتة داكنة على صينية خشب.",
    description:
      "قطع شوكولاتة داكنة متقدمة على صينية خشب ممكن تتستخدم بعد كده للتقديم.",
    details: ["شوكولاتة داكنة", "صينية خشب للتقديم", "تغليف شفاف"],
    images: ["/images/gift-shop/choc-tray.webp"],
    availability: "available",
    stock: 10,
  },
  {
    id: "truffles-tin",
    name: "علبة ترافل مشكّل",
    category: "chocolates",
    price: 620,
    short: "كرات ترافل بتغطيات مختلفة في علبة معدن.",
    description:
      "تشكيلة ترافل بتغطيات زي البندق والفستق والكاكاو، في علبة معدن ممكن تحتفظ بيها.",
    details: ["ترافل بتغطيات متنوعة", "علبة معدن دائرية", "كارت إهداء"],
    images: [
      "/images/gift-shop/choc-truffles.webp",
      "/images/gift-shop/choc-truffles-2.webp",
    ],
    availability: "limited",
    stock: 4,
    featured: true,
  },
  {
    id: "heart-mug",
    name: "مج القلب بالاسم",
    category: "personalized",
    price: 280,
    short: "مج سيراميك بتصميم قلب، والاسم بيتطبع عليه.",
    description:
      "مج سيراميك أبيض بتصميم قلب، وممكن تطبع عليه الاسم أو جملة قصيرة من اختيارك.",
    details: ["مج سيراميك", "طباعة اسم أو جملة قصيرة", "بوكس تغليف"],
    images: ["/images/gift-shop/mug-heart.webp"],
    availability: "available",
    stock: 25,
  },
  {
    id: "initials-tote",
    name: "شنطة قماش بالحروف",
    category: "personalized",
    price: 450,
    short: "شنطة قماش عملية بالحروف الأولى من الاسم.",
    description:
      "شنطة قماش كبيرة ومتينة، بتتطبع عليها الحروف الأولى من الاسم. هدية عملية بتتستخدم كل يوم.",
    details: ["قماش جوت متين", "طباعة الحروف الأولى", "يدين قماش"],
    images: ["/images/gift-shop/tote-initials.webp"],
    availability: "available",
    stock: 15,
    featured: true,
  },
  {
    id: "name-necklace",
    name: "سلسلة قلب محفورة بالاسم",
    category: "personalized",
    price: 1100,
    short: "سلسلة رقيقة بقلب بيتحفر عليه الاسم.",
    description:
      "سلسلة رقيقة بدلاية قلب، والاسم بيتحفر عليها حسب طلبك. بتيجي في علبة مجوهرات صغيرة.",
    details: ["دلاية قلب", "حفر الاسم", "علبة مجوهرات"],
    images: ["/images/gift-shop/necklace-heart.webp"],
    availability: "available",
    stock: 6,
  },
];

export const categoryName = (id: CategoryId) =>
  categories.find((c) => c.id === id)?.name ?? id;

/** Egyptian Pound formatting with Western digits, e.g. "1,250 ج.م". */
export const formatEGP = (amount: number) =>
  `${Math.round(amount).toLocaleString("en-US")} ج.م`;

export type OrderStatus = "new" | "preparing" | "shipping" | "delivered" | "cancelled";

export const orderStatusLabel: Record<OrderStatus, string> = {
  new: "جديد",
  preparing: "بيتجهز",
  shipping: "في الطريق",
  delivered: "اتسلّم",
  cancelled: "ملغي",
};

export type PaymentMethod = "cod" | "online";

export const paymentLabel: Record<PaymentMethod, string> = {
  cod: "الدفع عند الاستلام",
  online: "دفع أونلاين (محاكاة)",
};

export type OrderItem = { productId: string; name: string; price: number; qty: number };

export type DemoOrder = {
  id: string;
  customer: string;
  phone: string;
  governorate: string;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  payment: PaymentMethod;
  status: OrderStatus;
  placedAt: string;
};

const item = (id: string, qty: number): OrderItem => {
  const p = seedProducts.find((x) => x.id === id)!;
  return { productId: id, name: p.name, price: p.price, qty };
};

const order = (
  id: string,
  customer: string,
  governorate: string,
  items: OrderItem[],
  payment: PaymentMethod,
  status: OrderStatus,
  placedAt: string,
): DemoOrder => {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  return {
    id,
    customer,
    phone: "010•••••••",
    governorate,
    items,
    subtotal,
    delivery: DEMO_STORE.deliveryFee,
    total: subtotal + DEMO_STORE.deliveryFee,
    payment,
    status,
    placedAt,
  };
};

/** Fictional orders that seed the demo dashboard. */
export const seedOrders: DemoOrder[] = [
  order("D-1048", "سارة م. (افتراضي)", "القاهرة", [item("blush-box", 1)], "cod", "new", "النهارده ١١:٢٠ ص"),
  order("D-1047", "كريم ع. (افتراضي)", "الجيزة", [item("red-roses-box", 1), item("heart-chocolates", 1)], "online", "new", "النهارده ٩:٤٥ ص"),
  order("D-1046", "منى س. (افتراضي)", "الإسكندرية", [item("heart-mug", 2)], "cod", "preparing", "امبارح ٧:١٠ م"),
  order("D-1045", "يوسف ح. (افتراضي)", "القاهرة", [item("tower-box", 1)], "online", "shipping", "امبارح ٣:٣٠ م"),
  order("D-1044", "نورا ط. (افتراضي)", "القليوبية", [item("truffles-tin", 1), item("pink-roses", 1)], "cod", "delivered", "من يومين"),
  order("D-1043", "أحمد ف. (افتراضي)", "الجيزة", [item("initials-tote", 1)], "cod", "delivered", "من ٣ أيام"),
  order("D-1042", "هبة ر. (افتراضي)", "القاهرة", [item("mint-box", 1)], "online", "cancelled", "من ٤ أيام"),
];

export const governorates = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "القليوبية",
  "الدقهلية",
  "الشرقية",
  "الغربية",
  "المنوفية",
  "البحيرة",
  "دمياط",
  "بورسعيد",
  "الإسماعيلية",
  "السويس",
  "أسيوط",
  "المنيا",
  "سوهاج",
  "الأقصر",
  "أسوان",
  "محافظة أخرى",
];

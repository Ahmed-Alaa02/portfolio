/**
 * Sample content for the fictional "Sofra Kitchen" restaurant demo
 * (/demo/restaurant). Every branch, dish, price, order and reservation here
 * is made up for the portfolio.
 *
 * The brand name is a working title: change SOFRA_BRAND (and the photo
 * credits in public/images/sofra) to rename the demo everywhere.
 */

export type Lang = "ar" | "en";
/** A piece of copy in both languages. */
export type Bi = { ar: string; en: string };

export const SOFRA_BRAND = {
  name: { ar: "سُفرة", en: "Sofra Kitchen" } satisfies Bi,
  /** Shown under the wordmark. */
  descriptor: { ar: "مطبخ مصري", en: "Egyptian kitchen" } satisfies Bi,
  basePath: "/demo/restaurant",
  /** Prefixes for demo codes, e.g. SF-4821 (orders) and RS-1290 (reservations). */
  orderPrefix: "SF",
  reservationPrefix: "RS",
};

export const DEMO_NOTICE: Bi = {
  ar: "ده نموذج تجريبي لأغراض العرض فقط. المطعم والفروع والأصناف والأسعار افتراضية، والطلبات والحجوزات مش بتوصل لأي مطعم حقيقي.",
  en: "This is a demo for portfolio purposes only. The restaurant, branches, dishes and prices are fictional, and orders and reservations don't reach a real restaurant.",
};

/* ------------------------------------------------------------------ */
/* Menu                                                                */
/* ------------------------------------------------------------------ */

export type Category = {
  id: string;
  name: Bi;
  blurb: Bi;
  /** Hidden categories (and their dishes) disappear from the public menu. */
  active: boolean;
};

export const seedCategories: Category[] = [
  {
    id: "mezze",
    name: { ar: "مقبلات وشوربة", en: "Mezze & soup" },
    blurb: { ar: "تتطلب الأول، وتتقسم على الترابيزة.", en: "To start, and to share around the table." },
    active: true,
  },
  {
    id: "classics",
    name: { ar: "أطباق البيت", en: "Home classics" },
    blurb: { ar: "الطبيخ اللي اتربينا عليه، بوصفات الجدات.", en: "The cooking we grew up on, from our grandmothers' recipes." },
    active: true,
  },
  {
    id: "grills",
    name: { ar: "مشويات على الفحم", en: "Charcoal grills" },
    blurb: { ar: "متبلة من الليلة اللي قبلها ومشوية عند الطلب.", en: "Marinated overnight and grilled to order." },
    active: true,
  },
  {
    id: "bakery",
    name: { ar: "فطير ومخبوزات", en: "Feteer & bakery" },
    blurb: { ar: "طالعة سخنة من فرن الطوب.", en: "Straight out of the brick oven." },
    active: true,
  },
  {
    id: "desserts",
    name: { ar: "حلويات", en: "Desserts" },
    blurb: { ar: "عشان القعدة ما تخلصش.", en: "So the evening doesn't have to end." },
    active: true,
  },
  {
    id: "drinks",
    name: { ar: "مشروبات", en: "Drinks" },
    blurb: { ar: "ساقعة من الكركديه للقصب، وسخنة من الشاي للقهوة.", en: "Cold from hibiscus to sugarcane, hot from tea to coffee." },
    active: true,
  },
];

export type Tag = "vegan" | "vegetarian" | "spicy" | "nuts" | "dairy" | "bestseller" | "sharing" | "new";

export const TAGS: Tag[] = ["vegan", "vegetarian", "spicy", "nuts", "dairy", "bestseller", "sharing", "new"];

export const tagLabel: Record<Tag, Bi> = {
  vegan: { ar: "نباتي صرف", en: "Vegan" },
  vegetarian: { ar: "نباتي", en: "Vegetarian" },
  spicy: { ar: "حار", en: "Spicy" },
  nuts: { ar: "فيه مكسرات", en: "Contains nuts" },
  dairy: { ar: "فيه ألبان", en: "Contains dairy" },
  bestseller: { ar: "الأكثر طلبًا", en: "Bestseller" },
  sharing: { ar: "يكفي أكتر من فرد", en: "For sharing" },
  new: { ar: "جديد", en: "New" },
};

/** Tags offered as filters on the menu. */
export const FILTER_TAGS: Tag[] = ["vegetarian", "vegan", "spicy", "bestseller", "sharing"];

export type Choice = { id: string; label: Bi; price: number };

export type Dish = {
  id: string;
  category: string;
  name: Bi;
  description: Bi;
  /** Price of the default (first) size, or the only price. EGP. */
  price: number;
  /** Optional size/portion choices; `price` is the full price of each. */
  sizes?: Choice[];
  /** What the size choice is called ("الحجم", "الكمية", "السكر"…). */
  sizeLabel?: Bi;
  /** Optional add-ons; `price` is added per unit. */
  extras?: Choice[];
  tags: Tag[];
  image?: string;
  /** Shown in the "signature dishes" section. */
  signature?: boolean;
  /** False = sold out today (still listed, can't be ordered). */
  available: boolean;
};

const img = (name: string) => `/images/sofra/${name}.webp`;
const SIZE: Bi = { ar: "الحجم", en: "Size" };
const PORTION: Bi = { ar: "الكمية", en: "Portion" };

export const seedDishes: Dish[] = [
  /* mezze */
  {
    id: "taameya",
    category: "mezze",
    name: { ar: "طعمية بالسمسم", en: "Sesame ta'ameya" },
    description: {
      ar: "طعمية فول خضرا ومقرمشة، بتتقلي عند الطلب وتتقدم مع طرشي وطحينة.",
      en: "Crisp, green fava-bean falafel fried to order, with pickles and tahini.",
    },
    price: 65,
    sizes: [
      { id: "6", label: { ar: "6 قطع", en: "6 pieces" }, price: 65 },
      { id: "10", label: { ar: "10 قطع", en: "10 pieces" }, price: 95 },
    ],
    sizeLabel: PORTION,
    extras: [
      { id: "tahini", label: { ar: "طحينة زيادة", en: "Extra tahini" }, price: 20 },
      { id: "bread", label: { ar: "عيش بلدي", en: "Baladi bread" }, price: 10 },
    ],
    tags: ["vegan", "bestseller"],
    image: img("taameya"),
    signature: true,
    available: true,
  },
  {
    id: "baba-ghanoug",
    category: "mezze",
    name: { ar: "بابا غنوج", en: "Baba ghanoush" },
    description: {
      ar: "باذنجان مشوي على الفحم مع طحينة وتومية وليمون وزيت زيتون.",
      en: "Charcoal-roasted aubergine with tahini, garlic, lemon and olive oil.",
    },
    price: 75,
    tags: ["vegan"],
    image: img("baba-ghanoug"),
    available: true,
  },
  {
    id: "warak-enab",
    category: "mezze",
    name: { ar: "ورق عنب بالليمون", en: "Lemon vine leaves" },
    description: {
      ar: "ملفوف بإيدينا ومطبوخ في مرقة ليمون ونعناع.",
      en: "Hand-rolled vine leaves cooked in a lemon and mint broth.",
    },
    price: 110,
    sizes: [
      { id: "12", label: { ar: "12 صباع", en: "12 rolls" }, price: 110 },
      { id: "20", label: { ar: "20 صباع", en: "20 rolls" }, price: 175 },
    ],
    sizeLabel: PORTION,
    tags: ["vegan"],
    image: img("warak-enab"),
    available: true,
  },
  {
    id: "salata-baladi",
    category: "mezze",
    name: { ar: "سلطة بلدي", en: "Baladi salad" },
    description: {
      ar: "طماطم وخيار وبصل وفلفل ألوان، بالكمون والليمون.",
      en: "Tomato, cucumber, onion and peppers with cumin and lemon.",
    },
    price: 55,
    tags: ["vegan"],
    image: img("salata-baladi"),
    available: true,
  },
  {
    id: "shorbet-ads",
    category: "mezze",
    name: { ar: "شوربة عدس", en: "Lentil soup" },
    description: {
      ar: "عدس أصفر بالكمون، بيتقدم مع عيش محمص وليمون وبصل أخضر.",
      en: "Yellow lentils with cumin, served with toasted bread, lemon and spring onion.",
    },
    price: 70,
    extras: [{ id: "croutons", label: { ar: "عيش محمص زيادة", en: "Extra toasted bread" }, price: 15 }],
    tags: ["vegan"],
    image: img("shorbet-ads"),
    available: true,
  },

  /* home classics */
  {
    id: "koshari",
    category: "classics",
    name: { ar: "كشري سُفرة", en: "Sofra koshari" },
    description: {
      ar: "رز وعدس ومكرونة وحمص، مع صلصة الطماطم والدقة والبصل المحمّر.",
      en: "Rice, lentils, pasta and chickpeas with tomato sauce, garlic-vinegar dakka and crispy onions.",
    },
    price: 85,
    sizes: [
      { id: "s", label: { ar: "صغير", en: "Small" }, price: 85 },
      { id: "m", label: { ar: "وسط", en: "Medium" }, price: 110 },
      { id: "l", label: { ar: "كبير", en: "Large" }, price: 140 },
    ],
    sizeLabel: SIZE,
    extras: [
      { id: "onions", label: { ar: "بصل محمّر زيادة", en: "Extra crispy onions" }, price: 15 },
      { id: "sauce", label: { ar: "صلصة زيادة", en: "Extra sauce" }, price: 10 },
      { id: "chili", label: { ar: "شطة", en: "Chilli sauce" }, price: 10 },
    ],
    tags: ["vegan", "bestseller"],
    image: img("koshari"),
    signature: true,
    available: true,
  },
  {
    id: "molokhia",
    category: "classics",
    name: { ar: "ملوخية بالفراخ", en: "Molokhia with chicken" },
    description: {
      ar: "ملوخية خضرا بالتقلية، مع فراخ محمّرة ورز أبيض.",
      en: "Jute-leaf stew finished with garlic and coriander, with roast chicken and white rice.",
    },
    price: 260,
    sizes: [
      { id: "quarter", label: { ar: "ربع فرخة", en: "Quarter chicken" }, price: 260 },
      { id: "half", label: { ar: "نص فرخة", en: "Half chicken" }, price: 390 },
    ],
    sizeLabel: PORTION,
    tags: ["bestseller"],
    image: img("molokhia"),
    available: true,
  },
  {
    id: "mahshi",
    category: "classics",
    name: { ar: "محشي مشكل", en: "Mixed mahshi" },
    description: {
      ar: "كوسة وفلفل وباذنجان محشيين رز بالخلطة الخضرا والطماطم.",
      en: "Courgettes, peppers and aubergines stuffed with herbed tomato rice.",
    },
    price: 220,
    sizes: [
      { id: "12", label: { ar: "12 قطعة", en: "12 pieces" }, price: 220 },
      { id: "20", label: { ar: "20 قطعة", en: "20 pieces" }, price: 340 },
    ],
    sizeLabel: PORTION,
    tags: ["vegetarian"],
    image: img("mahshi"),
    available: true,
  },
  {
    id: "fattah",
    category: "classics",
    name: { ar: "فتة باللحمة", en: "Beef fattah" },
    description: {
      ar: "عيش محمص ورز بالخل والتوم، وفوقهم قطع لحمة بتلو.",
      en: "Toasted bread and rice with garlic-vinegar sauce, topped with tender veal.",
    },
    price: 340,
    extras: [{ id: "meat", label: { ar: "لحمة زيادة", en: "Extra meat" }, price: 120 }],
    tags: ["sharing"],
    image: img("fattah"),
    available: true,
  },
  {
    id: "mesaqaa",
    category: "classics",
    name: { ar: "مسقعة", en: "Egyptian moussaka" },
    description: {
      ar: "باذنجان مقلي في صلصة طماطم وفلفل، مطبوخ في الفرن.",
      en: "Fried aubergine baked in a tomato and pepper sauce.",
    },
    price: 165,
    tags: ["vegan", "new"],
    image: img("mesaqaa"),
    available: true,
  },

  /* grills */
  {
    id: "kofta",
    category: "grills",
    name: { ar: "كفتة على الفحم", en: "Charcoal kofta" },
    description: {
      ar: "لحمة بلدي مفرومة بالبقدونس والبصل، مع رز وسلطة وطحينة.",
      en: "Minced beef with parsley and onion, served with rice, salad and tahini.",
    },
    price: 290,
    sizes: [
      { id: "quarter", label: { ar: "ربع كيلو", en: "250 g" }, price: 290 },
      { id: "half", label: { ar: "نص كيلو", en: "500 g" }, price: 540 },
    ],
    sizeLabel: PORTION,
    extras: [
      { id: "rice", label: { ar: "رز زيادة", en: "Extra rice" }, price: 35 },
      { id: "tahini", label: { ar: "طحينة زيادة", en: "Extra tahini" }, price: 20 },
    ],
    tags: ["bestseller"],
    image: img("kofta"),
    signature: true,
    available: true,
  },
  {
    id: "lamb-chops",
    category: "grills",
    name: { ar: "ريش ضاني", en: "Lamb chops" },
    description: {
      ar: "ريش ضاني متبلة بالروزماري والتوم، مع بطاطس مشوية.",
      en: "Lamb chops marinated in rosemary and garlic, with roast potatoes.",
    },
    price: 520,
    sizes: [
      { id: "4", label: { ar: "4 ريشات", en: "4 chops" }, price: 520 },
      { id: "6", label: { ar: "6 ريشات", en: "6 chops" }, price: 760 },
    ],
    sizeLabel: PORTION,
    tags: [],
    image: img("lamb-chops"),
    available: true,
  },
  {
    id: "shish-tawook",
    category: "grills",
    name: { ar: "شيش طاووق", en: "Shish tawook" },
    description: {
      ar: "صدور فراخ متبلة بالزبادي والليمون، مع رز وتومية.",
      en: "Chicken breast marinated in yoghurt and lemon, with rice and garlic sauce.",
    },
    price: 260,
    extras: [{ id: "toum", label: { ar: "تومية زيادة", en: "Extra garlic sauce" }, price: 15 }],
    tags: ["dairy"],
    image: img("shish-tawook"),
    available: true,
  },
  {
    id: "half-chicken",
    category: "grills",
    name: { ar: "فرخة مشوية بالتتبيلة الحارة", en: "Spicy grilled chicken" },
    description: {
      ar: "فرخة متبلة بالفلفل والبابريكا، مشوية على الفحم.",
      en: "Chicken marinated in chilli and paprika, grilled over charcoal.",
    },
    price: 245,
    sizes: [
      { id: "half", label: { ar: "نص فرخة", en: "Half chicken" }, price: 245 },
      { id: "whole", label: { ar: "فرخة كاملة", en: "Whole chicken" }, price: 450 },
    ],
    sizeLabel: PORTION,
    tags: ["spicy"],
    image: img("half-chicken"),
    available: true,
  },
  {
    id: "mixed-grill",
    category: "grills",
    name: { ar: "مشكل مشويات سُفرة", en: "Sofra mixed grill" },
    description: {
      ar: "كفتة وطرب وشيش طاووق وريش، كيلو كامل مع الرز والسلطات.",
      en: "Kofta, tarb, shish tawook and lamb chops, a full kilo with rice and salads.",
    },
    price: 980,
    tags: ["sharing", "bestseller"],
    image: img("mixed-grill"),
    signature: true,
    available: true,
  },

  /* bakery */
  {
    id: "hawawshi",
    category: "bakery",
    name: { ar: "حواوشي إسكندراني", en: "Alexandrian hawawshi" },
    description: {
      ar: "عيش بلدي محشي لحمة متبلة بالفلفل الحار، مخبوز في فرن الطوب.",
      en: "Baladi bread stuffed with chilli-spiced minced meat, baked in the brick oven.",
    },
    price: 145,
    extras: [{ id: "cheese", label: { ar: "موتزاريلا", en: "Mozzarella" }, price: 35 }],
    tags: ["spicy"],
    image: img("hawawshi"),
    available: true,
  },
  {
    id: "feteer-meshaltet",
    category: "bakery",
    name: { ar: "فطير مشلتت", en: "Feteer meshaltet" },
    description: {
      ar: "فطير بالسمنة البلدي طبقات، بيتقدم مع عسل أسود وقشطة وجبنة قديمة.",
      en: "Flaky layered pastry made with ghee, served with molasses, clotted cream and aged cheese.",
    },
    price: 180,
    tags: ["vegetarian", "dairy", "sharing"],
    image: img("feteer"),
    available: true,
  },
  {
    id: "feteer-lahma",
    category: "bakery",
    name: { ar: "فطير باللحمة المفرومة", en: "Minced meat feteer" },
    description: {
      ar: "فطير محشي لحمة مفرومة وفلفل وزيتون.",
      en: "Feteer filled with minced meat, peppers and olives.",
    },
    price: 210,
    tags: [],
    image: img("feteer-lahma"),
    available: true,
  },
  {
    id: "sambousek",
    category: "bakery",
    name: { ar: "سمبوسك لحمة", en: "Meat sambousek" },
    description: {
      ar: "عجينة مقرمشة محشية لحمة مفرومة وبطاطس وبهارات، 4 قطع.",
      en: "Crisp pastries filled with spiced minced meat and potato, 4 pieces.",
    },
    price: 115,
    tags: [],
    image: img("sambousek"),
    available: true,
  },
  {
    id: "aish-baladi",
    category: "bakery",
    name: { ar: "سبت عيش بلدي سخن", en: "Warm baladi bread basket" },
    description: { ar: "4 أرغفة طالعة من الفرن.", en: "Four loaves straight from the oven." },
    price: 25,
    tags: ["vegan"],
    image: img("aish-baladi"),
    available: true,
  },

  /* desserts */
  {
    id: "om-ali",
    category: "desserts",
    name: { ar: "أم علي بالمكسرات", en: "Om Ali" },
    description: {
      ar: "رقائق مخبوزة باللبن والقشطة، وعليها مكسرات وجوز هند.",
      en: "Baked pastry pudding with milk and cream, topped with nuts and coconut.",
    },
    price: 120,
    tags: ["vegetarian", "nuts", "dairy", "bestseller"],
    image: img("om-ali"),
    signature: true,
    available: true,
  },
  {
    id: "basbousa",
    category: "desserts",
    name: { ar: "بسبوسة بالقشطة", en: "Basbousa with cream" },
    description: { ar: "سميد بالشربات وقلبها قشطة.", en: "Syrup-soaked semolina cake with a cream centre." },
    price: 90,
    tags: ["vegetarian", "dairy"],
    image: img("basbousa"),
    available: true,
  },
  {
    id: "konafa",
    category: "desserts",
    name: { ar: "كنافة بالقشطة والفستق", en: "Konafa with cream & pistachio" },
    description: { ar: "كنافة مقرمشة، محشية قشطة وعليها فستق.", en: "Crisp konafa filled with cream and topped with pistachio." },
    price: 140,
    tags: ["vegetarian", "nuts", "dairy"],
    image: img("konafa"),
    available: true,
  },
  {
    id: "roz-bel-laban",
    category: "desserts",
    name: { ar: "رز بلبن بالفرن", en: "Baked rice pudding" },
    description: { ar: "رز بلبن بوش محمّر، بالقرفة أو المكسرات.", en: "Rice pudding with a caramelised top, with cinnamon or nuts." },
    price: 75,
    extras: [{ id: "nuts", label: { ar: "مكسرات", en: "Mixed nuts" }, price: 20 }],
    tags: ["vegetarian", "dairy"],
    image: img("roz-bel-laban"),
    available: true,
  },

  /* drinks */
  {
    id: "karkade",
    category: "drinks",
    name: { ar: "كركديه ساقع", en: "Iced hibiscus" },
    description: { ar: "كركديه أسواني منقوع على البارد.", en: "Cold-steeped hibiscus from Aswan." },
    price: 55,
    sizes: [
      { id: "regular", label: { ar: "عادي", en: "Regular" }, price: 55 },
      { id: "large", label: { ar: "كبير", en: "Large" }, price: 75 },
    ],
    sizeLabel: SIZE,
    tags: ["vegan"],
    image: img("karkade"),
    available: true,
  },
  {
    id: "lemon-mint",
    category: "drinks",
    name: { ar: "ليمون بالنعناع", en: "Lemon & mint" },
    description: { ar: "ليمون فريش ونعناع، مضروبين بالتلج.", en: "Fresh lemon and mint blended with ice." },
    price: 65,
    tags: ["vegan"],
    image: img("lemon-mint"),
    available: true,
  },
  {
    id: "mint-tea",
    category: "drinks",
    name: { ar: "شاي بالنعناع", en: "Mint tea" },
    description: { ar: "شاي في كوباية، بالنعناع الفريش.", en: "Glass-poured tea with fresh mint." },
    price: 40,
    tags: ["vegan"],
    image: img("mint-tea"),
    available: true,
  },
  {
    id: "turkish-coffee",
    category: "drinks",
    name: { ar: "قهوة تركي", en: "Turkish coffee" },
    description: { ar: "على الفحم، بالوش.", en: "Brewed over charcoal, with a proper foam." },
    price: 50,
    sizes: [
      { id: "sada", label: { ar: "سادة", en: "No sugar" }, price: 50 },
      { id: "mazboot", label: { ar: "مظبوط", en: "Medium sweet" }, price: 50 },
      { id: "ziyada", label: { ar: "زيادة", en: "Sweet" }, price: 50 },
    ],
    sizeLabel: { ar: "السكر", en: "Sugar" },
    extras: [{ id: "double", label: { ar: "دوبل", en: "Double" }, price: 25 }],
    tags: ["vegan"],
    image: img("turkish-coffee"),
    available: true,
  },
  {
    id: "sobia",
    category: "drinks",
    name: { ar: "سوبيا", en: "Sobia" },
    description: { ar: "مشروب رز وجوز هند ولبن، ساقع.", en: "A chilled drink of rice, coconut and milk." },
    price: 60,
    tags: ["vegetarian", "dairy", "new"],
    image: img("sobia"),
    available: true,
  },
  {
    id: "qasab",
    category: "drinks",
    name: { ar: "عصير قصب", en: "Sugarcane juice" },
    description: { ar: "معصور طازة.", en: "Freshly pressed." },
    price: 45,
    tags: ["vegan"],
    image: img("qasab"),
    available: true,
  },
];

/* ------------------------------------------------------------------ */
/* Branches                                                            */
/* ------------------------------------------------------------------ */

/** Opening hours for one weekday; `close` earlier than `open` means after midnight. */
export type DayHours = { open: string; close: string } | null;

export type DeliveryZone = { id: string; name: Bi; fee: number };

export type Branch = {
  id: string;
  name: Bi;
  area: Bi;
  image: string;
  /** Index = JS getDay() (0 = Sunday … 6 = Saturday). null = closed. */
  week: DayHours[];
  features: Bi[];
  /** Online orders can be switched off from the admin (e.g. a busy night). */
  acceptingOrders: boolean;
  delivery: boolean;
  zones: DeliveryZone[];
  /** Tables per 30-minute reservation slot. */
  tablesPerSlot: number;
};

const everyDay = (open: string, close: string, friday?: { open: string; close: string }): DayHours[] =>
  Array.from({ length: 7 }, (_, d) => (d === 5 && friday ? friday : { open, close }));

export const seedBranches: Branch[] = [
  {
    id: "zamalek",
    name: { ar: "سُفرة الزمالك", en: "Sofra Zamalek" },
    area: { ar: "الزمالك، القاهرة", en: "Zamalek, Cairo" },
    image: img("branch-zamalek"),
    week: everyDay("12:00", "00:00"),
    features: [
      { ar: "جلسة خارجية", en: "Outdoor seating" },
      { ar: "مناسب للعائلات", en: "Family friendly" },
    ],
    acceptingOrders: true,
    delivery: true,
    zones: [
      { id: "zamalek", name: { ar: "الزمالك", en: "Zamalek" }, fee: 30 },
      { id: "mohandessin", name: { ar: "المهندسين", en: "Mohandessin" }, fee: 45 },
      { id: "dokki", name: { ar: "الدقي", en: "Dokki" }, fee: 45 },
      { id: "garden-city", name: { ar: "جاردن سيتي", en: "Garden City" }, fee: 50 },
    ],
    tablesPerSlot: 3,
  },
  {
    id: "heliopolis",
    name: { ar: "سُفرة مصر الجديدة", en: "Sofra Heliopolis" },
    area: { ar: "مصر الجديدة، القاهرة", en: "Heliopolis, Cairo" },
    image: img("branch-heliopolis"),
    week: everyDay("12:00", "01:00", { open: "13:00", close: "01:00" }),
    features: [
      { ar: "قاعة للمناسبات", en: "Private dining room" },
      { ar: "جراج قريب", en: "Parking nearby" },
    ],
    acceptingOrders: true,
    delivery: true,
    zones: [
      { id: "heliopolis", name: { ar: "مصر الجديدة", en: "Heliopolis" }, fee: 30 },
      { id: "nasr-city", name: { ar: "مدينة نصر", en: "Nasr City" }, fee: 45 },
      { id: "nozha", name: { ar: "النزهة", en: "El Nozha" }, fee: 45 },
    ],
    tablesPerSlot: 4,
  },
  {
    id: "zayed",
    name: { ar: "سُفرة الشيخ زايد", en: "Sofra Sheikh Zayed" },
    area: { ar: "الشيخ زايد، الجيزة", en: "Sheikh Zayed, Giza" },
    image: img("branch-zayed"),
    week: everyDay("13:00", "00:30", { open: "14:00", close: "00:30" }),
    features: [
      { ar: "جنينة", en: "Garden seating" },
      { ar: "ركن ألعاب للأطفال", en: "Kids' corner" },
    ],
    acceptingOrders: true,
    delivery: true,
    zones: [
      { id: "zayed", name: { ar: "الشيخ زايد", en: "Sheikh Zayed" }, fee: 30 },
      { id: "october", name: { ar: "6 أكتوبر", en: "6th of October" }, fee: 55 },
    ],
    tablesPerSlot: 3,
  },
];

/* ------------------------------------------------------------------ */
/* Orders and reservations                                             */
/* ------------------------------------------------------------------ */

export type OrderType = "pickup" | "delivery" | "dine-in";
export type OrderStatus = "new" | "preparing" | "ready" | "out" | "completed" | "cancelled";
export const ORDER_STATUSES: OrderStatus[] = ["new", "preparing", "ready", "out", "completed", "cancelled"];

export const orderStatusLabel: Record<OrderStatus, Bi> = {
  new: { ar: "جديد", en: "New" },
  preparing: { ar: "بيتحضر", en: "Preparing" },
  ready: { ar: "جاهز", en: "Ready" },
  out: { ar: "في الطريق", en: "Out for delivery" },
  completed: { ar: "اتسلم", en: "Completed" },
  cancelled: { ar: "ملغي", en: "Cancelled" },
};

/** The statuses an order of each type moves through, in order. */
export const orderFlow: Record<OrderType, OrderStatus[]> = {
  pickup: ["new", "preparing", "ready", "completed"],
  delivery: ["new", "preparing", "out", "completed"],
  "dine-in": ["new", "preparing", "ready", "completed"],
};

export const orderTypeLabel: Record<OrderType, Bi> = {
  pickup: { ar: "استلام من الفرع", en: "Pickup" },
  delivery: { ar: "توصيل", en: "Delivery" },
  "dine-in": { ar: "على الترابيزة", en: "Dine-in" },
};

export type PaymentMethod = "cash" | "card-on-delivery" | "pay-at-table";

export const paymentLabel: Record<PaymentMethod, Bi> = {
  cash: { ar: "كاش عند الاستلام", en: "Cash on collection" },
  "card-on-delivery": { ar: "كارت عند الاستلام", en: "Card on collection" },
  "pay-at-table": { ar: "الدفع على الترابيزة", en: "Pay at the table" },
};

export type OrderLine = {
  dishId: string;
  /** Name snapshot, so old orders still read correctly after menu edits. */
  name: Bi;
  sizeId?: string;
  sizeLabel?: Bi;
  extras: { id: string; label: Bi; price: number }[];
  qty: number;
  unitPrice: number;
};

export type Order = {
  id: string;
  code: string;
  type: OrderType;
  branchId: string;
  zoneId?: string;
  table?: number;
  lines: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  payment: PaymentMethod;
  status: OrderStatus;
  /** Local "YYYY-MM-DDTHH:MM". */
  placedAt: string;
  /** A closed branch prepares the order when it opens (local "HH:MM"). */
  readyFrom?: string;
  source: "sample" | "visitor";
  /** Fictional label for sample orders only; visitor orders store no name. */
  customer?: Bi;
};

export type ReservationStatus = "confirmed" | "seated" | "completed" | "no-show" | "cancelled";
export const RESERVATION_STATUSES: ReservationStatus[] = ["confirmed", "seated", "completed", "no-show", "cancelled"];

export const reservationStatusLabel: Record<ReservationStatus, Bi> = {
  confirmed: { ar: "مؤكد", en: "Confirmed" },
  seated: { ar: "وصلوا", en: "Seated" },
  completed: { ar: "خلص", en: "Completed" },
  "no-show": { ar: "محضروش", en: "No-show" },
  cancelled: { ar: "ملغي", en: "Cancelled" },
};

export type Seating = "indoor" | "outdoor" | "any";
export const seatingLabel: Record<Seating, Bi> = {
  any: { ar: "أي مكان", en: "No preference" },
  indoor: { ar: "جوه", en: "Indoors" },
  outdoor: { ar: "برّه", en: "Outdoors" },
};

export type Occasion = "none" | "birthday" | "family" | "business";
export const occasionLabel: Record<Occasion, Bi> = {
  none: { ar: "مفيش", en: "None" },
  birthday: { ar: "عيد ميلاد", en: "Birthday" },
  family: { ar: "تجمع عيلة", en: "Family gathering" },
  business: { ar: "عشاء عمل", en: "Business dinner" },
};

export type Reservation = {
  id: string;
  code: string;
  branchId: string;
  date: string;
  time: string;
  guests: number;
  seating: Seating;
  occasion: Occasion;
  status: ReservationStatus;
  source: "sample" | "visitor";
  /** Fictional label for sample reservations only. */
  guest?: Bi;
};

export const MAX_GUESTS = 12;
export const RESERVATION_DAYS = 14;

/** Fictional first names + initials for sample orders and reservations. */
export const sampleNames: Bi[] = [
  { ar: "منى س.", en: "Mona S." },
  { ar: "كريم ع.", en: "Karim A." },
  { ar: "نادين ف.", en: "Nadine F." },
  { ar: "شريف م.", en: "Sherif M." },
  { ar: "ياسمين ح.", en: "Yasmine H." },
  { ar: "عمرو ط.", en: "Amr T." },
  { ar: "هبة ر.", en: "Heba R." },
  { ar: "مصطفى ك.", en: "Mostafa K." },
  { ar: "سلمى ج.", en: "Salma G." },
  { ar: "أدهم ن.", en: "Adham N." },
  { ar: "ريم ب.", en: "Reem B." },
  { ar: "زياد و.", en: "Ziad W." },
];

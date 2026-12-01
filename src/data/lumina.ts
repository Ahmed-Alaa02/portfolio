/**
 * Sample content for the fictional "Lumina Dental" clinic demo
 * (/demo/dental-clinic). Every clinic, doctor, price and appointment here is
 * made up for the portfolio.
 *
 * The brand name is a working title: change LUMINA_BRAND (and the photo
 * credits in public/images/lumina) to rename the demo everywhere.
 */

export type Lang = "ar" | "en";
/** A piece of copy in both languages. */
export type Bi = { ar: string; en: string };

export const LUMINA_BRAND = {
  name: { ar: "عيادات لومينا", en: "Lumina Dental" } satisfies Bi,
  short: { ar: "لومينا", en: "Lumina" } satisfies Bi,
  /** Latin initial used in the logo mark (both languages). */
  mark: "L",
  basePath: "/demo/dental-clinic",
  /** Prefix for demo booking codes, e.g. LM-4821. */
  codePrefix: "LM",
};

export const DEMO_NOTICE: Bi = {
  ar: "ده نموذج تجريبي لأغراض العرض فقط. العيادة والأطباء والأسعار والمواعيد افتراضية، والحجز مش بيوصل لأي عيادة حقيقية.",
  en: "This is a demo for portfolio purposes only. The clinic, doctors, prices and appointments are fictional, and bookings don't reach a real clinic.",
};

/* ------------------------------------------------------------------ */
/* Specialties and services                                            */
/* ------------------------------------------------------------------ */

export type SpecialtyId =
  | "general"
  | "cosmetic"
  | "orthodontics"
  | "pediatric"
  | "implants"
  | "endodontics";

export type Specialty = { id: SpecialtyId; name: Bi };

export const specialties: Specialty[] = [
  { id: "general", name: { ar: "طب الأسنان العام", en: "General dentistry" } },
  { id: "cosmetic", name: { ar: "تجميل الأسنان", en: "Cosmetic dentistry" } },
  { id: "orthodontics", name: { ar: "التقويم", en: "Orthodontics" } },
  { id: "pediatric", name: { ar: "أسنان الأطفال", en: "Pediatric dentistry" } },
  { id: "implants", name: { ar: "زراعة الأسنان", en: "Dental implants" } },
  { id: "endodontics", name: { ar: "علاج الجذور والعصب", en: "Root canal treatment" } },
];

export type ServiceIcon = "check" | "sparkle" | "fill" | "root" | "smile" | "braces" | "implant" | "kids";

export type Service = {
  /** URL slug, stable across edits. */
  id: string;
  specialty: SpecialtyId;
  icon: ServiceIcon;
  name: Bi;
  summary: Bi;
  description: Bi;
  includes: { ar: string[]; en: string[] };
  /** Appointment length in minutes (a multiple of the 30-minute slot). */
  duration: number;
  /** Starting price of the first visit, in EGP. */
  priceFrom: number;
  /** Inactive services are hidden from the site and can't be booked. */
  active: boolean;
  image?: string;
};

export const SLOT_MINUTES = 30;
export const DURATION_OPTIONS = [30, 60, 90];

export const seedServices: Service[] = [
  {
    id: "checkup",
    specialty: "general",
    icon: "check",
    name: { ar: "كشف وفحص شامل", en: "Check-up & exam" },
    summary: {
      ar: "فحص كامل للأسنان واللثة وخطة علاج واضحة بالتكلفة قبل ما تبدأ.",
      en: "A full exam of your teeth and gums, with a clear, costed treatment plan before anything starts.",
    },
    description: {
      ar: "أول زيارة في العيادة: الطبيب بيفحص الأسنان واللثة، ولو محتاج بيطلب أشعة، وبعدها بيشرح لك الحالة وخطة العلاج والتكلفة المتوقعة لكل خطوة.",
      en: "Your first visit: the dentist examines your teeth and gums, asks for an X-ray if needed, then walks you through the findings, the treatment plan and the expected cost of each step.",
    },
    includes: {
      ar: ["فحص الأسنان واللثة", "أشعة صغيرة عند الحاجة", "خطة علاج مكتوبة بالتكلفة"],
      en: ["Teeth and gum exam", "Small X-ray when needed", "Written, costed treatment plan"],
    },
    duration: 30,
    priceFrom: 400,
    active: true,
    image: "/images/lumina/treatment-room.webp",
  },
  {
    id: "cleaning",
    specialty: "general",
    icon: "sparkle",
    name: { ar: "تنظيف وتلميع الأسنان", en: "Scaling & polishing" },
    summary: {
      ar: "إزالة الجير والتصبغات وتلميع الأسنان، مع نصايح للعناية اليومية.",
      en: "Removes tartar and stains and polishes your teeth, with tips for daily care.",
    },
    description: {
      ar: "جلسة تنظيف بالموجات فوق الصوتية لإزالة الجير والتصبغات من فوق وتحت خط اللثة، وبعدها تلميع يخلي سطح الأسنان ناعم ويقلل تراكم الجير.",
      en: "An ultrasonic cleaning that removes tartar and stains above and below the gum line, followed by polishing that leaves the surface smooth and slows new build-up.",
    },
    includes: {
      ar: ["إزالة الجير بالموجات فوق الصوتية", "تلميع الأسنان", "نصايح للعناية في البيت"],
      en: ["Ultrasonic scaling", "Polishing", "Home-care advice"],
    },
    duration: 30,
    priceFrom: 600,
    active: true,
    image: "/images/lumina/instruments.webp",
  },
  {
    id: "fillings",
    specialty: "general",
    icon: "fill",
    name: { ar: "حشو تجميلي", en: "Tooth-coloured fillings" },
    summary: {
      ar: "علاج التسوس بحشو بلون السن الطبيعي.",
      en: "Treats decay with fillings that match your natural tooth colour.",
    },
    description: {
      ar: "بعد إزالة التسوس، السن بيتملي بحشو كومبوزيت بنفس درجة لونه، فمحدش يلاحظ الفرق. السعر بيختلف حسب حجم الحشو ومكانه.",
      en: "After the decay is removed, the tooth is restored with composite matched to its shade, so the filling blends in. The price depends on the size and position of the filling.",
    },
    includes: {
      ar: ["تخدير موضعي", "إزالة التسوس", "حشو كومبوزيت بلون السن"],
      en: ["Local anaesthetic", "Decay removal", "Shade-matched composite"],
    },
    duration: 30,
    priceFrom: 700,
    active: true,
  },
  {
    id: "root-canal",
    specialty: "endodontics",
    icon: "root",
    name: { ar: "علاج العصب", en: "Root canal treatment" },
    summary: {
      ar: "علاج ألم العصب والحفاظ على السن الطبيعي بدل خلعه.",
      en: "Relieves nerve pain and saves your natural tooth instead of extracting it.",
    },
    description: {
      ar: "تنظيف قنوات الجذور وحشوها بأجهزة دوارة، وغالبًا بيخلص في جلسة أو اتنين. السعر بيعتمد على عدد القنوات ونوع السن.",
      en: "The root canals are cleaned and sealed using rotary instruments, usually in one or two visits. The price depends on the tooth and its number of canals.",
    },
    includes: {
      ar: ["أشعة قبل وبعد العلاج", "تنظيف القنوات بأجهزة دوارة", "حشو مؤقت لحد التركيبة"],
      en: ["X-rays before and after", "Rotary canal cleaning", "Temporary filling until the crown"],
    },
    duration: 60,
    priceFrom: 1800,
    active: true,
  },
  {
    id: "whitening",
    specialty: "cosmetic",
    icon: "smile",
    name: { ar: "تبييض الأسنان", en: "Teeth whitening" },
    summary: {
      ar: "تبييض في العيادة لابتسامة أفتح بدرجات في جلسة واحدة.",
      en: "In-clinic whitening for a noticeably brighter smile in one visit.",
    },
    description: {
      ar: "جلسة تبييض في العيادة تحت إشراف الطبيب، مع حماية للثة. بنبدأ بكشف سريع نتأكد فيه إن التبييض مناسب لأسنانك.",
      en: "A supervised in-clinic whitening session with gum protection. We start with a quick check that whitening is right for your teeth.",
    },
    includes: {
      ar: ["كشف قبل الجلسة", "حماية للثة", "جلسة تبييض في العيادة"],
      en: ["Pre-treatment check", "Gum protection", "In-clinic whitening session"],
    },
    duration: 60,
    priceFrom: 3500,
    active: true,
    image: "/images/lumina/waiting-room.webp",
  },
  {
    id: "orthodontics",
    specialty: "orthodontics",
    icon: "braces",
    name: { ar: "استشارة تقويم", en: "Orthodontic consultation" },
    summary: {
      ar: "تقييم وضع الأسنان والفك ومقارنة بين التقويم الثابت والشفاف.",
      en: "An assessment of your bite with a comparison of fixed and clear aligners.",
    },
    description: {
      ar: "أخصائي التقويم بيقيم وضع الأسنان والفك، ويشرح لك الاختيارات المناسبة (تقويم ثابت أو شفاف) والمدة المتوقعة وطرق الدفع.",
      en: "The orthodontist assesses your teeth and bite, then explains the options that suit you (fixed braces or clear aligners), the expected duration and payment options.",
    },
    includes: {
      ar: ["تقييم الأسنان والفك", "مقارنة بين أنواع التقويم", "مدة وتكلفة تقديرية"],
      en: ["Teeth and bite assessment", "Comparison of brace types", "Estimated time and cost"],
    },
    duration: 30,
    priceFrom: 500,
    active: true,
    image: "/images/lumina/orthodontics.webp",
  },
  {
    id: "implants",
    specialty: "implants",
    icon: "implant",
    name: { ar: "تقييم زراعة الأسنان", en: "Implant assessment" },
    summary: {
      ar: "تقييم العظم واللثة لتعويض الأسنان المفقودة بزراعة ثابتة.",
      en: "Checks your bone and gums to replace missing teeth with fixed implants.",
    },
    description: {
      ar: "جلسة تقييم لحالة العظم واللثة، ومراجعة الأشعة، وشرح مراحل الزراعة والمدة. تكلفة الزراعة نفسها بتتحدد بعد التقييم.",
      en: "An assessment of your bone and gums, a review of your X-rays and an explanation of each implant stage and timeline. The cost of the implant itself is set after the assessment.",
    },
    includes: {
      ar: ["تقييم العظم واللثة", "مراجعة الأشعة", "خطة زراعة بالمراحل"],
      en: ["Bone and gum assessment", "X-ray review", "Step-by-step implant plan"],
    },
    duration: 60,
    priceFrom: 600,
    active: true,
  },
  {
    id: "kids",
    specialty: "pediatric",
    icon: "kids",
    name: { ar: "كشف أسنان الأطفال", en: "Children's dental visit" },
    summary: {
      ar: "زيارة هادية للأطفال: فحص ووقاية بالفلورايد وتعليم العناية بالأسنان.",
      en: "A calm visit for children: an exam, fluoride protection and brushing tips.",
    },
    description: {
      ar: "زيارة مصممة للأطفال عشان يتعودوا على العيادة من غير خوف: فحص، وتطبيق فلورايد عند الحاجة، وتعليم بسيط لطريقة تنظيف الأسنان.",
      en: "A visit designed to help children feel at ease at the dentist: an exam, fluoride when needed, and simple brushing lessons.",
    },
    includes: {
      ar: ["فحص الأسنان", "فلورايد عند الحاجة", "نصايح للأهل"],
      en: ["Dental exam", "Fluoride when needed", "Advice for parents"],
    },
    duration: 30,
    priceFrom: 350,
    active: true,
  },
];

/* ------------------------------------------------------------------ */
/* Branches                                                            */
/* ------------------------------------------------------------------ */

export type BranchId = "tagamoa" | "maadi";

export type Branch = {
  id: BranchId;
  name: Bi;
  area: Bi;
  /** Opening hours, Saturday to Thursday ("HH:MM", 24-hour). */
  open: string;
  close: string;
  /** Days the branch is closed (JS getDay(): 0 = Sunday … 5 = Friday). */
  closedDays: number[];
  image: string;
  notes: Bi;
};

export const branches: Branch[] = [
  {
    id: "tagamoa",
    name: { ar: "فرع التجمع الخامس", en: "New Cairo branch" },
    area: { ar: "التجمع الخامس، القاهرة الجديدة", en: "Fifth Settlement, New Cairo" },
    open: "11:00",
    close: "21:00",
    closedDays: [5],
    image: "/images/lumina/branch-tagamoa.webp",
    notes: {
      ar: "جراج قريب من العيادة، والدخول مناسب للكراسي المتحركة.",
      en: "Parking nearby and step-free access.",
    },
  },
  {
    id: "maadi",
    name: { ar: "فرع المعادي", en: "Maadi branch" },
    area: { ar: "المعادي، القاهرة", en: "Maadi, Cairo" },
    open: "11:00",
    close: "21:00",
    closedDays: [5],
    image: "/images/lumina/branch-maadi.webp",
    notes: {
      ar: "قريب من محطة المترو، وفيه غرفة ألعاب صغيرة للأطفال.",
      en: "Close to the metro, with a small play corner for children.",
    },
  },
];

/* ------------------------------------------------------------------ */
/* Doctors (fictional, shown with initials rather than photos)          */
/* ------------------------------------------------------------------ */

export type Doctor = {
  id: string;
  name: Bi;
  title: Bi;
  bio: Bi;
  specialties: SpecialtyId[];
  branch: BranchId;
  /** Working days (JS getDay(): 0 = Sunday … 6 = Saturday). */
  days: number[];
  start: string;
  end: string;
  active: boolean;
  /** Avatar tint, a Tailwind-free hex so admins can add doctors. */
  tint: string;
};

export const seedDoctors: Doctor[] = [
  {
    id: "salma-nour",
    name: { ar: "د. سلمى نور", en: "Dr. Salma Nour" },
    title: { ar: "طب الأسنان العام والتجميلي", en: "General & cosmetic dentist" },
    bio: {
      ar: "مهتمة بالعلاج المحافظ وتجميل الابتسامة بأقل تدخل ممكن.",
      en: "Focuses on conservative treatment and minimally invasive smile design.",
    },
    specialties: ["general", "cosmetic"],
    branch: "tagamoa",
    days: [6, 0, 2, 3],
    start: "12:00",
    end: "20:00",
    active: true,
    tint: "#0E5E6F",
  },
  {
    id: "karim-adel",
    name: { ar: "د. كريم عادل", en: "Dr. Karim Adel" },
    title: { ar: "أخصائي تقويم الأسنان", en: "Orthodontist" },
    bio: {
      ar: "بيتابع حالات التقويم الثابت والشفاف للكبار والمراهقين.",
      en: "Treats adults and teenagers with fixed braces and clear aligners.",
    },
    specialties: ["orthodontics"],
    branch: "tagamoa",
    days: [0, 1, 3, 4],
    start: "14:00",
    end: "21:00",
    active: true,
    tint: "#6B4FA0",
  },
  {
    id: "hana-magdy",
    name: { ar: "د. هنا مجدي", en: "Dr. Hana Magdy" },
    title: { ar: "علاج الجذور وطب الأسنان العام", en: "Endodontics & general dentistry" },
    bio: {
      ar: "بتهتم إن علاج العصب يكون مريح وفي أقل عدد جلسات.",
      en: "Aims for comfortable root canal treatment in as few visits as possible.",
    },
    specialties: ["endodontics", "general"],
    branch: "tagamoa",
    days: [6, 1, 2, 4],
    start: "11:00",
    end: "17:00",
    active: true,
    tint: "#B7791F",
  },
  {
    id: "mariam-hassan",
    name: { ar: "د. مريم حسان", en: "Dr. Mariam Hassan" },
    title: { ar: "أسنان الأطفال وطب الأسنان العام", en: "Pediatric & general dentist" },
    bio: {
      ar: "بتحب تخلي أول زيارة للطفل تجربة هادية وبسيطة.",
      en: "Loves making a child's first visit calm and simple.",
    },
    specialties: ["pediatric", "general"],
    branch: "maadi",
    days: [6, 1, 2, 4],
    start: "11:00",
    end: "18:00",
    active: true,
    tint: "#C84C37",
  },
  {
    id: "youssef-sherif",
    name: { ar: "د. يوسف شريف", en: "Dr. Youssef Sherif" },
    title: { ar: "زراعة الأسنان وعلاج الجذور", en: "Implants & endodontics" },
    bio: {
      ar: "بيخطط لحالات الزراعة خطوة بخطوة ويشرح كل مرحلة قبل البدء.",
      en: "Plans implant cases step by step and explains each stage before starting.",
    },
    specialties: ["implants", "endodontics"],
    branch: "maadi",
    days: [6, 0, 2, 3],
    start: "13:00",
    end: "21:00",
    active: true,
    tint: "#2F6B3F",
  },
];

/* ------------------------------------------------------------------ */
/* Appointments                                                        */
/* ------------------------------------------------------------------ */

export type AppointmentStatus = "confirmed" | "arrived" | "completed" | "no-show" | "cancelled";

export const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  "confirmed",
  "arrived",
  "completed",
  "no-show",
  "cancelled",
];

export const statusLabel: Record<AppointmentStatus, Bi> = {
  confirmed: { ar: "مؤكد", en: "Confirmed" },
  arrived: { ar: "وصل", en: "Arrived" },
  completed: { ar: "تم", en: "Completed" },
  "no-show": { ar: "لم يحضر", en: "No-show" },
  cancelled: { ar: "ملغي", en: "Cancelled" },
};

export type Appointment = {
  id: string;
  /** Shown to the visitor for their own demo bookings, e.g. LM-4821. */
  code?: string;
  serviceId: string;
  doctorId: string;
  branchId: BranchId;
  /** Local date "YYYY-MM-DD". */
  date: string;
  /** Local start time "HH:MM". */
  start: string;
  duration: number;
  status: AppointmentStatus;
  /** Sample bookings come with a fictional patient label; the visitor's
   *  own demo bookings deliberately record no name or phone number. */
  source: "sample" | "visitor";
  patient?: Bi;
  firstVisit?: boolean;
};

/** Fictional first names + initials for the sample appointments. */
export const samplePatients: Bi[] = [
  { ar: "منى س.", en: "Mona S." },
  { ar: "أحمد ك.", en: "Ahmed K." },
  { ar: "ليلى ع.", en: "Laila A." },
  { ar: "عمر ف.", en: "Omar F." },
  { ar: "نور هـ.", en: "Nour H." },
  { ar: "مصطفى ر.", en: "Mostafa R." },
  { ar: "سارة م.", en: "Sara M." },
  { ar: "يوسف ت.", en: "Youssef T." },
  { ar: "هدى ج.", en: "Hoda G." },
  { ar: "خالد ن.", en: "Khaled N." },
  { ar: "رنا ب.", en: "Rana B." },
  { ar: "طارق ش.", en: "Tarek S." },
  { ar: "دينا و.", en: "Dina W." },
  { ar: "مالك ي.", en: "Malek Y." },
  { ar: "جنى ز.", en: "Jana Z." },
  { ar: "حسن أ.", en: "Hassan E." },
];

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export const faqs: { q: Bi; a: Bi }[] = [
  {
    q: { ar: "أقدر أعدل أو ألغي الحجز؟", en: "Can I change or cancel my booking?" },
    a: {
      ar: "أيوه، من صفحة «حجزي» بكود الحجز، تقدر تغير المعاد أو تلغيه.",
      en: "Yes. On the “My booking” page, enter your booking code to reschedule or cancel.",
    },
  },
  {
    q: { ar: "الأسعار المكتوبة نهائية؟", en: "Are the listed prices final?" },
    a: {
      ar: "دي أسعار «تبدأ من» لأول زيارة. التكلفة النهائية بتتحدد بعد الكشف وبتتكتب لك قبل أي علاج.",
      en: "They're starting prices for the first visit. The final cost is set after the exam and written down for you before any treatment.",
    },
  },
  {
    q: { ar: "لازم أوصل قبل المعاد بقد إيه؟", en: "How early should I arrive?" },
    a: {
      ar: "يفضل قبل المعاد بـ 10 دقايق، وخصوصًا في أول زيارة.",
      en: "About 10 minutes early, especially for your first visit.",
    },
  },
  {
    q: { ar: "العيادة شغالة يوم الجمعة؟", en: "Are you open on Fridays?" },
    a: {
      ar: "الفرعين شغالين من السبت للخميس، من 11 الصبح لـ 9 بالليل. الجمعة إجازة.",
      en: "Both branches are open Saturday to Thursday, 11 am to 9 pm, and closed on Fridays.",
    },
  },
];

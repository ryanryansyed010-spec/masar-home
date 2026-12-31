/* ============================================================
   إعدادات الموقع — كل حاجة بتتغير من هنا وبس
   ============================================================ */
window.SITE_CONFIG = {

  // ١) اسم البراند (الاسم المؤقت) — غيّره هنا وهيتغير في كل الموقع
  brand: "مسار هوم",
  tagline: "أدوات منزلية لكل حاجة في البيت",

  // ٢) رقم واتساب صاحب المتجر (بصيغة دولية من غير + ومن غير مسافات)
  //    رقم ديمو — الصفحات دي عامة، فمفيش رقم شخصي عليها.
  //    وقت البيع: حط رقم المتجر الحقيقي هنا وخلّي demoWhatsapp: false
  whatsapp: "201000000000",
  demoWhatsapp: true,
  phone: "",

  // ٣) بيانات المتجر
  area: "بني سويف، مصر",
  currency: "ج.م",

  // ٤) جوجل شيت (لوحة إدارة المنتجات)
  //    الشيت للقراءة بس: شاركه "أي شخص عنده الرابط" بصلاحية "مشاهد".
  //    الموقع بيقرأ بس ومش بيكتب في الشيت أبدًا.
  //    سيبها فاضية "" لو هتشتغل بالملف المحلي data/products.js
  sheetCsvUrl: "",

  // ٤ب) تبويبات جوجل شيت (كل تبويب رابط CSV لوحده)
  sheets: {
    settings: "https://docs.google.com/spreadsheets/d/1krfen_szZosY3llcEjWnpcTJvTiC5_2AEi_iCPX7aIM/export?format=csv&gid=1791989148",
    books: "https://docs.google.com/spreadsheets/d/1krfen_szZosY3llcEjWnpcTJvTiC5_2AEi_iCPX7aIM/export?format=csv&gid=1749842782",
    offers: "https://docs.google.com/spreadsheets/d/1krfen_szZosY3llcEjWnpcTJvTiC5_2AEi_iCPX7aIM/export?format=csv&gid=637828576",
    coupons: "https://docs.google.com/spreadsheets/d/1krfen_szZosY3llcEjWnpcTJvTiC5_2AEi_iCPX7aIM/export?format=csv&gid=1332935074",
    shipping: "https://docs.google.com/spreadsheets/d/1krfen_szZosY3llcEjWnpcTJvTiC5_2AEi_iCPX7aIM/export?format=csv&gid=1941363158"
  },

  // ٤ج) خدمة الطلبات (Apps Script) — اختياري.
  //     سيبها "" والموقع هيشتغل عادي: الطلبات بتتسجل على الجهاز وبتتبعت واتساب.
  apiUrl: "",

  // ٤د) كود صفحة الإدارة (admin.html) — غيّره لأي كود تحبه
  adminCode: "MASAR2027",

  // بادئة رقم الأوردر
  orderPrefix: "MHO-",

  // الفلاش سيل شغال ولا لأ (بيتقرا كمان من تبويب settings: flash_sale_enabled)
  flashSaleEnabled: true,

  // ٥) البانر
  hero: {
    eyebrow: "متجر أدوات منزلية",
    title: "كل حاجة للبيت من مكان واحد",
    text: "مطبخ وتنظيم وتنظيف وحمام وديكور وأدوات. اختار اللي محتاجه، والسعر بيوصلك على واتساب مع الشحن.",
    cta: "اتفرج على المنتجات",
    chip: "شحن لكل محافظات مصر"
  },

  // ٥ب) بطاقات الأقسام (تظهر تحت البانر). cat = القسم اللي يفتح عند الضغط
  offers: [
    { tag: "الأكثر طلبًا", title: "أدوات المطبخ", sub: "حلل وطاسات وسكاكين", cat: "مطبخ" },
    { tag: "البيت المرتب", title: "تنظيم وتخزين", sub: "أدراج ورفوف وشماعات", cat: "تنظيم" },
    { tag: "كل أسبوع", title: "تنظيف البيت", sub: "ممسحة وفرش وسطول", cat: "تنظيف" }
  ],

  // ٥ج) باكدجات (عروض الكمية): عدد القطع + سعر الباكدج
  //     السلة بتحسب أرخص مزيج للعميل تلقائيًا، ولو الباكدج مش أوفر مش بيتطبق.
  bundles: [],

  // ٦) الشريط الصغير تحت البانر
  features: [
    { icon: "cash", title: "الدفع عند الاستلام", sub: "تدفع لما الطلب يوصلك" },
    { icon: "truck", title: "شحن لكل المحافظات", sub: "سعر الشحن ظاهر قبل الطلب" },
    { icon: "chat", title: "اطلب في دقيقة", sub: "الأوردر بيوصلنا جاهز على واتساب" }
  ],

  // ٧) سياسة التوصيل (السطر اللي تحت في الفوتر)
  deliveryNote: "التوصيل لكل محافظات مصر. مصاريف الشحن بتتحسب حسب المحافظة وبتتأكد معاك على واتساب قبل الشحن."
};

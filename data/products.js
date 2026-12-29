// بيانات المنتجات المحلية (خطة بديلة لو جوجل شيت مش متاح).
// كل منتج: title, author (الماركة), category, price, desc, available, icon, qty, discount
// تضيف منتج؟ انسخ سطر وعدّل فيه، وخلي الفاصلة بينهم. أو عدّل من جوجل شيت (شوف README).
window.BOOKS = [
  // ===== مطبخ =====
  {id:"k1", title:"طقم حلل ستانلس ٧ قطع", author:"سيفلاين", category:"مطبخ", price:1450, desc:"قاعدة تقيلة وحواف مش بتسخن — يشتغل على الغاز والكهربا.", available:true, icon:"🍲", qty:8},
  {id:"k2", title:"طاسة تيفال ٢٤ سم", author:"تيفال", category:"مطبخ", price:480, desc:"طبقة تيفال أصلية، مش بتلزق، ومقبض عازل للحرارة.", available:true, icon:"🍳", qty:14},
  {id:"k3", title:"طقم سكاكين ٦ قطع + حامل", author:"هاي كلاس", category:"مطبخ", price:350, desc:"ستانلس ستيل، مقابض مريحة، وحامل خشبي على الرخامة.", available:true, icon:"🔪", qty:11, discount:15},
  {id:"k4", title:"لوح تقطيع خشب كبير", author:"بيتزا هوم", category:"مطبخ", price:85, desc:"خشب زان سميك ٤ سم، مافيهوش شقوق ولا ريحة.", available:true, icon:"🪵", qty:22},
  {id:"k5", title:"مصفاة مكرونة ستانلس", author:"إيليت", category:"مطبخ", price:65, desc:"قاعدة ثابتة ومقبضين، تنشل على الحوض من غير ما تقلب.", available:true, icon:"🥣", qty:30},
  {id:"k6", title:"ميزان مطبخ ديجيتال ٥ كيلو", author:"كامري", category:"مطبخ", price:180, desc:"دقة ١ جرام، شاشة واضحة، وتصفير قبل الوزن.", available:true, icon:"⚖️", qty:17},
  {id:"k7", title:"طقم برطمانات توابل ١٢ برطمان", author:"أورجانا", category:"مطبخ", price:120, desc:"برطمانات زجاج بغطا محكم + ستاند خشبي.", available:true, icon:"🧂", qty:25},
  {id:"k8", title:"طقم ملاعق خشب ٥ قطع", author:"وود لاين", category:"مطبخ", price:95, desc:"خشب سنط، مش بيجرح الطاسات التيفال.", available:true, icon:"🥄", qty:19},
  {id:"k9", title:"طقم كوبايات شاي زجاج ٦ قطع", author:"لومينارك", category:"مطبخ", price:140, desc:"زجاج بورسليكات يتحمل الشاي المغلي.", available:true, icon:"☕", qty:20},
  {id:"k10", title:"صينية تقديم ستانلس", author:"هاي كلاس", category:"مطبخ", price:160, desc:"شكل ناعم ومقابض مدمجة، سهلة التنضيف.", available:true, icon:"🍽️", qty:13},
  {id:"k11", title:"قطاعة بصل وخضار", author:"نيسر", category:"مطبخ", price:90, desc:"بتحمي الإيد من السكينة وبتقطع بسرعة.", available:true, icon:"🧅", qty:26},
  {id:"k12", title:"طقم علب حفظ طعام ٥ قطع", author:"لوك أند لوك", category:"مطبخ", price:220, desc:"محكمة القفل، تتحط في الفريزر ومنها للمايكرويف.", available:true, icon:"🥡", qty:16, discount:10},

  // ===== تنظيم =====
  {id:"o1", title:"منظّم أدراج قابل للتعديل", author:"أورجانا", category:"تنظيم", price:95, desc:"بيفصل الأدراج لخانات وبيتمدد على المقاس اللي تحبه.", available:true, icon:"🧺", qty:24},
  {id:"o2", title:"شماعات متعددة ٨ سوستة", author:"هوم لاين", category:"تنظيم", price:60, desc:"الشماعة الواحدة بتشيل ٨ هدوم من غير ما تاخد مساحة.", available:true, icon:"👕", qty:35},
  {id:"o3", title:"رف أحذية ٤ أدوار", author:"هوم لاين", category:"تنظيم", price:240, desc:"معدن مطلي، بيتفك وبيتركب في دقيقتين.", available:true, icon:"👟", qty:9},
  {id:"o4", title:"صندوق تخزين قماش كبير", author:"أورجانا", category:"تنظيم", price:130, desc:"قماش تقيل بغطا بسحاب وشنطة للحمل.", available:true, icon:"📦", qty:18},
  {id:"o5", title:"رف حائط ٣ أرفف", author:"وود لاين", category:"تنظيم", price:190, desc:"خشب MDF بلون طبيعي، مع مسامير وتركيب.", available:true, icon:"🪜", qty:12},
  {id:"o6", title:"سلة غسيل قابلة للطي", author:"إيليت", category:"تنظيم", price:150, desc:"بتتطبق لو مش مستخدمة، ومقابض قوية.", available:true, icon:"🧺", qty:20},
  {id:"o7", title:"منظّم كابلات وشواحن", author:"تك ستور", category:"تنظيم", price:45, desc:"بيمنع تشابك الأسلاك ورا المكتب.", available:true, icon:"🔌", qty:40},
  {id:"o8", title:"ستاند توابل دوّار", author:"أورجانا", category:"تنظيم", price:210, desc:"دوران ٣٦٠ درجة، بيشيل ١٢ برطمان.", available:true, icon:"🔄", qty:10},
  {id:"o9", title:"أدراج بلاستيك ٣ دور", author:"كرييت", category:"تنظيم", price:260, desc:"عجلات وسحب سهل، مناسب للمكتب أو المطبخ.", available:true, icon:"🗄️", qty:7, discount:20},
  {id:"o10", title:"شنطة تخزين بطاطين", author:"هوم لاين", category:"تنظيم", price:110, desc:"بتشيل بطانية مزدوجة، ومقاومة للأتربة.", available:true, icon:"🛏️", qty:21},
  {id:"o11", title:"منظّم مكياج وأدوات", author:"بيوتي بوكس", category:"تنظيم", price:140, desc:"أدراج صغيرة شفافة، بتشوفي كل حاجة من غير ما تدوري.", available:true, icon:"💄", qty:15},
  {id:"o12", title:"حامل أكياس بلاستيك", author:"إيليت", category:"تنظيم", price:85, desc:"بيتعلق في المطبخ وبيسحب كيس واحد في المرة.", available:false, icon:"🛍️", qty:0},

  // ===== تنظيف =====
  {id:"c1", title:"ممسحة دوّارة بالسطل", author:"أديس", category:"تنظيف", price:320, desc:"عصارة دوّارة بتشيل الماية الزيادة من غير ما تنزلي بإيدك.", available:true, icon:"🧹", qty:14, discount:15},
  {id:"c2", title:"مقشة سيليكون للشعر", author:"أديس", category:"تنظيف", price:110, desc:"بلمّ الشعر من السجاد والكنب بسهولة.", available:true, icon:"🧽", qty:23},
  {id:"c3", title:"مسّاحة زجاج وسيراميك", author:"كلين هوم", category:"تنظيف", price:65, desc:"بتمسح المرايا والشباب من غير خطوط.", available:true, icon:"🪟", qty:28},
  {id:"c4", title:"فرشاة أرضية خشنة", author:"كلين هوم", category:"تنظيف", price:75, desc:"شعيرات نايلون تقيلة للبلاط والحمام.", available:true, icon:"🧴", qty:31},
  {id:"c5", title:"سطل عصر ١٥ لتر", author:"أديس", category:"تنظيف", price:180, desc:"بلاستيك سميك ومقبض معدن.", available:true, icon:"🪣", qty:16},
  {id:"c6", title:"مكنسة يدوية شحن", author:"بلاك + ديكر", category:"تنظيف", price:850, desc:"بتشحن USB وبتشتغل ٢٥ دقيقة، للكنب والعربية.", available:true, icon:"🧯", qty:5},
  {id:"c7", title:"بخّاخة زجاج ٥٠٠ مل", author:"كلين هوم", category:"تنظيف", price:40, desc:"رشة ناعمة ومقبض مريح، تتحمل المنظفات.", available:true, icon:"🧴", qty:45},
  {id:"c8", title:"طقم سفنج جلي ٦ قطع", author:"كلين هوم", category:"تنظيف", price:25, desc:"وش خشن ووش ناعم، مش بيخدش التيفال.", available:true, icon:"🧼", qty:50},
  {id:"c9", title:"ممسحة مايكروفايبر", author:"أديس", category:"تنظيف", price:140, desc:"بتشيل التراب من غير ما تسيب أثر، وتتغسل في الغسالة.", available:true, icon:"🧻", qty:19},
  {id:"c10", title:"فرشاة حمام بحامل", author:"كلين هوم", category:"تنظيف", price:60, desc:"حامل بيقفل الفرشة جوه، وشكل نضيف في الحمام.", available:true, icon:"🚽", qty:27},
  {id:"c11", title:"حامل ممسحة حائط", author:"إيليت", category:"تنظيف", price:55, desc:"لاصق قوي من غير خروم، بيشيل الممسحة عمودي.", available:true, icon:"🧲", qty:33},
  {id:"c12", title:"طقم جاروف وفرشة", author:"أديس", category:"تنظيف", price:90, desc:"بيمسكوا في بعض، والفرشة شعيرات ناعمة.", available:true, icon:"🧹", qty:22},

  // ===== حمام =====
  {id:"b1", title:"ستارة حمام مقاومة للماية", author:"بيت هوم", category:"حمام", price:180, desc:"١٨٠×٢٠٠ سم، بحلقات ستانلس ومش بتعفن.", available:true, icon:"🚿", qty:15},
  {id:"b2", title:"سجادة حمام مانعة للانزلاق", author:"بيت هوم", category:"حمام", price:95, desc:"قطن ماص للماية وقاعدة كاوتش.", available:true, icon:"🛁", qty:24},
  {id:"b3", title:"حامل مناديل ستانلس", author:"هاي كلاس", category:"حمام", price:70, desc:"قفل بيمنع الماية، وشكل مطفي مش لامع.", available:true, icon:"🧻", qty:20},
  {id:"b4", title:"رف زجاجات حمام ٣ أدوار", author:"أورجانا", category:"حمام", price:150, desc:"ستانلس مضاد للصدأ، بيتثبت بمسمار أو لاصق.", available:true, icon:"🧴", qty:13},
  {id:"b5", title:"مرآة حمام بإطار", author:"لومينارك", category:"حمام", price:220, desc:"٤٠×٦٠ سم، إطار ألومنيوم وتركيب سهل.", available:true, icon:"🪞", qty:8},
  {id:"b6", title:"موزّع صابون سائل ٤٠٠ مل", author:"أورجانا", category:"حمام", price:85, desc:"مضخة بتحكم في الكمية، وشكل سيراميك.", available:true, icon:"🧼", qty:26},
  {id:"b7", title:"كوب فرش أسنان", author:"بيت هوم", category:"حمام", price:45, desc:"بيشيل ٤ فرش ومعجون، بيتنضف بسهولة.", available:true, icon:"🪥", qty:34},
  {id:"b8", title:"شماعة منشفة لاصقة", author:"إيليت", category:"حمام", price:35, desc:"لاصق قوي على السيراميك، من غير خروم.", available:true, icon:"🧷", qty:40},
  {id:"b9", title:"مصفاة بالوعة مقاومة للشعر", author:"كلين هوم", category:"حمام", price:25, desc:"بتمنع سدّ البالوعة، ومقاس قياسي.", available:true, icon:"🕳️", qty:55},
  {id:"b10", title:"حامل دش قابل للتعديل", author:"أورجانا", category:"حمام", price:60, desc:"بيتحرك في كل الاتجاهات وبيمسك الدش ثابت.", available:true, icon:"🚿", qty:21},
  {id:"b11", title:"سلة مهملات حمام بغطا", author:"بيت هوم", category:"حمام", price:90, desc:"٥ لتر، غطا بدوسة، وبطانة داخلية تتشال.", available:true, icon:"🗑️", qty:18},
  {id:"b12", title:"منظّم أغراض حمام حائط", author:"أورجانا", category:"حمام", price:130, desc:"٣ خانات للكريمات والفرش، بلاصق قوي.", available:true, icon:"🧺", qty:12},

  // ===== ديكور =====
  {id:"d1", title:"فازة سيراميك كبيرة", author:"بيت هوم", category:"ديكور", price:240, desc:"٣٥ سم، شكل مطفي ينفع للورد الطبيعي والصناعي.", available:true, icon:"🏺", qty:9},
  {id:"d2", title:"ساعة حائط ٣٠ سم", author:"لومينارك", category:"ديكور", price:180, desc:"سيراميك أسود، ماكينة صامتة.", available:true, icon:"🕰️", qty:14},
  {id:"d3", title:"لوحة جدارية مطبوعة", author:"آرت هوم", category:"ديكور", price:150, desc:"٤٠×٦٠ سم، برواز خشب خفيف.", available:true, icon:"🖼️", qty:11, discount:20},
  {id:"d4", title:"أباجورة مكتب خشب", author:"لومينارك", category:"ديكور", price:320, desc:"ضوء دافي، مفتاح لمس، وشاحن USB.", available:true, icon:"💡", qty:7},
  {id:"d5", title:"شمعدان معدن ٣ قطع", author:"بيت هوم", category:"ديكور", price:110, desc:"مقاسات مختلفة، دهان مطفي مضاد للصدأ.", available:true, icon:"🕯️", qty:16},
  {id:"d6", title:"إطار صور ٤ صور", author:"آرت هوم", category:"ديكور", price:90, desc:"خشب طبيعي، بيتعلق أفقي أو رأسي.", available:true, icon:"🖼️", qty:23},
  {id:"d7", title:"سجادة صغيرة ٨٠×١٥٠", author:"بيت هوم", category:"ديكور", price:260, desc:"بتبدل شكل الأوضة، وقاعدة مانعة للانزلاق.", available:true, icon:"🧶", qty:10},
  {id:"d8", title:"ستارة أوضة قماش تقيل", author:"هوم لاين", category:"ديكور", price:290, desc:"عرض ٢٨٠ سم، بتعزل الضوء والشمس.", available:true, icon:"🪟", qty:12},
  {id:"d9", title:"وسادة ديكور بنقشة", author:"هوم لاين", category:"ديكور", price:120, desc:"٤٥×٤٥ سم، غلاف بيتشال ويتغسل.", available:true, icon:"🛋️", qty:20},
  {id:"d10", title:"نبات صناعي في أصيص", author:"آرت هوم", category:"ديكور", price:160, desc:"شكله طبيعي، مش محتاج مية ولا شمس.", available:true, icon:"🪴", qty:17},
  {id:"d11", title:"مرآة دائرية بإطار ذهبي", author:"لومينارك", category:"ديكور", price:340, desc:"قطر ٥٠ سم، إطار معدن دهبي مطفي.", available:true, icon:"🪞", qty:6},
  {id:"d12", title:"دوّاسة باب ترحيب", author:"بيت هوم", category:"ديكور", price:140, desc:"ليف جوز هند، بتشيل التراب وبتتحمل الشمس.", available:true, icon:"🚪", qty:19},

  // ===== أدوات =====
  {id:"t1", title:"طقم مفكات ١٢ قطعة", author:"توتال", category:"أدوات", price:190, desc:"مفكات عادية وصليبة بمقاسات، شنطة صغيرة.", available:true, icon:"🪛", qty:16},
  {id:"t2", title:"شنطة عدة ١٦ قطعة", author:"توتال", category:"أدوات", price:240, desc:"فيها شاكوش وزردية ومفكات ومتر، للبيت والسيارة.", available:true, icon:"🧰", qty:9, discount:10},
  {id:"t3", title:"شريط قياس ٥ متر", author:"ستنلي", category:"أدوات", price:55, desc:"قفل تلقائي ومشبك للحزام.", available:true, icon:"📏", qty:29},
  {id:"t4", title:"مفتاح إنجليزي ١٠ بوصة", author:"توتال", category:"أدوات", price:120, desc:"فك وربط بمقاسات متغيرة، معدن مطلي.", available:true, icon:"🔧", qty:14},
  {id:"t5", title:"شاكوش ٥٠٠ جرام", author:"ستنلي", category:"أدوات", price:95, desc:"مقبض فيبر يقلل الاهتزاز.", available:true, icon:"🔨", qty:18},
  {id:"t6", title:"مسدس شمع ٦٠ وات", author:"توتال", category:"أدوات", price:150, desc:"بيسخن في ٣ دقايق، ومعاه ٣ أعواد شمع.", available:true, icon:"🔫", qty:11},
  {id:"t7", title:"لمبة ليد ١٢ وات", author:"فيلبس", category:"أدوات", price:65, desc:"ضوء أبيض دافي، بتوفر كهربا، عمر ١٥ ألف ساعة.", available:true, icon:"💡", qty:40},
  {id:"t8", title:"شريط لاصق قوي ٥ متر", author:"سكوتش", category:"أدوات", price:40, desc:"بيمسك على الحيطة والمعادن من غير ما يسيب أثر.", available:true, icon:"🧻", qty:36},
  {id:"t9", title:"طقم خطافات لاصقة ٦ قطع", author:"إيليت", category:"أدوات", price:30, desc:"بيشيلوا لحد ٢ كيلو، من غير خروم.", available:true, icon:"🪝", qty:44},
  {id:"t10", title:"بطاريات AA ٤ حبات", author:"دوراسيل", category:"أدوات", price:60, desc:"بتقعد أطول في الريموت والألعاب.", available:true, icon:"🔋", qty:38},
  {id:"t11", title:"وصلة كهربا ٣ مخارج", author:"توتال", category:"أدوات", price:180, desc:"٣ متر، فيها مفتاح وقاطع تيار.", available:true, icon:"🔌", qty:13},
  {id:"t12", title:"قفل باب أمان", author:"ستنلي", category:"أدوات", price:85, desc:"ستانلس، ٣ مفاتيح، ضد الصدأ.", available:false, icon:"🔒", qty:0}
];

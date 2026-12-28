/* CALL CENTER TYCOON — data */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';
  C.VERSION = 1;

  C.RANKS = [
    { id: 0, ar: 'موظف مبتدئ', en: 'Junior Agent', xp: 0, mult: 1.0, perk: 'بتاخد أبسط المكالمات' },
    { id: 1, ar: 'موظف خدمة عملاء', en: 'Customer Service Agent', xp: 600, mult: 1.15, perk: '+15% على مكافأة المكالمة' },
    { id: 2, ar: 'موظف أول', en: 'Senior Agent', xp: 1800, mult: 1.3, perk: 'المقابلات في الشركات التانية بقت أسهل' },
    { id: 3, ar: 'قائد فريق', en: 'Team Leader', xp: 4000, mult: 1.5, perk: '+5 ثقة للعميل في بداية كل مكالمة' },
    { id: 4, ar: 'مشرف', en: 'Supervisor', xp: 7500, mult: 1.75, perk: 'إنذار واحد بيتمسح كل 5 شيفتات' },
    { id: 5, ar: 'مدير مركز الاتصال', en: 'Call Center Manager', xp: 12000, mult: 2.0, perk: 'أعلى راتب وأقل هدف مكالمات' }
  ];

  C.SKILLS = [
    { id: 'empathy', ar: 'التعاطف', emoji: '💚', desc: 'بيخلي العميل يهدى أسرع وثقتك تزيد', cost: 900 },
    { id: 'product', ar: 'معرفة المنتج', emoji: '📚', desc: 'بيفتح حلول أكتر لكل مشكلة', cost: 1100 },
    { id: 'speed', ar: 'السرعة', emoji: '⚡', desc: 'بيقلل الوقت المستهلك في المكالمة', cost: 800 },
    { id: 'lang', ar: 'الإنجليزي', emoji: '🔤', desc: 'بيخليك تفهم العملاء اللي بيتكلموا إنجليزي', cost: 1000 },
    { id: 'calm', ar: 'التحكم في الأعصاب', emoji: '🧘', desc: 'بيقلل تأثير العميل الغاضب عليك', cost: 950 }
  ];

  C.COMPANIES = [
    {
      id: 'vodafone', name: 'ڤودافون', ar: 'ڤودافون مصر', short: 'ڤ', color: '#e60000',
      tagline: 'أكبر شبكة، أقسى أرقام', style: 'الرقم هو كل حاجة. مدة المكالمة والعدد اليومي أهم من أي كلام.',
      diff: 3, salary: 7200, hireScore: 56, xpPerShift: 60,
      rules: ['مدة المكالمة لازم تفضل تحت 4 دقايق', 'هدف المكالمات اليومي إجباري', '3 إنذارات = إنهاء الخدمة'],
      targets: { calls: 6, csat: 82, aht: 240, qa: 78, res: 70 },
      issues: ['bill_high', 'net_down', 'sim_swap', 'cancel', 'wrong_charge'],
      mix: { calm: 2, angry: 3, hurried: 3, confused: 1, curious: 1, manager: 1, dialect: 1, techie: 1 }
    },
    {
      id: 'orange', name: 'أورنج', ar: 'أورنج مصر', short: 'أ', color: '#ff7900',
      tagline: 'الجودة قبل الكمية', style: 'بيهتموا بتقييم الجودة (QA) أكتر من عدد المكالمات. الكلام المحترم والخطوات الصح هي اللي بتفرق.',
      diff: 3, salary: 7600, hireScore: 62, xpPerShift: 65,
      rules: ['تقييم الجودة لازم يعدي 82', 'ماينفعش تقفل من غير ما تتأكد إن المشكلة اتحلت', 'التعاطف جزء من التقييم'],
      targets: { calls: 5, csat: 86, aht: 300, qa: 82, res: 75 },
      issues: ['bill_high', 'bundle', 'net_down', 'roaming', 'slow_net'],
      mix: { calm: 3, angry: 2, hurried: 1, confused: 2, curious: 2, manager: 1, dialect: 1, techie: 1 }
    },
    {
      id: 'etisalat', name: 'اتصالات', ar: 'اتصالات من إي آند', short: 'ا', color: '#00a651',
      tagline: 'عميل بيتكلم إنجليزي كتير', style: 'بيئة ثنائية اللغة. نص المكالمات إنجليزي، وده بيختبر لغتك فعلاً.',
      diff: 4, salary: 8300, hireScore: 68, xpPerShift: 75,
      rules: ['لازم تتعامل مع المكالمات الإنجليزية', 'دقة البيانات في تقرير المكالمة', 'التزام حرفي بالسكريبت'],
      targets: { calls: 6, csat: 84, aht: 300, qa: 84, res: 72 },
      issues: ['bill_high', 'roaming', 'port', 'net_down', 'double_bill'],
      mix: { calm: 2, angry: 2, hurried: 2, confused: 1, curious: 2, manager: 1, dialect: 1, techie: 2 }
    },
    {
      id: 'we', name: 'وي', ar: 'وي للاتصالات', short: 'و', color: '#7b2d8e',
      tagline: 'النت والتقنية', style: 'معظم المكالمات عن النت والراوتر. لازم تسأل أسئلة تشخيص صح قبل أي حل.',
      diff: 3, salary: 6900, hireScore: 58, xpPerShift: 65,
      rules: ['ممنوع تقول حل قبل ما تشخص المشكلة', 'نسبة الحل من أول مكالمة مهمة', 'العميل التقني بيختبر معلوماتك'],
      targets: { calls: 5, csat: 83, aht: 330, qa: 80, res: 78 },
      issues: ['net_down', 'slow_net', 'router', 'coverage', 'bill_high'],
      mix: { calm: 2, angry: 2, hurried: 1, confused: 2, curious: 1, manager: 1, dialect: 1, techie: 3 }
    },
    {
      id: 'nile', name: 'نايل كونكت', ar: 'نايل كونكت', short: 'ن', color: '#1fa2a6',
      tagline: 'شركة ناشئة، أسهل باب للدخول', style: 'فريق صغير، أهداف سهلة، راتب أقل. أحسن مكان تبدأ منه من الصفر.',
      diff: 1, salary: 5200, hireScore: 42, xpPerShift: 50,
      rules: ['الأهداف مرنة', 'الترقية سريعة لو الأرقام حلوة', 'مفيش سكريبت صارم'],
      targets: { calls: 4, csat: 74, aht: 360, qa: 68, res: 60 },
      issues: ['bundle', 'cancel', 'bill_high', 'slow_net'],
      mix: { calm: 4, angry: 1, hurried: 1, confused: 3, curious: 1, manager: 0, dialect: 1, techie: 1 }
    },
    {
      id: 'orbit', name: 'أوربت تيليكوم', ar: 'أوربت تيليكوم', short: 'أو', color: '#c9a227',
      tagline: 'عملاء كبار، صفر أخطاء', style: 'مكالمات قليلة بس كل واحدة لازم تطلع مثالية. أي خطأ بيترصد.',
      diff: 5, salary: 11500, hireScore: 78, xpPerShift: 95,
      rules: ['رضا العميل لازم يعدي 92', 'أي إنذارين = إنهاء الخدمة', 'ممنوع التحويل للمدير من غير سبب'],
      targets: { calls: 4, csat: 92, aht: 360, qa: 90, res: 82 },
      issues: ['billing', 'roaming', 'cancel', 'double_bill', 'bill_high'],
      mix: { calm: 1, angry: 2, hurried: 2, confused: 1, curious: 2, manager: 2, dialect: 1, techie: 2 }
    },
    {
      id: 'delta', name: 'دلتا فويس', ar: 'دلتا فويس', short: 'د', color: '#4b6bdc',
      tagline: 'أوتسورسنج، شيفت ليلي، أرقام مجنونة', style: 'مكالمات كتير جدًا ووقت قصير جدًا. الفلوس حلوة لو قدرت تستحمل.',
      diff: 4, salary: 8800, hireScore: 52, xpPerShift: 85,
      rules: ['هدف المكالمات عالي', 'مدة المكالمة تحت 3 دقايق', 'التأخير بيتخصم من الراتب'],
      targets: { calls: 7, csat: 78, aht: 180, qa: 75, res: 65 },
      issues: ['bill_high', 'bundle', 'slow_net', 'wrong_charge', 'cancel'],
      mix: { calm: 1, angry: 3, hurried: 4, confused: 1, curious: 1, manager: 1, dialect: 1, techie: 1 }
    }
  ];

  C.PERSONAS = {
    calm: { ar: 'هادئ', emoji: '😌', rate: 0.95, pitch: 1.0, patience: 1.3, trust: 62, tag: 'بيتكلم بهدوء وممكن يتفهم' },
    angry: { ar: 'غاضب', emoji: '😡', rate: 1.1, pitch: 0.85, patience: 0.7, trust: 28, tag: 'طاقته عالية وصبره قصير' },
    hurried: { ar: 'مستعجل', emoji: '⏱️', rate: 1.25, pitch: 1.1, patience: 0.6, trust: 45, tag: 'عايز يخلص بسرعة' },
    confused: { ar: 'مش فاهم', emoji: '😕', rate: 0.9, pitch: 1.05, patience: 1.15, trust: 52, tag: 'محتاج شرح بسيط' },
    curious: { ar: 'كثير الأسئلة', emoji: '🤔', rate: 1.0, pitch: 1.05, patience: 1.0, trust: 55, tag: 'بيسأل في كل حاجة' },
    manager: { ar: 'بيطلب مدير', emoji: '📢', rate: 1.05, pitch: 1.0, patience: 0.8, trust: 34, tag: 'مش مقتنع بيك وبعايز حد أعلى' },
    dialect: { ar: 'لهجة صعبة', emoji: '🗣️', rate: 1.0, pitch: 0.95, patience: 1.0, trust: 50, tag: 'كلامه ملخبط وصعب تفهمه' },
    techie: { ar: 'تقني معقد', emoji: '🔧', rate: 1.0, pitch: 1.0, patience: 0.95, trust: 48, tag: 'فاهم تقنيًا وبيختبرك' }
  };

  C.ISSUES = {
    bill_high: {
      cat: 'billing', ar: 'فاتورة عالية', verify: true,
      problem: [
        'فاتورتي الشهر ده طلعت ضعف اللي بدفعه كل شهر، وأنا ما غيرتش أي حاجة في الباقة.',
        'لقيت مبلغ غريب في الفاتورة، أنا مش فاهم ده جاي منين أصلاً.',
        'الفاتورة نزلت النهاردة والرقم مش منطقي خالص، أنا بقالي سنين عميل ومحصلش كده.'
      ],
      en: [
        'My bill this month is almost double what I usually pay and I did not change anything.',
        'There is an extra amount on my invoice and I have no idea where it came from.'
      ],
      detail: [
        'أنا مشتركة على باقة 200 جنيه، والمكتوب في الفاتورة 380. زيادة 180 جنيه من غير أي سبب.',
        'بص، أنا مكالماتي عادية جدًا وشهرية ثابتة. الحاجة الوحيدة اللي عملتها إني سافرت يومين.'
      ],
      diagQ: 'اسأله عن تفاصيل الفاتورة والخدمات الزيادة',
      diagKeys: ['تفاصيل', 'بنود', 'الخدمات', 'الاستهلاك', 'تفصيل', 'breakdown', 'details', 'usage', 'بتدفع', 'الباقة'],
      fix: { label: 'مراجعة الفاتورة ورد المبلغ الزيادة', keys: ['مراجعة', 'هراجع', 'هشوف الفاتورة', 'هعدل', 'رد المبلغ', 'هخصم', 'تعويض', 'credit', 'refund', 'adjust', 'review'] },
      wrong: ['الفاتورة صح', 'مفيش حاجة زيادة', 'ده طبيعي', 'it is correct'],
      facts: { extra: 180 }
    },
    wrong_charge: {
      cat: 'billing', ar: 'خصم غلط', verify: true,
      problem: [
        'في خصم 45 جنيه اتسحب مني وأنا ما طلبتش أي خدمة.',
        'كل يوم بيخصموا مني مبلغ صغير، وأنا مش مشترك في أي حاجة زيادة.'
      ],
      en: ['There is a 45 EGP charge I never requested.', 'Money is being deducted from my balance every day.'],
      detail: ['خدمة ألعاب مشتركة عندي من غير علمي، وأنا مش بلعب أصلاً.', 'الخصم بيتكرر كل 24 ساعة تقريبًا.'],
      diagQ: 'اسأله عن الخدمة اللي بتتخصم وتاريخ أول خصم',
      diagKeys: ['خدمة', 'الاشتراك', 'امتى', 'تاريخ', 'أول مرة', 'service', 'subscription', 'when'],
      fix: { label: 'إلغاء الخدمة ورد المبالغ', keys: ['هقفل', 'هالغي', 'هشيل', 'إلغاء', 'رد', 'هعوض', 'cancel', 'remove', 'refund'] },
      wrong: ['انت اللي مشترك', 'مفيش خصم'],
      facts: { amount: 45 }
    },
    net_down: {
      cat: 'network', ar: 'النت واقف', verify: true,
      problem: [
        'النت واقف عندي من امبارح بالليل، اللمبة الحمرا في الراوتر مولعة.',
        'مفيش نت خالص من الصبح، وأنا بشتغل من البيت والدنيا واقفة.'
      ],
      en: ['My internet has been down since last night, the red light is on.', 'I have no connection at all today and I work from home.'],
      detail: ['فصلت الراوتر ربع ساعة ورجعته، نفس الحكاية. اللمبة الحمرا لسه مولعة.', 'جربت أشيل الكابل وأرجعه، برضه مفيش.'],
      diagQ: 'اسأله إذا جرب يفصل الراوتر ويشغله تاني',
      diagKeys: ['لمبة', 'dsl', 'sync', 'سنك', 'عزل', 'الاختبار', 'فصلت', 'شغلت', 'رستارت', 'طفي', 'قفلت', 'جربت', 'restart', 'reboot', 'reset', 'tried'],
      fix: { label: 'فتح تذكرة فنية وإرسال فني', keys: ['فني', 'صيانة', 'تذكرة', 'هبعت', 'بلاغ', 'technician', 'ticket', 'send'] },
      wrong: ['النت شغال', 'مفيش مشكلة', 'ادفع الفاتورة'],
      facts: { line: 'الخط عليه قطع' }
    },
    slow_net: {
      cat: 'network', ar: 'سرعة ضعيفة', verify: true,
      problem: [
        'أنا مشترك على 100 ميجا والسرعة مش بتعدي 5 ميجا، الفيديوهات بتقف.',
        'النت شغال بس بطيء بشكل مستفز، خصوصًا بالليل.'
      ],
      en: ['I pay for 100 Mbps and I get 5.', 'The connection is very slow, especially at night.'],
      detail: ['عندي 4 أجهزة موصولة، وجهاز واحد بس شغال. المشكلة مش من عندي.', 'قست السرعة على كابل، برضه 6 ميجا.'],
      diagQ: 'اسأله عن عدد الأجهزة والاختبار على كابل',
      diagKeys: ['لمبة', 'dsl', 'sync', 'عزل', 'الاختبار', 'الخط', 'أجهزة', 'جهاز', 'كابل', 'واي فاي', 'قياس', 'سرعة', 'devices', 'cable', 'speed', 'test'],
      fix: { label: 'تغيير بروفايل السرعة أو فتح تذكرة', keys: ['بروفايل', 'هعدل', 'هغير', 'تذكرة', 'فني', 'profile', 'upgrade', 'ticket'] },
      wrong: ['السرعة كويسة', 'المشكلة من جهازك'],
      facts: { speed: 6 }
    },
    router: {
      cat: 'technical', ar: 'الراوتر بيفصل', verify: true,
      problem: [
        'الراوتر بيفصل كل نص ساعة ولازم أشيل الفيشة وأرجعها.',
        'الواي فاي بيقطع كل شوية، اللمبات بتطفي وتنور لوحدها.'
      ],
      en: ['My router disconnects every 30 minutes.', 'The wifi keeps dropping and the lights reset by themselves.'],
      detail: ['الراوتر بيسخن جدًا وبيبقى دافي، وبيقطع أكتر لما أشغل التلفزيون.', 'جربت أغيره في مكان تاني، نفس المشكلة.'],
      diagQ: 'اسأله عن سخونة الراوتر ومكانه',
      diagKeys: ['لمبة', 'dsl', 'sync', 'موديل', 'العزل', 'سخن', 'دافي', 'مكان', 'الكهربا', 'الفيشة', 'heat', 'power', 'location', 'مكانه'],
      fix: { label: 'استبدال الراوتر', keys: ['استبدال', 'هغير الراوتر', 'هبعتلك راوتر', 'replace', 'swap', 'new router'] },
      wrong: ['الراوتر سليم', 'المشكلة من الكهربا'],
      facts: { age: '3 سنين' }
    },
    roaming: {
      cat: 'billing', ar: 'مشكلة تجوال', verify: true,
      problem: [
        'أنا مسافر برة ومش عارف أستخدم النت، الباقة الدولية مش شغالة.',
        'رجعت من السفر ولقيت فاتورة تجوال بـ 3000 جنيه، ده مش معقول.'
      ],
      en: ['I am abroad and my roaming data is not working.', 'I came back to a 3000 EGP roaming bill.'],
      detail: ['أنا في السعودية، الباقة الدولية متفعلة بس الشبكة مش بتظهر على التليفون.', 'أنا مشتركة على باقة تجوال 500 ميجا، والاستهلاك طلع 4 جيجا.'],
      diagQ: 'اسأله عن البلد وإعدادات الشبكة',
      diagKeys: ['بلد', 'فين', 'الشبكة', 'التجوال مفعل', 'الإعدادات', 'country', 'network', 'settings', 'roaming on'],
      fix: { label: 'تفعيل التجوال ومراجعة الاستهلاك', keys: ['هفعل', 'تفعيل', 'هراجع', 'هعدل', 'خصم', 'activate', 'enable', 'review', 'credit'] },
      wrong: ['التجوال غالي', 'مش مشكلتنا'],
      facts: { country: 'السعودية' }
    },
    sim_swap: {
      cat: 'account', ar: 'استبدال شريحة', verify: true,
      problem: [
        'الشريحة بتاعتي باظت ومش بتقرأ، محتاج شريحة جديدة بنفس الرقم.',
        'التليفون وقع والشريحة اتكسرت، عايز أستبدلها.'
      ],
      en: ['My SIM is damaged and I need a replacement with the same number.', 'My SIM broke and I need a new one.'],
      detail: ['الرقم باسمي ومسجل بالبطاقة، ومعايا الفاتورة الأخيرة.', 'أنا محتاج الشريحة النهاردة، الشغل واقف من غيرها.'],
      diagQ: 'اسأله عن ملكية الرقم والمستندات',
      diagKeys: ['باسمك', 'اسمك', 'البطاقة', 'الملكية', 'مستند', 'owner', 'id', 'document'],
      fix: { label: 'حجز شريحة بديلة في الفرع', keys: ['هحجز', 'فرع', 'بديلة', 'هبعتلك', 'استبدال', 'branch', 'reserve', 'replacement'] },
      wrong: ['اشتري شريحة جديدة', 'الرقم بيضيع'],
      facts: { branch: 'سموحة' }
    },
    cancel: {
      cat: 'account', ar: 'إلغاء الاشتراك', verify: true,
      problem: [
        'أنا عايز ألغي العقد، الخدمة سيئة وأنا مش مستعد أكمل.',
        'عايز أقفل الخط نهائي، مش عايز أكمل مع الشركة.'
      ],
      en: ['I want to cancel my contract.', 'I want to close my line for good.'],
      detail: ['العقد بقاله 8 شهور، وفيه غرامة إلغاء، وأنا عارف. بس مش قادر أكمل.', 'السبب الحقيقي إن النت وحش والسعر غالي.'],
      diagQ: 'اسأله عن سبب الإلغاء ومدة العقد',
      diagKeys: ['سبب', 'ليه', 'مدة', 'العقد', 'متى', 'reason', 'why', 'contract', 'how long'],
      fix: { label: 'عرض بديل أو تنفيذ الإلغاء رسميًا', keys: ['عرض', 'خصم', 'هقلل', 'هقدملك', 'هحولك للقسم', 'إلغاء', 'offer', 'discount', 'retention', 'cancel'] },
      wrong: ['مش هينفع تلغي', 'لازم تكمل'],
      facts: { tenure: '8 شهور' }
    },
    bundle: {
      cat: 'billing', ar: 'باقة مش طالبها', verify: true,
      problem: [
        'لقيت باقة إضافية متفعلة على الخط وأنا مش طالبها.',
        'في خدمة بتتخصم كل شهر وأنا عمري ما اشتركت فيها.'
      ],
      en: ['There is an add-on activated on my line that I never asked for.', 'A service is charged monthly that I never subscribed to.'],
      detail: ['الباقة اسمها باقة سوشيال، واتفعلت من 3 شهور.', 'أنا مش بستخدم السوشيال أصلاً على الخط ده.'],
      diagQ: 'اسأله عن اسم الخدمة وتاريخ التفعيل',
      diagKeys: ['اسم الخدمة', 'امتى', 'تاريخ', 'اتفعلت', 'service', 'activated', 'when'],
      fix: { label: 'إلغاء الباقة ورد المبالغ', keys: ['هالغي', 'هشيل', 'إلغاء', 'رد', 'تعويض', 'cancel', 'refund', 'remove'] },
      wrong: ['انت اللي طلبتها', 'مفيش باقة'],
      facts: { months: 3 }
    },
    coverage: {
      cat: 'network', ar: 'تغطية ضعيفة', verify: true,
      problem: [
        'السنترال عندنا الشبكة فيه مش موجودة خالص، كل المكالمات بتقطع.',
        'في منطقتنا التغطية وحشة جدًا من شهرين، والنت بيفصل.'
      ],
      en: ['There is no coverage in my area for two months.', 'Calls keep dropping at home.'],
      detail: ['أنا في سيدي بشر، والشارع كله بيشتكي.', 'جربت على تليفونين مختلفين، نفس المشكلة.'],
      diagQ: 'اسأله عن العنوان الدقيق وهل المشكلة في كل الأجهزة',
      diagKeys: ['لمبة', 'dsl', 'sync', 'العزل', 'عنوان', 'فين', 'المنطقة', 'شارع', 'أجهزة تانية', 'address', 'area', 'street', 'other phones'],
      fix: { label: 'تسجيل شكوى تغطية ومتابعة', keys: ['شكوى', 'هسجل', 'تذكرة', 'متابعة', 'هرفع', 'complaint', 'ticket', 'escalate', 'report'] },
      wrong: ['التغطية كويسة', 'غير الشبكة'],
      facts: { area: 'سيدي بشر' }
    },
    port: {
      cat: 'account', ar: 'نقل الرقم', verify: true,
      problem: [
        'أنا طلبت نقل الرقم للشركة وبقالي أسبوع معلق ومفيش رد.',
        'عملت طلب بورتينج والرقم لسه على الشبكة القديمة.'
      ],
      en: ['My number port request has been pending for a week.', 'The porting has not gone through.'],
      detail: ['رقمي مسجل والطلب رقمه 88xx، وقالوا 48 ساعة.', 'أنا محتاج الرقم يتحول النهاردة، الشغل واقف.'],
      diagQ: 'اسأله عن رقم الطلب وحالة الطلب',
      diagKeys: ['رقم الطلب', 'حالة الطلب', 'كيس', 'case', 'request number', 'status'],
      fix: { label: 'متابعة الطلب وتصعيده', keys: ['هتابع', 'هصعد', 'هرفع', 'القسم', 'follow', 'escalate', 'check the case'] },
      wrong: ['استنى', 'مفيش طلب'],
      facts: { case: '88xx' }
    },
    double_bill: {
      cat: 'billing', ar: 'فاتورة مكررة', verify: true,
      problem: [
        'اتخصم مني الفاتورة مرتين في نفس اليوم.',
        'أنا دافع الفاتورة أونلاين، وبعدها لقيت خصم تاني بالكامل.'
      ],
      en: ['I was charged twice for the same bill.', 'I paid online and got charged again.'],
      detail: ['الخصم الأول كان من الكارت، والتاني من الرصيد.', 'معايا إيصال الدفع ورقم العملية.'],
      diagQ: 'اسأله عن طريقة الدفع ورقم العملية',
      diagKeys: ['طريقة الدفع', 'إيصال', 'رقم العملية', 'الكارت', 'payment', 'receipt', 'transaction'],
      fix: { label: 'رد المبلغ المكرر', keys: ['هرجع', 'رد', 'هسترد', 'هعوض', 'هحول للقسم المالي', 'refund', 'reverse', 'credit'] },
      wrong: ['مفيش خصم مرتين', 'السيستم صح'],
      facts: { paid: 2 }
    },
    billing: {
      cat: 'billing', ar: 'استفسار فاتورة VIP', verify: true,
      problem: [
        'أنا عميل بزنس، الفاتورة الشهرية ارتفعت 1200 جنيه من غير إخطار.',
        'عقدي فيه بند واضح إن أي تغيير في السعر لازم يكون بإخطار مسبق، وده محصلش.'
      ],
      en: ['As a business customer, my bill went up 1200 EGP with no notice.', 'My contract requires advance notice for any price change.'],
      detail: ['أنا بقالي 6 سنين مع الشركة، وعقدي مكتوب فيه الإخطار قبل 30 يوم.', 'الفاتورة اتغيرت من 2800 لـ 4000 من غير أي إيميل.'],
      diagQ: 'اسأله عن العقد والبند وتاريخ التغيير',
      diagKeys: ['العقد', 'البند', 'الإخطار', 'تاريخ', 'contract', 'clause', 'notice'],
      fix: { label: 'مراجعة العقد ورد الفرق', keys: ['هراجع العقد', 'رد الفرق', 'هعدل', 'هعوض', 'refund', 'review the contract', 'credit'] },
      wrong: ['الأسعار ارتفعت', 'ده قرار الشركة'],
      facts: { years: 6 }
    }
  };

  C.NAMES = {
    m: ['أحمد', 'محمود', 'مصطفى', 'كريم', 'عمرو', 'حسام', 'شريف', 'طارق', 'يوسف', 'زياد', 'مينا', 'عصام', 'وليد', 'سامح', 'رامي', 'خالد'],
    f: ['منى', 'سارة', 'نورهان', 'هبة', 'مي', 'دعاء', 'أميرة', 'ياسمين', 'رانيا', 'شيماء', 'نادية', 'هند'],
    en: ['Omar', 'Karim', 'Nour', 'Salma', 'Youssef', 'Mariam', 'Adel', 'Hana', 'Tarek', 'Dina'],
    last: ['عبد الرحمن', 'السيد', 'حسن', 'فؤاد', 'الشريف', 'منصور', 'العشري', 'رمضان', 'سليمان', 'قنديل']
  };

  C.INTERVIEW = [
    {
      q: 'قوللي عن نفسك في سطرين، وليه عايز تشتغل في خدمة العملاء؟',
      en: 'Tell me about yourself and why customer service.',
      keys: ['خدمة', 'عملاء', 'أحب', 'بحب', 'الناس', 'أسمع', 'أساعد', 'خبرة', 'صبر', 'customer', 'help', 'people', 'service'],
      tip: 'اتكلم عن الصبر والاستماع وحب مساعدة الناس.'
    },
    {
      q: 'عميل بيصرخ فيك ويقولك إنه مستني ساعة، وانت مش السبب. هتعمل إيه؟',
      en: 'A customer is shouting at you for a one hour wait. What do you do?',
      keys: ['آسف', 'أعتذر', 'متفهم', 'أسمعه', 'أهدي', 'حل', 'أساعد', 'أوضح', 'sorry', 'understand', 'listen', 'help', 'calm'],
      tip: 'اعتذار + تعاطف + حل. مش جدال ولا تبرير.'
    },
    {
      q: 'لو العميل طلب حاجة خارج صلاحياتك؟',
      en: 'What if the customer asks for something outside your authority?',
      keys: ['مدير', 'تحويل', 'أصعد', 'أوضح', 'بديل', 'manager', 'escalate', 'transfer', 'alternative', 'explain'],
      tip: 'وضّح الحدود بهدوء وقدم بديل أو صعّد للمسؤول.'
    },
    {
      q: 'إيه أهم حاجة في المكالمة: السرعة ولا رضا العميل؟ وليه؟',
      en: 'Speed or satisfaction, which matters more and why?',
      keys: ['رضا', 'العميل', 'الاتنين', 'توازن', 'حل', 'satisfaction', 'both', 'balance', 'solve'],
      tip: 'الحل الصح: رضا العميل مع التزام بالوقت، وشرح ليه.'
    },
    {
      q: 'عميل مش فاهم المشكلة أصلًا. هتشرحله إزاي؟',
      en: 'The customer does not understand the problem. How do you explain?',
      keys: ['بسيط', 'خطوات', 'أشرح', 'أوضح', 'أتكلم', 'بهدوء', 'simple', 'steps', 'explain', 'slowly', 'clear'],
      tip: 'خطوات بسيطة، لغة سهلة، وتأكيد إنه فهم.'
    }
  ];

  C.TIPS = [
    'ابدأ دايمًا بالتحية واسمك.',
    'اسأل سؤال تشخيص قبل أي حل. الحل من غير تشخيص = تقييم ناقص.',
    'العميل الغاضب محتاج تعاطف قبل حل. "أنا آسف" بتقلل صبره اللي بيتحرق.',
    'التحويل للمدير بدري بيعتبر هروب. حوّل بس لما تحتاج صلاحية أعلى.',
    'متسيبش المكالمة من غير ما تتأكد إن العميل راضي.',
    'المكالمة الطويلة بتحرق مدة المكالمة المتوسطة (AHT) وبتحسب ضدك.',
    'العميل الإنجليزي محتاج رد إنجليزي، وإلا الثقة بتنزل.'
  ];

  // Recorded lines. Key = "<persona>.<lineId>" or "*.<lineId>" for a line shared by everyone.
  // Drop the files in /audio and point them here; anything missing falls back to the device voice.
  C.CLOUD = {
    url: 'https://ajzddesfkmbzgadqmnjc.supabase.co',
    key: 'sb_publishable_97IXn2lnKs_75_bYBcgl8g_l559rQNr'
  };

  C.VOICE_MAP = {
    'angry.hotOpen': 'audio/angry.hotOpen.mp3',
    'calm.hotOpen': 'audio/calm.hotOpen.mp3',
    'hurried.hotOpen': 'audio/hurried.hotOpen.mp3',
    'confused.hotOpen': 'audio/confused.hotOpen.mp3',
    'manager.hotOpen': 'audio/manager.hotOpen.mp3',
    'techie.hotOpen': 'audio/techie.hotOpen.mp3',
    'dialect.hotOpen': 'audio/dialect.hotOpen.mp3',
    'curious.hotOpen': 'audio/curious.hotOpen.mp3',
    'm.greetCold': 'audio/m.greetCold.mp3',
    'f.greetCold': 'audio/f.greetCold.mp3',
    'm.pushback': 'audio/m.pushback.mp3',
    'f.pushback': 'audio/f.pushback.mp3',
    'm.solutionBad': 'audio/m.solutionBad.mp3',
    'f.solutionBad': 'audio/f.solutionBad.mp3',
    'm.notHeard': 'audio/m.notHeard.mp3',
    'f.notHeard': 'audio/f.notHeard.mp3',
    'm.resolved': 'audio/m.resolved.mp3',
    'f.resolved': 'audio/f.resolved.mp3',
    'm.holdBad': 'audio/m.holdBad.mp3',
    'f.holdBad': 'audio/f.holdBad.mp3'
  };

  // personas whose opening line is a recorded clip: the body type must match the recording
  C.VOICE_FIX = { angry: 'man', calm: 'man', hurried: 'woman', confused: 'oldwoman', manager: 'woman', techie: 'man', dialect: 'man', curious: 'girl' };

  C.COMPANY_BY_ID = function (id) {
    for (var i = 0; i < C.COMPANIES.length; i++) if (C.COMPANIES[i].id === id) return C.COMPANIES[i];
    return null;
  };
})(window.CCT);

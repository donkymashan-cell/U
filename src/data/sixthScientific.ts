import type {
  ChapterMasteryLevel,
  FormulaEntry,
  MistakeCategory,
  SixthSubjectId,
  SubjectCurriculum,
} from '../types/study';

export const MASTERY_META: Record<
  ChapterMasteryLevel,
  { label: string; weight: number; badgeClass: string }
> = {
  not_started: {
    label: 'لم يبدأ',
    weight: 0,
    badgeClass:
      'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
  },
  first_pass: {
    label: 'قراءة أولى',
    weight: 0.35,
    badgeClass:
      'border-amber-300/80 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300',
  },
  past_papers: {
    label: 'حل وزاريات',
    weight: 0.75,
    badgeClass:
      'border-sky-300/80 bg-sky-50 text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300',
  },
  mastered: {
    label: 'متقن',
    weight: 1,
    badgeClass:
      'border-emerald-300/80 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
};

export const MASTERY_ORDER: ChapterMasteryLevel[] = [
  'not_started',
  'first_pass',
  'past_papers',
  'mastered',
];

export const MISTAKE_CATEGORY_LABELS: Record<MistakeCategory, string> = {
  problem: 'مسألة / قانون',
  concept: 'كلاميات / تعليل',
  ministerial_trap: 'وزاري خادع',
  memorization: 'حفظ / أدب / آيات',
  drawing: 'رسم / اشتقاق',
};

export const SUBJECT_LABELS: Record<SixthSubjectId, string> = {
  physics: 'الفيزياء',
  chemistry: 'الكيمياء',
  math: 'الرياضيات',
  biology: 'الأحياء',
  arabic: 'العربي',
  english: 'الإنكليزي',
  islamic: 'الإسلامية',
};

export const SUBJECT_CURRICULUM: SubjectCurriculum[] = [
  {
    id: 'physics',
    label: 'الفيزياء',
    color: 'indigo',
    chapters: [
      { id: 'phys-1', subjectId: 'physics', title: 'الفصل الأول: المتسعات', approxWeight: 30, inMidYear: true },
      { id: 'phys-2', subjectId: 'physics', title: 'الفصل الثاني: الحث الكهرومغناطيسي', approxWeight: 25, inMidYear: true },
      { id: 'phys-3', subjectId: 'physics', title: 'الفصل الثالث: التيار المتناوب', approxWeight: 30, inMidYear: true },
      { id: 'phys-4', subjectId: 'physics', title: 'الفصل الرابع: الموجات الكهرومغناطيسية', approxWeight: 15, inMidYear: false },
      { id: 'phys-5', subjectId: 'physics', title: 'الفصل الخامس: الفيزياء الحديثة', approxWeight: 15, inMidYear: false },
      { id: 'phys-6', subjectId: 'physics', title: 'الفصول 6 – 9: الباقي والإلكترونيات', approxWeight: 25, inMidYear: false },
    ],
  },
  {
    id: 'chemistry',
    label: 'الكيمياء',
    color: 'emerald',
    chapters: [
      { id: 'chem-1', subjectId: 'chemistry', title: 'الفصل الأول: الثرموداينمك', approxWeight: 30, inMidYear: true },
      { id: 'chem-2', subjectId: 'chemistry', title: 'الفصل الثاني: الاتزان الكيميائي', approxWeight: 30, inMidYear: true },
      { id: 'chem-3', subjectId: 'chemistry', title: 'الفصل الثالث: الاتزان الأيوني', approxWeight: 35, inMidYear: true, note: 'أضخم فصل في الكيمياء' },
      { id: 'chem-4', subjectId: 'chemistry', title: 'الفصل الرابع: الكيمياء الكهربائية', approxWeight: 20, inMidYear: false },
      { id: 'chem-5', subjectId: 'chemistry', title: 'الفصل الخامس: الكيمياء التناسقية', approxWeight: 15, inMidYear: false },
      { id: 'chem-6', subjectId: 'chemistry', title: 'الفصل السادس: التحليلية', approxWeight: 15, inMidYear: false },
      { id: 'chem-7', subjectId: 'chemistry', title: 'الفصل السابع والثامن: العضوية والحيوية', approxWeight: 20, inMidYear: false },
    ],
  },
  {
    id: 'math',
    label: 'الرياضيات',
    color: 'amber',
    chapters: [
      { id: 'math-1', subjectId: 'math', title: 'الفصل الأول: الأعداد المركبة', approxWeight: 25, inMidYear: true },
      { id: 'math-2', subjectId: 'math', title: 'الفصل الثاني: القطوع المخروطية', approxWeight: 25, inMidYear: true },
      { id: 'math-3', subjectId: 'math', title: 'الفصل الثالث: تطبيقات التفاضل', approxWeight: 50, inMidYear: true, note: 'حصة الأسد بالوزاري' },
      { id: 'math-4', subjectId: 'math', title: 'الفصل الرابع: التكامل', approxWeight: 30, inMidYear: false },
      { id: 'math-5', subjectId: 'math', title: 'الفصل الخامس والسادس: التفاضلية والهندسة', approxWeight: 20, inMidYear: false },
    ],
  },
  {
    id: 'biology',
    label: 'الأحياء',
    color: 'lime',
    chapters: [
      { id: 'bio-1', subjectId: 'biology', title: 'الفصل الأول: الخلية', approxWeight: 20, inMidYear: true },
      { id: 'bio-2', subjectId: 'biology', title: 'الفصل الثاني: الأنسجة', approxWeight: 20, inMidYear: true },
      { id: 'bio-3', subjectId: 'biology', title: 'الفصل الثالث: التكاثر', approxWeight: 38, inMidYear: true, note: 'أعلى وزن في نصف السنة' },
      { id: 'bio-4', subjectId: 'biology', title: 'الفصل الرابع: التكوين الجنيني', approxWeight: 12, inMidYear: false },
      { id: 'bio-5', subjectId: 'biology', title: 'الفصل الخامس: الوراثة', approxWeight: 35, inMidYear: false, note: 'مسائل ثابتة ومضمونة' },
    ],
  },
  {
    id: 'arabic',
    label: 'العربي',
    color: 'orange',
    chapters: [
      { id: 'ar-q1', subjectId: 'arabic', title: 'القواعد: الاستفهام', approxWeight: 16, inMidYear: true },
      { id: 'ar-q2', subjectId: 'arabic', title: 'القواعد: النفي', approxWeight: 14, inMidYear: true },
      { id: 'ar-q3', subjectId: 'arabic', title: 'القواعد: التقديم والتأخير', approxWeight: 10, inMidYear: true },
      { id: 'ar-adab', subjectId: 'arabic', title: 'الأدب والنصوص (القسم الأول)', approxWeight: 35, inMidYear: true },
      { id: 'ar-insha', subjectId: 'arabic', title: 'الإنشاء والإملاء', approxWeight: 25, inMidYear: true },
      { id: 'ar-rest', subjectId: 'arabic', title: 'بقية القواعد والأدب (الكورس الثاني)', approxWeight: 40, inMidYear: false },
    ],
  },
  {
    id: 'english',
    label: 'الإنكليزي',
    color: 'sky',
    chapters: [
      { id: 'en-g', subjectId: 'english', title: 'القواعد (Grammar & Functions)', approxWeight: 30, inMidYear: true },
      { id: 'en-v', subjectId: 'english', title: 'الإملاء والإسقاطات والتوصيلات', approxWeight: 20, inMidYear: true },
      { id: 'en-r', subjectId: 'english', title: 'القطع الاستيعابية (Units 1–5)', approxWeight: 20, inMidYear: true },
      { id: 'en-lit', subjectId: 'english', title: 'الأدب (Literature Focus)', approxWeight: 10, inMidYear: true },
      { id: 'en-w', subjectId: 'english', title: 'الإنشاءات (Writing)', approxWeight: 20, inMidYear: true },
      { id: 'en-rest', subjectId: 'english', title: 'بقية الوحدات (Units 6–8)', approxWeight: 30, inMidYear: false },
    ],
  },
  {
    id: 'islamic',
    label: 'الإسلامية',
    color: 'teal',
    chapters: [
      { id: 'isl-1', subjectId: 'islamic', title: 'الوحدة الأولى (السورة، الحديث، التفسير)', approxWeight: 25, inMidYear: true },
      { id: 'isl-2', subjectId: 'islamic', title: 'الوحدة الثانية والاقتصاد الإسلامي', approxWeight: 30, inMidYear: true },
      { id: 'isl-rest', subjectId: 'islamic', title: 'بقية الوحدات وأحكام التلاوة', approxWeight: 45, inMidYear: false },
    ],
  },
];

export const FORMULA_REFERENCE: FormulaEntry[] = [
  // Physics Ch 1: Capacitors
  {
    id: 'f-p1-cap',
    subjectId: 'physics',
    chapter: 'الفصل الأول: المتسعات',
    title: 'سعة المتسعة والمجال الكهربائي',
    expression: 'C = Q / ΔV   |   C = ε₀ · (A / d)   |   E = ΔV / d',
    notes: 'Q بالكولوم (C)، ΔV بالفولت (V)، C بالفاراد (F). غالباً تُعطى السعة بـ μF (×10⁻⁶).',
    trap: 'لا تنسَ تحويل المساحة من cm² إلى m² (اضرب في 10⁻⁴) والبعد من cm إلى m (اضرب في 10⁻²).',
  },
  {
    id: 'f-p1-diel',
    subjectId: 'physics',
    chapter: 'الفصل الأول: المتسعات',
    title: 'دخول العازل (متصلة أم مفصولة؟)',
    expression: 'Cₖ = k · C   |   ΔVₖ = ΔV / k   |   Eₖ = E / k',
    notes: 'مفصولة عن البطارية: الشحنة Q ثابتة ويقل فرق الجهد ΔV. متصلة بالبطارية: ΔV ثابت وتزداد الشحنة Qₖ = k·Q.',
    trap: 'أكثر خطأ متكرر في الوزاري هو الخلط بين المتسعة المتصلة والمفصولة!',
  },
  {
    id: 'f-p1-pe',
    subjectId: 'physics',
    chapter: 'الفصل الأول: المتسعات',
    title: 'الطاقة المختزنة وربط المتسعات',
    expression: 'PE = ½ Q·ΔV = ½ C·(ΔV)² = ½ Q²/C',
    notes: 'توازي: C_eq = C₁+C₂، ΔV ثابت. توالي: 1/C_eq = 1/C₁+1/C₂، Q ثابت.',
    trap: 'في حساب الطاقة المختزنة يجب تحويل Q إلى C و C إلى F قبل التعويض.',
  },
  // Physics Ch 2: Electromagnetic Induction
  {
    id: 'f-p2-flux',
    subjectId: 'physics',
    chapter: 'الفصل الثاني: الحث الكهرومغناطيسي',
    title: 'الفيض المغناطيسي وقانون فاراداي',
    expression: 'Φ_B = B·A·cos(θ)   |   emf = -N · (ΔΦ_B / Δt)',
    notes: 'θ هي الزاوية بين متجه المساحة (العمودي على السطح) ومتجه كثافة الفيض B.',
    trap: 'إذا ذكر "مع مستوى الحلقة"، فالزاوية θ = 90° - الزاوية المعطاة!',
  },
  {
    id: 'f-p2-mot',
    subjectId: 'physics',
    chapter: 'الفصل الثاني: الحث الكهرومغناطيسي',
    title: 'القوة الدافعة الحركية والحث الذاتي',
    expression: 'emf_mot = v·B·l   |   emf = -L·(ΔI / Δt)   |   PE = ½ L·I²',
    notes: 'عند الحث المتبادل بين ملفين: emf₂ = -M·(ΔI₁ / Δt) و M = √(L₁·L₂) عند الاقتران التام.',
    trap: 'في لحظة غلق الدائرة I = 0 لذا V_app = L·(ΔI/Δt)؛ وفي الثبوت ΔI/Δt = 0 لذا I_const = V_app / R.',
  },
  // Physics Ch 3: AC Circuits
  {
    id: 'f-p3-ac',
    subjectId: 'physics',
    chapter: 'الفصل الثالث: التيار المتناوب',
    title: 'الرادة الحثية والسعوية والممانعة',
    expression: 'X_L = ωL = 2πfL   |   X_C = 1 / (ωC)   |   Z = √(R² + (X_L - X_C)²)',
    notes: 'شرط الرنين: X_L = X_C وتصبح Z = R وتُعطى القدرة الحقيقية P_real = I²·R وعامل القدرة PF = cos(φ) = R/Z.',
    trap: 'تأكد من تحويل السعة C من μF إلى F قبل حساب X_C.',
  },
  // Chemistry Ch 1: Thermodynamics
  {
    id: 'f-c1-heat',
    subjectId: 'chemistry',
    chapter: 'الفصل الأول: الثرموداينمك',
    title: 'كمية الحرارة وقانون هيس',
    expression: 'q = ζ · m · ΔT   |   q = C · ΔT   |   ΔT = T_f - T_i',
    notes: 'ΔH°_r = ΣnΔH°_f(نواتج) - ΣnΔH°_f(متفاعلات)؛ وبالعكس للاحتراق ΔH°_c (متفاعلات - نواتج).',
    trap: 'الإنتروبي ΔS وحدته J/K·mol، ويجب القسمة على 1000 قبل جمعه مع ΔH بوحدة kJ!',
  },
  {
    id: 'f-c1-gibbs',
    subjectId: 'chemistry',
    chapter: 'الفصل الأول: الثرموداينمك',
    title: 'معادلة طاقة كبس الحرة',
    expression: 'ΔG = ΔH - T·ΔS   |   T(K) = T(°C) + 273',
    notes: 'ΔG < 0 تلقائي، ΔG > 0 غير تلقائي، ΔG = 0 متزن (T = ΔH / ΔS).',
    trap: 'لا تنسَ تحويل درجة الحرارة من °C إلى كلفن (K) دائماً.',
  },
  // Chemistry Ch 2: Chemical Equilibrium
  {
    id: 'f-c2-kp',
    subjectId: 'chemistry',
    chapter: 'الفصل الثاني: الاتزان الكيميائي',
    title: 'العلاقة بين Kp و Kc',
    expression: 'Kp = Kc · (R·T)^(Δn_g)   |   Δn_g = Σn_g(نواتج) - Σn_g(متفاعلات)',
    notes: 'R = 0.082 L·atm/(K·mol)، والمواد الصلبة (s) والسائلة النقية (l) لا تدخل في تعبير K.',
    trap: 'احذر من حساب Δn_g للطور الصلب أو السائل النقي — للغازات (g) فقط!',
  },
  // Chemistry Ch 3: Ionic Equilibrium
  {
    id: 'f-c3-ph',
    subjectId: 'chemistry',
    chapter: 'الفصل الثالث: الاتزان الأيوني',
    title: 'الأس الهيدروجيني وبفر',
    expression: 'pH + pOH = 14   |   pH = pKa + log([Salt] / [Acid])',
    notes: 'لحامض ضعيف: [H⁺] = √(Ka·C). لقاعدة ضعيفة: [OH⁻] = √(Kb·C).',
    trap: 'في بفر بعد إضافة حامض قوي يزيد [Acid] وينقص [Salt] بنفس عدد مولات H⁺ المضافة.',
  },
  // Math Ch 1: Complex Numbers
  {
    id: 'f-m1-demoivre',
    subjectId: 'math',
    chapter: 'الفصل الأول: الأعداد المركبة',
    title: 'الصيغة القطبية وديموافر',
    expression: 'z = r(cos θ + i sin θ)   |   zⁿ = rⁿ(cos nθ + i sin nθ)',
    notes: 'المقياس r = √(x² + y²)، والربع يحدد زاوية الإسناد لتحديد القيمة الأساسية للسعة.',
    trap: 'تأكد من إشارتي (x, y) لتحديد الربع الصحيح قبل كتابة θ.',
  },
  // Math Ch 2: Conics
  {
    id: 'f-m2-conics',
    subjectId: 'math',
    chapter: 'الفصل الثاني: القطوع المخروطية',
    title: 'العلاقات الأساسية للناقص والزائد',
    expression: 'ناقص: a² = b² + c² (e < 1)   |   زائد: c² = a² + b² (e > 1)',
    notes: 'الاختلاف المركزي e = c/a. في القطع المكافئ المسافة من البؤرة تساوي المسافة من الدليل.',
    trap: 'في الناقص a هو الأكبر دائماً؛ أما في الزائد c هو الأكبر دائماً.',
  },
  // Math Ch 3: Calculus
  {
    id: 'f-m3-calc',
    subjectId: 'math',
    chapter: 'الفصل الثالث: تطبيقات التفاضل',
    title: 'نتيجة مبرهنة القيمة المتوسطة (التقريب)',
    expression: 'f(a + h) ≈ f(a) + h · f′(a)   |   h = b - a',
    notes: 'للتقريب: اختر a قريبة من b ولها جذر أو قيمة سهلة، ثم جد f(a) و f′(a) وعوض.',
    trap: 'في المعدلات المرتبطة بالزمن، لا تعوض قيمة المتغير المتغيّر قبل الاشتقاق!',
  },
];

export const SIXTH_EXAM_TIPS: string[] = [
  'الربط الفوري بالوزاريات: فور إنهاء كل فصل، حل أسئلته الوزارية للسنوات السابقة لتكتشف صيغ الخداع.',
  'دراسة بورقة وقلم: القراءة الشفهية تخدع الدماغ؛ حل المسائل والاشتقاقات ورسوم الأحياء بيدك.',
  'معادلة الفهم والحفظ: ادمج مادة فهمية مع مادة حفظية لتقليل الإرهاق الذهني.',
  'سجل الأخطاء الذهبي: كل مسألة تخطئ بها أو تعليل تنساه أضفه فوراً لدفتر الأخطاء وراجعه قبل الامتحان.',
  'توحيد المصدر والنوم الكافي: اعتمد ملزمة واحدة موثوقة لكل مادة ونم 7–8 ساعات لتثبيت الحفظ.',
];

export const STUDENT_COLLEGE_GOAL = {
  college: 'كلية الصيدلة — الجامعة المستنصرية',
  shortLabel: 'صيدلة المستنصرية',
  studyType: 'صباحي',
  targetAverage: 98.63,
  minTotal: 690.44,
  academicYear: '2025 – 2026',
};

export const GPA_PRESETS: { label: string; target: number }[] = [
  { label: 'صيدلة المستنصرية (98.63%)', target: 98.63 },
  { label: 'طب عام (99%)', target: 99 },
  { label: 'أسنان/صيدلة (97%)', target: 97 },
  { label: 'هندسة (95%)', target: 95 },
  { label: 'امتياز (90%)', target: 90 },
];

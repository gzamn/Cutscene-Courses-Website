/* ==========================================================================
   Cutscene DZ — Video Editing 101: Official Algerian Darija Quizzes (Sessions 1-10)
   100% Authentic, Natural Algerian Darija with Industry-Standard Editing Terminology
   ========================================================================== */

export interface QuizOption {
  id: string;
  text: string;
  correct: boolean;
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'timed_mcq' | 'direct' | 'truefalse' | 'fillgap' | 'sequence' | 'match' | 'spot_diff' | 'slider_compare' | 'media_mcq';
  prompt: string;
  points: number;
  options?: QuizOption[];
  acceptedAnswers?: string[];
  trueFalseStatement?: string;
  trueFalseAnswer?: boolean;
  gapTemplate?: string;
  gapAnswer?: string;
  sequenceItems?: string[];
  matchPairs?: MatchPair[];
  timeLimitSec?: number;
  mediaType?: 'video' | 'image';
  mediaUrl?: string;
  secondMediaUrl?: string;
  diffCorrectSecond?: number;
  sliderCorrectSide?: 'A' | 'B';
}

export interface CourseQuiz {
  id: string;
  title: string;
  description: string;
  sessionId: number;
  status: 'published' | 'draft';
  questions: QuizQuestion[];
}

/* ==========================================================================
   SESSION 1: Introduction to Cutting & Basics
   الحصة 1: أساسيات المونتاج والتايملاين
   ========================================================================== */
export const SESSION_1_QUIZ: CourseQuiz = {
  id: "quiz_session_1",
  title: "Session 1 — Introduction & Cutting Basics (أساسيات المونتاج)",
  description: "اختبر روحك في أساسيات التقطيع، التايملاين، الـ In/Out Points، واختصارات لوحة المفاتيح بالدارجة الجزائرية.",
  sessionId: 1,
  status: "published",
  questions: [
    {
      id: "s1_q1",
      type: "mcq",
      prompt: "واش هي السبة الأساسية لي علاجالها نديرو مونتاج للفيديو؟",
      points: 1,
      options: [
        { id: "o1", text: "باش نصنعو قصة واضحة ومؤثرة للفيديو - مش لقطات عشوائية وخلاص", correct: true },
        { id: "o2", text: "باش نصغرو حجم ملف الفيديو برك", correct: false },
        { id: "o3", text: "باش نحطو 10 فيديوات فوق بعض وخلاص", correct: false },
        { id: "o4", text: "باش نزيدو موسيقى صاخبة تعمي الصوت الأصلي", correct: false }
      ]
    },
    {
      id: "s1_q2",
      type: "mcq",
      prompt: "راك تدير مونتاج لفيديو سينمائي. وشمن Frame Rate (FPS) هو الخيار الأنسب والمحبوب فالسينما؟",
      points: 1,
      options: [
        { id: "o1", text: "24 fps", correct: true },
        { id: "o2", text: "60 fps", correct: false },
        { id: "o3", text: "15 fps", correct: false },
        { id: "o4", text: "120 fps", correct: false }
      ]
    },
    {
      id: "s1_q3",
      type: "direct",
      prompt: "واش هو الـ Shortcut السريع باش تحط In Point في الـ Source Monitor أو التايملاين؟",
      points: 1,
      acceptedAnswers: ["I", "i"]
    },
    {
      id: "s1_q4",
      type: "direct",
      prompt: "واش هو أفضل وأشهر Codec نستعملوه في الـ Export باش ننشرو على الويب ومنصات السوشل ميديا؟",
      points: 1,
      acceptedAnswers: ["H.264", "h.264", "h264", "H264"]
    },
    {
      id: "s1_q5",
      type: "mcq",
      prompt: "واش هي الـ Panel في Premiere Pro لي تخلينا نشوفو اللقطة الخام ونقطعوها بـ In و Out Points قبل ما نحطوها فالتايملاين؟",
      points: 1,
      options: [
        { id: "o1", text: "Source Monitor", correct: true },
        { id: "o2", text: "Effect Controls", correct: false },
        { id: "o3", text: "Audio Meters", correct: false },
        { id: "o4", text: "Info Panel", correct: false }
      ]
    },
    {
      id: "s1_q6",
      type: "mcq",
      prompt: "واش هي الـ Panel لي غالباً نلقاوها فالأسفل ونستعملوها باش نبنيو الـ Sequence ونرتبو اللقطات فوق بعض؟",
      points: 1,
      options: [
        { id: "o1", text: "Timeline", correct: true },
        { id: "o2", text: "Project Panel", correct: false },
        { id: "o3", text: "Effects Panel", correct: false },
        { id: "o4", text: "Media Browser", correct: false }
      ]
    },
    {
      id: "s1_q7",
      type: "timed_mcq",
      prompt: "أبعاد الدقة Full HD (FHD) القياسية هي:",
      timeLimitSec: 10,
      points: 1,
      options: [
        { id: "o1", text: "1920x1080", correct: true },
        { id: "o2", text: "1280x720", correct: false },
        { id: "o3", text: "3840x2160", correct: false },
        { id: "o4", text: "640x360", correct: false }
      ]
    },
    {
      id: "s1_q8",
      type: "sequence",
      prompt: "رتب مراحل البداية في مشروع مونتاج حسب واش تعلمنا في الحصة الأولى:",
      points: 1,
      sequenceItems: [
        "نخدمو dossier ونرتبو فيه لقطاتنا ومجلدات الصوت",
        "نطلعو لقطاتنا لـ Adobe Premiere فـ Project Panel",
        "نعدلو البداية والنهاية تاع اللقطات ونركبوهم مع بعض في Timeline",
        "نديرو Export بـ H.264 بجودة عالية"
      ]
    },
    {
      id: "s1_q9",
      type: "fillgap",
      prompt: "أكمل الجملة بالمصطلح التقني المناسب:",
      gapTemplate: "الكاليتي تاع الفيديو تتأثر مش بالـ Resolution برك، تاني بـ الـ ___ لي يتحكم في كمية البيانات في كل ثانية.",
      gapAnswer: "bitrate",
      points: 1
    },
    {
      id: "s1_q10",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "قاعدة الـ 180 درجة تقول بلي كي نصورو حوار بين زوج شخصيات، لازم الكاميرا تقعد ديما في جهة وحدة من الخط الوهمي باش المشاهد ما يتخلطلوش اتجاه الرؤية.",
      trueFalseAnswer: true,
      points: 1
    }
  ]
};

/* ==========================================================================
   SESSION 2: Editing Tools & Effects
   الحصة 2: أدوات التقطيع والمؤثرات في Premiere Pro
   ========================================================================== */
export const SESSION_2_QUIZ: CourseQuiz = {
  id: "quiz_session_2",
  title: "Session 2 Check — Cutting & Editing Tools (أدوات التقطيع والمؤثرات)",
  description: "اختبار عملي في أدوات التقطيع (Razor, Ripple, Rolling, Slip)، الـ Timeline، والـ Presets والـ Effects بالدارجة الجزائرية.",
  sessionId: 2,
  status: "published",
  questions: [
    {
      id: "s2_q1",
      type: "mcq",
      prompt: "أما وحدة من هادو ماشي أداة تقطيع ولا تعديل في الـ Timeline تاع Premiere Pro؟",
      points: 1,
      options: [
        { id: "o1", text: "Audio Meters", correct: true },
        { id: "o2", text: "Razor Tool (C)", correct: false },
        { id: "o3", text: "Ripple Edit Tool (B)", correct: false },
        { id: "o4", text: "Rolling Edit Tool (N)", correct: false }
      ]
    },
    {
      id: "s2_q2",
      type: "direct",
      prompt: "واش هو الـ Shortcut لي يمسح اللقطة ويغلق الفراغ (gap) في نفس اللحظة بلا ما يخلي بلاصة فارغة في التايملاين؟",
      points: 1,
      acceptedAnswers: ["Shift+Delete", "Shift + Delete", "Shift+Del", "Shift + Del", "shift+delete", "shift + delete", "Shift Delete", "Ripple Delete"]
    },
    {
      id: "s2_q3",
      type: "mcq",
      prompt: "واش هو الـ preset في المونتاج وكيفاش يعاون المونتير؟",
      points: 1,
      options: [
        { id: "o1", text: "إعدادات وتأثيرات واجدة ومحفوظة مسبقاً تطبقها بضغطة وحدة باش تربح الوقت وما تعاودش نفس الخدمة", correct: true },
        { id: "o2", text: "نوع من أنواع كروت الشاشة لي يسرع الرندر برك", correct: false },
        { id: "o3", text: "برنامج خارجي مستقل ما عندوش علاقة بـ Premiere Pro", correct: false },
        { id: "o4", text: "أداة لمسح الفيروسات من ملفات الفيديو", correct: false }
      ]
    },
    {
      id: "s2_q4",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "كي تحب تطبق نفس التعديل أو التأثير اللوني على كامل اللقطات لي راهم تحت بعض في الـ Timeline بلا ما تعدل كل لقطة وحدها، تحط فوقهم Adjustment Layer.",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s2_q5",
      type: "mcq",
      prompt: "أداة Rolling Edit Tool (الاختصار N) واش تدير بالضبط كي تستعملها بين زوج لقطات؟",
      points: 1,
      options: [
        { id: "o1", text: "تعدل نقطة القطع (Cut Point) بين اللقطتين بلا ما تبدل الطول الإجمالي تاع الـ Timeline", correct: true },
        { id: "o2", text: "تمسح اللقطة الثانية كامل وتخلي اللقطة الأولى برك", correct: false },
        { id: "o3", text: "تبدل سرعة الفيديو لـ 200% بطريقة عشوائية", correct: false },
        { id: "o4", text: "تقلب ألوان الفيديو لـ Black & White", correct: false }
      ]
    },
    {
      id: "s2_q6",
      type: "fillgap",
      prompt: "أكمل الجملة بالأداة الصحيحة:",
      gapTemplate: "في Premiere Pro، الأداة لي تخليك تبدل محتوى اللقطة من الداخل بلا ما تبدل بلاصتها ولا طولها في التايملاين هي الـ ___ Tool (الاختصار Y).",
      gapAnswer: "Slip",
      points: 1
    },
    {
      id: "s2_q7",
      type: "timed_mcq",
      prompt: "واش هو الاختصار السريع لأداة Razor Tool (الموس) في التايملاين؟",
      timeLimitSec: 10,
      points: 1,
      options: [
        { id: "o1", text: "C", correct: true },
        { id: "o2", text: "V", correct: false },
        { id: "o3", text: "B", correct: false },
        { id: "o4", text: "A", correct: false }
      ]
    },
    {
      id: "s2_q8",
      type: "sequence",
      prompt: "رتب خطوات تطبيق وحفظ تأثير كـ Preset خاص بيك في Premiere Pro:",
      points: 1,
      sequenceItems: [
        "نفتح لوحة Effect Controls ونعدل قيم التأثير كما رانا حابين",
        "نكليكي باليمين على اسم التأثير في Effect Controls",
        "نخير Save Preset ونكتب اسم واضح للبريست تاعنا",
        "نلقاو البريست واجد في لوحة Effects تحت dossier Presets"
      ]
    },
    {
      id: "s2_q9",
      type: "match",
      prompt: "طابق كل أداة في Premiere Pro مع الخدمة تاعها:",
      points: 1,
      matchPairs: [
        { id: "p1", left: "Selection Tool (V)", right: "تحديد وتحريك اللقطات في التايملاين" },
        { id: "p2", left: "Razor Tool (C)", right: "قص وتقطيع اللقطات في أي فريم" },
        { id: "p3", left: "Rate Stretch (R)", right: "تسريع أو تبطيء اللقطة بجر الحافة" },
        { id: "p4", left: "Track Select (A)", right: "تحديد كامل اللقطات لي راهم على يمين المؤشر" }
      ]
    },
    {
      id: "s2_q10",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "خاصية Snapping (المغناطيس - الزر S) كي تكون مفعلة، تعاونك باش تلصق اللقطات مع بعضهم بدقة بلا ما تخلي فريمات فراغ بيناتهم.",
      trueFalseAnswer: true,
      points: 1
    }
  ]
};

/* ==========================================================================
   SESSION 3: Audio Design
   الحصة 3: هندسة وتصميم الصوت
   ========================================================================== */
export const SESSION_3_QUIZ: CourseQuiz = {
  id: "quiz_session_3",
  title: "Session 3 Check — Audio Design & Sound Mixing (تصميم وهندسة الصوت)",
  description: "اختبار في مهارات هندسة الصوت، المؤثرات الصوتية (SFX)، الـ J-Cut والـ L-Cut، والفرق بين Diegetic و Non-Diegetic.",
  sessionId: 3,
  status: "published",
  questions: [
    {
      id: "s3_q1",
      type: "mcq",
      prompt: "الصوت الـ Diegetic (الواقعي) هو الصوت لي:",
      points: 1,
      options: [
        { id: "o1", text: "ديما كان تم فاللقطة / من بكري كاين فاللقطة والشخصيات يسمعوه (كيما باب يتقفل ولا كاس يطيح)", correct: true },
        { id: "o2", text: "موسيقى تصويرية خارجية زادها المونتير والشخصيات داخل المشهد ما يسمعوهاش", correct: false },
        { id: "o3", text: "صوت تشويش مايكروفون خاسر برك", correct: false },
        { id: "o4", text: "صوت مركب بالذكاء الاصطناعي فقط", correct: false }
      ]
    },
    {
      id: "s3_q2",
      type: "mcq",
      prompt: "باش الانتقال بين لقطتين يجي سلس وما يحسش المشاهد بالكت المفاجئ، نسمعو صوت اللقطة الجاية قبل ما تبدا الصورة تاعها. واش نسميو هاذ التقنية؟",
      points: 1,
      options: [
        { id: "o1", text: "J-Cut", correct: true },
        { id: "o2", text: "L-Cut", correct: false },
        { id: "o3", text: "Hard Cut", correct: false },
        { id: "o4", text: "Jump Cut", correct: false }
      ]
    },
    {
      id: "s3_q3",
      type: "mcq",
      prompt: "مستوى الصوت (Audio Level) المثالي لصوت المعلق أو الحوار (Dialogue / Voiceover) في الفيديو الرقمي لازم يكون تقريباً بين:",
      points: 1,
      options: [
        { id: "o1", text: "-6 dB و -12 dB", correct: true },
        { id: "o2", text: "0 dB و +6 dB (فالروج)", correct: false },
        { id: "o3", text: "-30 dB و -40 dB", correct: false },
        { id: "o4", text: "+12 dB فما فوق", correct: false }
      ]
    },
    {
      id: "s3_q4",
      type: "mcq",
      prompt: "مؤثر صوتي Whoosh نخدمو بيه فالغالب مع واش؟",
      points: 1,
      options: [
        { id: "o1", text: "مع حركة سريعة تاع الكاميرا (Whip Pan) أو انتقال سريع باش الحركة السريعة تبان طبيعية ومقنعة", correct: true },
        { id: "o2", text: "في مشهد درامي حزين هادئ مافيه حتى حركة", correct: false },
        { id: "o3", text: "فوق الترجمة (Subtitles) في كل كلمة", correct: false },
        { id: "o4", text: "كي نحبو نطفاو الصوت كامل", correct: false }
      ]
    },
    {
      id: "s3_q5",
      type: "direct",
      prompt: "واش هو الاختصار في Premiere Pro لي يفتح نافذة Audio Gain لتعديل قوة الديسيبل (dB) تاع الصوت؟",
      points: 1,
      acceptedAnswers: ["G", "g"]
    },
    {
      id: "s3_q6",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "الـ Room Tone هو تسجيل لصمت الغرفة أو المكان الطبيعي، ونستعملوه باش نغطيو الفراغات الصوتية بين الكلمات وما يجيش الصوت مقطوع بطريقة مزعجة.",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s3_q7",
      type: "fillgap",
      prompt: "أكمل الجملة بالتقنية المناسبة:",
      gapTemplate: "كي تكمل الصورة تاع اللقطة الأولى ولكن الصوت تاعها يكمل يمشي فوق صورة اللقطة الثانية، هاذ التقنية تتسمى ___.",
      gapAnswer: "L-cut",
      points: 1
    },
    {
      id: "s3_q8",
      type: "timed_mcq",
      prompt: "كي يفوت الصوت 0 dB ويضرب فالأحمر (Clipping / Peaking)، واش يصرالو؟",
      timeLimitSec: 10,
      points: 1,
      options: [
        { id: "o1", text: "يصرالو تشويه (Distortion) مزعج ويفسد نقاوة الصوت", correct: true },
        { id: "o2", text: "تزيد الجودة تاعه ويولي أوضح", correct: false },
        { id: "o3", text: "يتحول أوتوماتيكياً لصوت سينمائي", correct: false },
        { id: "o4", text: "يتكوبى التراك الصوتي للـ Left Channel برك", correct: false }
      ]
    },
    {
      id: "s3_q9",
      type: "match",
      prompt: "طابق كل نوع تاع مؤثر صوتي (SFX) مع الاستعمال المناسب تاعه:",
      points: 1,
      matchPairs: [
        { id: "p1", left: "Whoosh", right: "انتقال بصري سريع أو حركة كاميرا سريعة" },
        { id: "p2", left: "Impact Hit", right: "ضربة قوية تركز على لقطة حاسمة أو عنوان كبير" },
        { id: "p3", left: "Riser", right: "تصاعد صوتي يبني التشويق والحماس قبل الذروة" },
        { id: "p4", left: "Ambience / Foley", right: "أصوات واقعية تعمر المشهد كيما خطوات الرجلين والمطر" }
      ]
    },
    {
      id: "s3_q10",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "مستوى صوت الموسيقى الخلفية (Background Music) لازم يكون ديما تحت صوت المعلق بحوالي -18 dB إلى -24 dB باش ما يغطيش على الهدرة.",
      trueFalseAnswer: true,
      points: 1
    }
  ]
};

/* ==========================================================================
   SESSION 4: Storytelling & Beat Editing
   الحصة 4: السرد القصصي والتقطيع على الإيقاع
   ========================================================================== */
export const SESSION_4_QUIZ: CourseQuiz = {
  id: "quiz_session_4",
  title: "Session 4 Check — Storytelling & Beat Editing (السرد القصصي والتقطيع على الإيقاع)",
  description: "اختبار في السرد القصصي، التقطيع على الإيقاع، الماركرز (Markers)، والـ Match Cut و B-Roll.",
  sessionId: 4,
  status: "published",
  questions: [
    {
      id: "s4_q1",
      type: "mcq",
      prompt: "كي نقطعو اللقطة في اللحظة لي الشخصية تبدا فيها حركة (مثلا تفتح باب ولا ترفد كاس) ونكملو نفس الحركة في اللقطة لي موراها، هاذ الكت يتسمى:",
      points: 1,
      options: [
        { id: "o1", text: "Cutting on Action", correct: true },
        { id: "o2", text: "Jump Cut", correct: false },
        { id: "o3", text: "Cross Dissolve", correct: false },
        { id: "o4", text: "Freeze Frame", correct: false }
      ]
    },
    {
      id: "s4_q2",
      type: "direct",
      prompt: "واش هو الزر (Shortcut) لي تستعملو باش تحط Marker على الإيقاع (Beat) تاع الموسيقى في التايملاين وأنت تسمع في التراك؟",
      points: 1,
      acceptedAnswers: ["M", "m"]
    },
    {
      id: "s4_q3",
      type: "mcq",
      prompt: "الـ B-Roll في الفيديو واش هو الدور الأساسي تاعه؟",
      points: 1,
      options: [
        { id: "o1", text: "لقطات توضيحية وثانوية نحطوها فوق كلام المتحدث باش تدعم القصة بصرياً وتكسر الملل", correct: true },
        { id: "o2", text: "لقطات فاشلة صورتها بالغالط لازم تمسحها", correct: false },
        { id: "o3", text: "مؤثر صوتي نزيدوه في أول الفيديو برك", correct: false },
        { id: "o4", text: "شاشة سوداء نكتبو فيها أسماء الممثلين فالأخير", correct: false }
      ]
    },
    {
      id: "s4_q4",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "الـ Match Cut هو ربط لقطتين مختلفتين تماماً عن طريق تشابه في الشكل، الحركة، أو اللون بين نهاية اللقطة الأولى وبداية الثانية.",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s4_q5",
      type: "mcq",
      prompt: "وقتاش يكون الـ Jump Cut خيار مونتاج ممتاز ومقصود فنياً؟",
      points: 1,
      options: [
        { id: "o1", text: "كي نحبو نبينو مرور الوقت بسرعة أو نزيدو التوتر والطاقة والسرعة فالمشهد", correct: true },
        { id: "o2", text: "كي نكونو حابين نخدمو مقابلة تلفزيونية كلاسيكية رسمية", correct: false },
        { id: "o3", text: "كي نكونو نسيو نخفيو القطع وما نخليوش المتفرج يفيق بيه", correct: false },
        { id: "o4", text: "فقط كي نكونو نصورو أفلام وثائقية تاريخية هادئة", correct: false }
      ]
    },
    {
      id: "s4_q6",
      type: "fillgap",
      prompt: "أكمل الجملة بالمصطلح المناسب:",
      gapTemplate: "أول 3 إلى 5 ثواني من الفيديو لي هدفها تجلب انتباه المشاهد وما تخليهش يسكرولي تتسمى الـ ___.",
      gapAnswer: "Hook",
      points: 1
    },
    {
      id: "s4_q7",
      type: "timed_mcq",
      prompt: "كي يكون المقطع الموسيقي سريع وحماسي، الإيقاع تاع التقطيع (Pacing) في الغالب يكون:",
      timeLimitSec: 10,
      points: 1,
      options: [
        { id: "o1", text: "سريع مع لقطات قصيرة تتغير مع الـ Beats", correct: true },
        { id: "o2", text: "بطيء بزاف مع لقطات تقعد دقيقة كاملة ثابتة", correct: false },
        { id: "o3", text: "ما عندوش حتى علاقة بالموسيقى", correct: false },
        { id: "o4", text: "صامت بلا تقطيع إطلاقاً", correct: false }
      ]
    },
    {
      id: "s4_q8",
      type: "sequence",
      prompt: "رتب الهيكل الكلاسيكي للقصة الفعالة في فيديوهات صناعة المحتوى:",
      points: 1,
      sequenceItems: [
        "الخطاف البصري أو الصوتي (Hook) لجذب المشاهد فالثواني الأولى",
        "طرح الموضوع وإعطاء السياق الأساسي (Introduction & Context)",
        "تطوير الأحداث والمعلومات الأساسية مع لقطات B-Roll داعمة (Value & Build-up)",
        "ذروة القصة والخلاصة مع دعوة واضحة للتفاعل (Climax & Call to Action)"
      ]
    },
    {
      id: "s4_q9",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "التقطيع على الإيقاع (Beat Editing) معناه لازم بالضرورة تقطع مع كل ضربة طبل بلا حتى تنويع حتى يولي الفيديو ممل ورتيب.",
      trueFalseAnswer: false,
      points: 1
    },
    {
      id: "s4_q10",
      type: "match",
      prompt: "طابق كل مفهوم سردي مع التعريف تاعه:",
      points: 1,
      matchPairs: [
        { id: "p1", left: "A-Roll", right: "المشهد الرئيسي لي فيه المتحدث أو القصة الأساسية" },
        { id: "p2", left: "B-Roll", right: "لقطات تكميلية توضح وتدعم الكلام بصرياً" },
        { id: "p3", left: "Pacing", right: "سرعة وتدفق الانتقال بين اللقطات فالمشهد" },
        { id: "p4", left: "Hook", right: "جملة أو لقطة قوية فالأول تشد انتباه المتفرج" }
      ]
    }
  ]
};

/* ==========================================================================
   SESSION 5: Masking & Compositing
   الحصة 5: الماسكينغ والدمج البصري
   ========================================================================== */
export const SESSION_5_QUIZ: CourseQuiz = {
  id: "quiz_session_5",
  title: "Session 5 Check — Masking & Compositing (الماسكينغ والدمج البصري)",
  description: "اختبار مهارات الـ Masking، الـ Pen Tool، الـ Feathering، الـ Ultra Key (Chroma)، والـ Blend Modes.",
  sessionId: 5,
  status: "published",
  questions: [
    {
      id: "s5_q1",
      type: "mcq",
      prompt: "واش هي الوظيفة الأساسية لخيار Mask Feather في لوحة Effect Controls؟",
      points: 1,
      options: [
        { id: "o1", text: "تنعيم وترطيب حواف الماسك باش يندمج المشهد وما تبانش الحواف مقصوصة بحدة", correct: true },
        { id: "o2", text: "تكبير حجم الفيديو بـ 200%", correct: false },
        { id: "o3", text: "تغيير لون الماسك للأخضر", correct: false },
        { id: "o4", text: "مسح الصوت المرافق للفيديو", correct: false }
      ]
    },
    {
      id: "s5_q2",
      type: "mcq",
      prompt: "أحسن وأقوى تأثير في Premiere Pro لنزع الكروما الخضراء أو الزرقاء (Green Screen) بنقاوة هو:",
      points: 1,
      options: [
        { id: "o1", text: "Ultra Key", correct: true },
        { id: "o2", text: "Color Balance", correct: false },
        { id: "o3", text: "Lens Distortion", correct: false },
        { id: "o4", text: "Gaussian Blur", correct: false }
      ]
    },
    {
      id: "s5_q3",
      type: "direct",
      prompt: "واش هو الخيار لي تفعله فـ Mask باش تعكس التحديد (يولي لي داخل الماسك مخفي ولي براه ظاهر)؟",
      points: 1,
      acceptedAnswers: ["Inverted", "invert", "inverted"]
    },
    {
      id: "s5_q4",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "الـ Blend Mode من نوع 'Screen' يخفي الألوان الداكنة والسوداء ويخلي غير الضوء والألوان الفاتحة باينة في الفيديو.",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s5_q5",
      type: "mcq",
      prompt: "الـ Blend Mode من نوع 'Multiply' واش يدير للـ Layer كي تطبقه؟",
      points: 1,
      options: [
        { id: "o1", text: "يخفي الألوان البيضاء والفاتحة ويخلي غير الألوان الغامقة والظلال باينة", correct: true },
        { id: "o2", text: "يعكس ألوان الصورة كيما النيغاتيف", correct: false },
        { id: "o3", text: "يقلب الفيديو من اليمين لليسار", correct: false },
        { id: "o4", text: "يزيد السرعة تاع اللقطة للضعف", correct: false }
      ]
    },
    {
      id: "s5_q6",
      type: "fillgap",
      prompt: "أكمل الجملة بالأداة المناسبة:",
      gapTemplate: "الأداة لي نستعملوها باش نرسمو ماسك حر ومخصص بأشكال منحنية ودقيقة هي أداة الـ ___ Tool.",
      gapAnswer: "Pen",
      points: 1
    },
    {
      id: "s5_q7",
      type: "timed_mcq",
      prompt: "كي تكون تحرك الماسك مع شخصية تمشي في الفيديو فريم باي فريم، واش تسمى هاذ العملية؟",
      timeLimitSec: 10,
      points: 1,
      options: [
        { id: "o1", text: "Mask Tracking / Rotoscoping", correct: true },
        { id: "o2", text: "Color Balancing", correct: false },
        { id: "o3", text: "Audio Ducking", correct: false },
        { id: "o4", text: "Speed Ramping", correct: false }
      ]
    },
    {
      id: "s5_q8",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "كي نخدمو بـ Ultra Key ونلقاو حواف خضراء طالعة على حوايج الشخصية، نقدرو نصلحوها بخاصية Spill Suppression.",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s5_q9",
      type: "sequence",
      prompt: "رتب خطوات عزل الكروما الخضراء (Green Screen) بطريقة احترافية:",
      points: 1,
      sequenceItems: [
        "نطبق تأثير Ultra Key على لقطة الكروما في التايملاين",
        "نستعمل القطارة (Key Color Eyedropper) ونخير درجة الأخضر القريبة من وجه الشخصية",
        "نبدل العرض إلى Alpha Channel باش نتاكدو باللي الشخصية ولات بيضاء والخلفية سوداء تماماً",
        "نعدل Matte Cleanup و Spill Suppression لنزع الشوائب والحواف الخضراء المتبقية"
      ]
    },
    {
      id: "s5_q10",
      type: "match",
      prompt: "طابق كل إعداد تاع ماسك مع الوظيفة تاعه:",
      points: 1,
      matchPairs: [
        { id: "p1", left: "Mask Path", right: "تفعيل الـ Keyframes لتتبع حركة الماسك عبر الزمن" },
        { id: "p2", left: "Mask Feather", right: "تنعيم وتدريج حواف الماسك باش ما يبانش مقصوص حاد" },
        { id: "p3", left: "Mask Opacity", right: "تحديد درجة الشفافية تاع المنطقة المحددة" },
        { id: "p4", left: "Mask Expansion", right: "توسيع أو تضييق مساحة الماسك بعد رسمه" }
      ]
    }
  ]
};

/* ==========================================================================
   SESSION 6: Animations & Transitions
   الحصة 6: التحريك والانتقالات الاحترافية
   ========================================================================== */
export const SESSION_6_QUIZ: CourseQuiz = {
  id: "quiz_session_6",
  title: "Session 6 Check — Animations & Transitions (التحريك والانتقالات الاحترافية)",
  description: "اختبار مهارات الـ Keyframes، الـ Ease In/Out، الـ Speed Ramping (Time Remapping)، الـ Optical Flow والـ Motion Blur.",
  sessionId: 6,
  status: "published",
  questions: [
    {
      id: "s6_q1",
      type: "mcq",
      prompt: "باش الحركة تاع الـ Keyframes تبان طبيعية وسلسة ومش روبوتية وجافة، واش نبدلو نوع الـ Keyframe من Linear إلى:",
      points: 1,
      options: [
        { id: "o1", text: "Bezier أو Ease In / Ease Out", correct: true },
        { id: "o2", text: "Hold Keyframe", correct: false },
        { id: "o3", text: "Static Frame", correct: false },
        { id: "o4", text: "Linear Keyframe", correct: false }
      ]
    },
    {
      id: "s6_q2",
      type: "mcq",
      prompt: "كي نبطؤو لقطة بزاف (مثلا رديناها 30% Slow Motion) واللقطة الأصلية مصورة بـ 24fps برك، وشمن خيار Time Interpolation نختارو باش Premiere يصنع فريمات بيناتهم والحركة السريعة تبان طبيعية وما تقطعش؟",
      points: 1,
      options: [
        { id: "o1", text: "Optical Flow", correct: true },
        { id: "o2", text: "Frame Sampling", correct: false },
        { id: "o3", text: "Frame Blending", correct: false },
        { id: "o4", text: "Nearest Neighbor", correct: false }
      ]
    },
    {
      id: "s6_q3",
      type: "direct",
      prompt: "واش هي الأداة في Premiere Pro لي نخدمو بيها Speed Ramp (تسريع وتبطيء اللقطة بسلاسة وسط المشهد)؟",
      points: 1,
      acceptedAnswers: ["Time Remapping", "time remapping", "Time remapping", "speed ramp", "Speed Ramp"]
    },
    {
      id: "s6_q4",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "الـ Whip Pan Transition (انتقال السحب السريع) يحتاج ديما Motion Blur قوي ومؤثر صوتي Whoosh باش يبان واقعي ومقنع للعين.",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s6_q5",
      type: "mcq",
      prompt: "في تسريع وتبطيء الفيديو، واش هو الفرق بين Ease In و Ease Out في حركة الـ Keyframe؟",
      points: 1,
      options: [
        { id: "o1", text: "Ease Out يبدا الحركة بتسارع تدريجي، و Ease In يبطئ الحركة تدريجياً قبل ما تحبس", correct: true },
        { id: "o2", text: "Ease In يسرع الفيديو لـ 500% و Ease Out يوقف الفيديو تماماً", correct: false },
        { id: "o3", text: "ما كاين حتى فرق بيناتهم هما نفس الحاجة", correct: false },
        { id: "o4", text: "Ease In يخدم غير مع ملفات الصوت برك", correct: false }
      ]
    },
    {
      id: "s6_q6",
      type: "fillgap",
      prompt: "أكمل الجملة بالتأثير المناسب:",
      gapTemplate: "كي نحبو نديرو Zoom Transition احترافي باستعمال Adjustment Layer، التأثير المشهور لي نطبقوه هو تأثير الـ ___ (موجود في Video Effects > Distort).",
      gapAnswer: "Transform",
      points: 1
    },
    {
      id: "s6_q7",
      type: "timed_mcq",
      prompt: "كي نلغيو تفعيل 'Use Composition's Shutter Angle' في تأثير Transform ونطلعو Shutter Angle لـ 180 أو 360، واش يزيد للتحريك؟",
      timeLimitSec: 10,
      points: 1,
      options: [
        { id: "o1", text: "يزيد ضبابية الحركة (Motion Blur) الاحترافية للأنيميشن", correct: true },
        { id: "o2", text: "يرد الفيديو أبيض وأسود", correct: false },
        { id: "o3", text: "ينحي الصوت من اللقطة", correct: false },
        { id: "o4", text: "يبدل أبعاد الشاشة لـ 4:3", correct: false }
      ]
    },
    {
      id: "s6_q8",
      type: "sequence",
      prompt: "رتب خطوات صنع Speed Ramp سلس بين مقطعين في نفس اللقطة:",
      points: 1,
      sequenceItems: [
        "نكليكي باليمين على زر Fx في الكليب ونخير Time Remapping > Speed",
        "نحط Keyframe في النقطة لي حاب يبدا فيها التسريع بـ Ctrl + Click",
        "نرفع خط السرعة فالجزء لي راني حاب نسرعه (مثلا 400%)",
        "نفصل الـ Keyframe على زوج ونجبد المقبض (Handle) باش الانتقال بين السرعتين يجي منحنى سلس"
      ]
    },
    {
      id: "s6_q9",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "الـ Hold Keyframe يخلي القيمة ثابتة تماماً وماتتبدلش حتى يوصل مؤشر الوقت للـ Keyframe التالي فتقفز القيمة ضربة وحدة.",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s6_q10",
      type: "match",
      prompt: "طابق كل تقنية انتقال مع المميزات تاعها:",
      points: 1,
      matchPairs: [
        { id: "p1", left: "Whip Pan", right: "حركة كاميرا أفقية سريعة مع بلور تخفي نقطة القطع" },
        { id: "p2", left: "Zoom In/Out", right: "تقريب أو تبعيد بصري سريع يربط بين مشهدين" },
        { id: "p3", left: "Speed Ramp", right: "تغيير ديناميكي في سرعة الفيديو بين بطيء وسريع" },
        { id: "p4", left: "Match Cut", right: "ربط لقطتين بحركة أو شكل متشابه بين المشهدين" }
      ]
    }
  ]
};

/* ==========================================================================
   SESSION 7: After Effects for Video Editors
   الحصة 7: الأفتر إفكتس لمحرري الفيديو
   ========================================================================== */
export const SESSION_7_QUIZ: CourseQuiz = {
  id: "quiz_session_7",
  title: "Session 7 Check — After Effects for Video Editors (أفتر إفكتس لمحرري الفيديو)",
  description: "اختبار مهارات الربط بـ Dynamic Link، الـ Null Objects، الـ Motion Tracking، والـ Graph Editor والـ Pre-compose.",
  sessionId: 7,
  status: "published",
  questions: [
    {
      id: "s7_q1",
      type: "mcq",
      prompt: "علاش لازم نتعلمو نربطو بين Premiere Pro و After Effects باستعمال الـ Dynamic Link؟",
      points: 1,
      options: [
        { id: "o1", text: "باش أي تعديل نديروه في After Effects يخرج أوتوماتيكياً فـ Premiere بلا ما نحتاجو نديرو Export ورندر كل دقيقة", correct: true },
        { id: "o2", text: "باش نصغرو حجم الرام في البيسي برك", correct: false },
        { id: "o3", text: "لأن Premiere Pro ما يقدرش يقرا ملفات الفيديو العادية", correct: false },
        { id: "o4", text: "باش نحولو الفيديو لصيغة MP3", correct: false }
      ]
    },
    {
      id: "s7_q2",
      type: "mcq",
      prompt: "واش هي الفايدة من إنشاء Null Object في مشروع After Effects؟",
      points: 1,
      options: [
        { id: "o1", text: "يخدم كعنصر تحكم غير مرئي نربطو بيه ليرات أخرى (Parenting) باش نحركوهم كامل مع بعض بسهولة", correct: true },
        { id: "o2", text: "يزيد إضاءة المشهد بنسبة 50%", correct: false },
        { id: "o3", text: "يسجل الصوت المباشر من المايكروفون", correct: false },
        { id: "o4", text: "يمسح كل الليرات لي تحتو أوتوماتيكياً", correct: false }
      ]
    },
    {
      id: "s7_q3",
      type: "direct",
      prompt: "واش هو الاختصار في After Effects لتطبيق Ease Ease على الـ Keyframes المحددة باش تولي الحركة مرنة؟",
      points: 1,
      acceptedAnswers: ["F9", "f9"]
    },
    {
      id: "s7_q4",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "الـ Motion Tracking في After Effects يخليك تتبع حركة عنصر في الفيديو (كيما يد شخصية أو سيارة) وتربط نص أو لوغو مع نفس المسار الحركي.",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s7_q5",
      type: "direct",
      prompt: "واش هو الاختصار لي يخليك تجمع مجموعة ليرات في Pre-composition واحدة داخل After Effects؟",
      points: 1,
      acceptedAnswers: ["Ctrl+Shift+C", "Ctrl + Shift + C", "Cmd+Shift+C", "Cmd + Shift + C", "ctrl+shift+c", "cmd+shift+c"]
    },
    {
      id: "s7_q6",
      type: "fillgap",
      prompt: "أكمل الجملة بالأداة المناسبة:",
      gapTemplate: "المكان في After Effects لي يخليك تشوف منحنى السرعة (Speed Graph) وتعدل تسارع وتباطؤ الأنيميشن بدقة يدوية يتسمى الـ ___ Editor.",
      gapAnswer: "Graph",
      points: 1
    },
    {
      id: "s7_q7",
      type: "timed_mcq",
      prompt: "واش هو الزر (Shortcut) لي يظهر لك غير الـ Keyframes لي خدمتهم في اللير المحدد داخل After Effects؟",
      timeLimitSec: 10,
      points: 1,
      options: [
        { id: "o1", text: "U", correct: true },
        { id: "o2", text: "P", correct: false },
        { id: "o3", text: "S", correct: false },
        { id: "o4", text: "T", correct: false }
      ]
    },
    {
      id: "s7_q8",
      type: "mcq",
      prompt: "كي نحبو نديرو Export لفيديو بخلفية شفافة (Transparent Background) من After Effects، واشمن Channels نخيرو؟",
      points: 1,
      options: [
        { id: "o1", text: "RGB + Alpha", correct: true },
        { id: "o2", text: "RGB برك", correct: false },
        { id: "o3", text: "Alpha برك", correct: false },
        { id: "o4", text: "Grayscale", correct: false }
      ]
    },
    {
      id: "s7_q9",
      type: "sequence",
      prompt: "رتب خطوات تتبع حركة نص فوق كائن متحرك (Motion Tracking) في After Effects:",
      points: 1,
      sequenceItems: [
        "نفتح لوحة Tracker ونضغط على Track Motion فوق فيديو الخلفية",
        "نحط مربع الـ Track Point فوق نقطة فيها تباين عالي وواضحة فالحركة",
        "نضغط Analyze Forward ونستناو البرنامج يحلل الحركة فريم بفريم",
        "ننشئ Null Object ونديرو Edit Target ونطبق Apply (X and Y)، ثم نربط اللوغو بالـ Null"
      ]
    },
    {
      id: "s7_q10",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "الـ Pick Whip (علامة الحلزون في لوحة الليرات) نجبدوها بالماوس باش نربطو لير بـ Parent لير آخر.",
      trueFalseAnswer: true,
      points: 1
    }
  ]
};

/* ==========================================================================
   SESSION 8: Color Correction & Grading
   الحصة 8: تصحيح وتدريج الألوان
   ========================================================================== */
export const SESSION_8_QUIZ: CourseQuiz = {
  id: "quiz_session_8",
  title: "Session 8 Check — Color Correction & Grading (تصحيح وتدريج الألوان)",
  description: "اختبار مهارات تصحيح الألوان (Primary & Secondary)، قراءة الـ Lumetri Scopes، الـ White Balance، والـ LUTs.",
  sessionId: 8,
  status: "published",
  questions: [
    {
      id: "s8_q1",
      type: "mcq",
      prompt: "واش هو الفرق الأساسي بين Color Correction و Color Grading؟",
      points: 1,
      options: [
        { id: "o1", text: "Correction نصلحو بيه التعريض والوايت بالانس باش يبان المشهد طبيعي ونقي، و Grading هو اللمسة الفنية لي تعطي الستيل والمود السينمائي", correct: true },
        { id: "o2", text: "Correction يخدم غير مع الأبيض والأسود برك، و Grading يخدم مع الألوان", correct: false },
        { id: "o3", text: "ما كاين حتى فرق، هما نفس المعنى بنفس الأدوات", correct: false },
        { id: "o4", text: "Correction يديروه فالتصوير و Grading يديروه فالمونتاج", correct: false }
      ]
    },
    {
      id: "s8_q2",
      type: "mcq",
      prompt: "باش نتاكدو باللي لون بشرة الإنسان (Skin Tones) راهو طبيعي وموزون ومايلش للخضورية ولا الحمرة بزاف، وشمن Scope نستعملو؟",
      points: 1,
      options: [
        { id: "o1", text: "Vectorscope YUV (خط الـ Skin Tone Line)", correct: true },
        { id: "o2", text: "Audio Meters", correct: false },
        { id: "o3", text: "Histogram برك", correct: false },
        { id: "o4", text: "Timecode Reader", correct: false }
      ]
    },
    {
      id: "s8_q3",
      type: "mcq",
      prompt: "الـ Waveform Monitor فواش يعاون المونتير بالتحديد؟",
      points: 1,
      options: [
        { id: "o1", text: "يقرا شدة الإضاءة (Luminance) من 0 (الأسود التام) لـ 100 (الأبيض التام) باش نتفاداو حرق الصورة أو سحق الظلال", correct: true },
        { id: "o2", text: "يحسب سرعة النت لتحميل الفيديوهات", correct: false },
        { id: "o3", text: "يعدل مستوى الصوت أوتوماتيكياً", correct: false },
        { id: "o4", text: "يقطع اللقطات على الإيقاع", correct: false }
      ]
    },
    {
      id: "s8_q4",
      type: "direct",
      prompt: "واش نسميو الملف الرياضي لي يحول ألوان وفلات الصورة إلى مظهر سينمائي محدد مسبقاً بضغطة وحدة؟ (اكتب الاختصار بالحروف اللاتينية)",
      points: 1,
      acceptedAnswers: ["LUT", "lut", "Lut", "Look Up Table", "Look-Up Table"]
    },
    {
      id: "s8_q5",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "الـ White Balance نعدلوه باش نخليو الألوان البيضاء والرمادية في المشهد تخرج حيادية بلا ما تكون مايلة للزرقة (باردة بزاف) ولا للصفورية (سخونة بزاف).",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s8_q6",
      type: "fillgap",
      prompt: "أكمل الجملة بالأداة المناسبة في Lumetri Color:",
      gapTemplate: "الأداة في Lumetri Color لي تخليك تعزل لون معين وتعدلو وحدو (مثلا تبدل غير لون التيشيرت ولا السماء) هي الـ ___ Secondary.",
      gapAnswer: "HSL",
      points: 1
    },
    {
      id: "s8_q7",
      type: "timed_mcq",
      prompt: "الـ Teal and Orange Look المشهور فالسينما مبني على واش؟",
      timeLimitSec: 10,
      points: 1,
      options: [
        { id: "o1", text: "الألوان المتكاملة (Complementary Colors): برتقالي دافئ للبشرة مع أزرق مخضر بارد للظلال والخلفية", correct: true },
        { id: "o2", text: "وضع فلتر أصفر فوق كامل الشاشة", correct: false },
        { id: "o3", text: "مسح اللون الأحمر من الكاميرا", correct: false },
        { id: "o4", text: "رفع الإضاءة لـ 200%", correct: false }
      ]
    },
    {
      id: "s8_q8",
      type: "sequence",
      prompt: "رتب خطوات تلوين المشهد بالطريقة الصحيحة والمنطقية:",
      points: 1,
      sequenceItems: [
        "Primary Correction: ضبط التعريض (Exposure)، التباين، والـ White Balance",
        "Shot Matching: توحيد درجات الإضاءة والألوان بين مختلف لقطات المشهد",
        "Secondary Grading: عزل وتعديل عناصر محددة بـ HSL أو Masking (لون البشرة، السماء)",
        "Creative Look / LUT: تطبيق اللمسة الفنية العامة والمود السينمائي للعمل"
      ]
    },
    {
      id: "s8_q9",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "كي تكون الصورة محروقة (Overexposed) والإضاءة ضاربة فوق 100 في الـ Waveform، نقدرو نرجعو تفاصيل السحاب البيضاء 100% حتى لو تصور الفيديو بـ 8-bit عادي.",
      trueFalseAnswer: false,
      points: 1
    },
    {
      id: "s8_q10",
      type: "match",
      prompt: "طابق كل أداة في Lumetri Color مع خدمتها:",
      points: 1,
      matchPairs: [
        { id: "p1", left: "Basic Correction", right: "تعديل الـ Exposure والـ Temperature والـ Tint" },
        { id: "p2", left: "Curves (RGB)", right: "التحكم الدقيق في التباين ومنحنيات الألوان" },
        { id: "p3", left: "Color Wheels & Match", right: "تلوين الظلال (Shadows) والـ Midtones والـ Highlights" },
        { id: "p4", left: "HSL Secondary", right: "عزل وتعديل مجال لوني معين بدقة" }
      ]
    }
  ]
};

/* ==========================================================================
   SESSION 9: Videomaker Mentality
   الحصة 9: عقلية صانع الفيديو الاحترافي
   ========================================================================== */
export const SESSION_9_QUIZ: CourseQuiz = {
  id: "quiz_session_9",
  title: "Session 9 Check — Videomaker Mentality (عقلية صانع الفيديو الاحترافي)",
  description: "اختبار عقلية المونتير المحترف، تنظيم المشاريع، الـ Proxy Workflow، قاعدة 3-2-1 للنسخ الاحتياطي، والتعامل مع الملاحظات.",
  sessionId: 9,
  status: "published",
  questions: [
    {
      id: "s9_q1",
      type: "mcq",
      prompt: "المونتير المحترف كي يبدا أي مشروع جديد، واش هي أول خطوة يديرها قبل ما يفتح البرنامج ويبدا المونتاج؟",
      points: 1,
      options: [
        { id: "o1", text: "ينظم ملفات المشروع في الـ Hard Drive بفولدرات مرتبة وواضحة (Footage, Audio, Graphics, Exports)", correct: true },
        { id: "o2", text: "يرمي كامل اللقطات في الديسكتوب ويبدا يقطع عشوائياً", correct: false },
        { id: "o3", text: "يدير Export للفيديو مباشرة", correct: false },
        { id: "o4", text: "يخدم كامل المشروع بلا ما يدير Save", correct: false }
      ]
    },
    {
      id: "s9_q2",
      type: "mcq",
      prompt: "واش هي قاعدة النسخ الاحتياطي المشهورة 3-2-1 لي تحمي خدمتك ومشاريعك من الضياع؟",
      points: 1,
      options: [
        { id: "o1", text: "3 نسخ من ملفاتك، على وسيطين تخزين مختلفين، مع نسخة وحدة محفوظة خارج المكان (Off-site / Cloud)", correct: true },
        { id: "o2", text: "3 مشاريع في دقيقة وحدة مع 2 كليون", correct: false },
        { id: "o3", text: "تخدم بـ 3 شاشات وكيبوردين وفأرة وحدة", correct: false },
        { id: "o4", text: "تعاود الرندر 3 مرات متتالية", correct: false }
      ]
    },
    {
      id: "s9_q3",
      type: "mcq",
      prompt: "الـ Proxy Workflow علاش نستعملوه فالمونتاج؟",
      points: 1,
      options: [
        { id: "o1", text: "باش نخدمو بملفات فيديو خفيفة الدقة تسهل المونتاج وما تتقّلش البيسي، ونرجعو للأصلية وقت الـ Export", correct: true },
        { id: "o2", text: "باش نزيدو حجم ملفات الفيديو للضعف", correct: false },
        { id: "o3", text: "باش ننقصو جودة العمل النهائي عمداً", correct: false },
        { id: "o4", text: "لأن Premiere ما يقدرش يقرا ملفات 4K إطلاقاً", correct: false }
      ]
    },
    {
      id: "s9_q4",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "المونتير الناجح يقيم احترافيته بعدد المؤثرات والانتقالات المبالغ فيها لي حطهم، مش بقدرته على توصيل مشاعر وقصة الفيديو للمشاهد.",
      trueFalseAnswer: false,
      points: 1
    },
    {
      id: "s9_q5",
      type: "mcq",
      prompt: "كي يطلب منك الكليون تعديلات وتشوف بلي بعض الملاحظات ماشي فصالح العمل، كيفاش تتصرف بعقلية احترافية؟",
      points: 1,
      options: [
        { id: "o1", text: "تفهم الهدف التجاري للكليون، تشرحله وجهة نظرك الفنية باحترام وبراهين، وتقترح بديل يخدم مصلحة الفيديو", correct: true },
        { id: "o2", text: "تتعارك معاه وتبلوكيه وتمسح المشروع كامل", correct: false },
        { id: "o3", text: "تدير التعديل بلا ما تفهم وتخرج خدمة عيانة علاجال تتهنى منو برك", correct: false },
        { id: "o4", text: "ترفض تهدر معاه نهائياً", correct: false }
      ]
    },
    {
      id: "s9_q6",
      type: "fillgap",
      prompt: "أكمل المقولة الشهيرة في عالم التحرير:",
      gapTemplate: "القدرة على اتخاذ قرارات التقطيع وحذف لقطات تعبت عليها لأنها ما تخدمش القصة تتسمى في عالم المونتاج 'Kill Your ___'.",
      gapAnswer: "Darlings",
      points: 1
    },
    {
      id: "s9_q7",
      type: "timed_mcq",
      prompt: "أما وحدة من هادو تعتبر من أكبر الأخطاء لي تدمر سمعة المونتير فالسوق؟",
      timeLimitSec: 10,
      points: 1,
      options: [
        { id: "o1", text: "عدم احترام مواعيد التسليم (Deadlines) والغياب عن التواصل مع العميل", correct: true },
        { id: "o2", text: "تنظيم الفولدرات وتسمية اللقطات بدقة", correct: false },
        { id: "o3", text: "عمل نسخ احتياطية للمشاريع بانتظام", correct: false },
        { id: "o4", text: "تعلم تقنيات وأدوات جديدة باستمرار", correct: false }
      ]
    },
    {
      id: "s9_q8",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "حفظ المشروع بـ Auto-Save كل 5 إلى 10 دقائق واستعمال اختصار Ctrl+S بصفة مستمرة يضمن أنك ما تفقدش ساعات خدمة إذا طفى الضوء أو تبلوكا البرنامج.",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s9_q9",
      type: "sequence",
      prompt: "رتب خطوات سير العمل (Workflow) الصحيح لإنتاج فيديو من الاستلام حتى التسليم:",
      points: 1,
      sequenceItems: [
        "تنظيم المواد وفولدرات المشروع وعمل الـ Proxies إذا لزم الأمر",
        "بناء الـ Rough Cut وتجميع الهيكل الأساسي للقصة",
        "التنقيح والتقطيع الدقيق (Fine Cut) وضبط التوقيت والإيقاع",
        "إضافة الصوتيات، المؤثرات البصرية، تصحيح الألوان، والـ Export النهائي"
      ]
    },
    {
      id: "s9_q10",
      type: "match",
      prompt: "طابق كل مفهوم عمل مع الهدف تاعه:",
      points: 1,
      matchPairs: [
        { id: "p1", left: "Proxy Editing", right: "تسهيل وسرعة المونتاج على أجهزة الكمبيوتر المتوسطة" },
        { id: "p2", left: "Rough Cut", right: "المسودة الأولى لترتيب مشاهد القصة بدون مؤثرات نهائية" },
        { id: "p3", left: "Feedback Loop", right: "جلسات مراجعة ملاحظات العميل لتحسين النسخة" },
        { id: "p4", left: "3-2-1 Backup", right: "حماية بيانات المشروع من التلف أو الضياع المفاجئ" }
      ]
    }
  ]
};

/* ==========================================================================
   SESSION 10: Career & Real World
   الحصة 10: سوق العمل ومسار العمل الحر
   ========================================================================== */
export const SESSION_10_QUIZ: CourseQuiz = {
  id: "quiz_session_10",
  title: "Session 10 Check — Career & Real World (سوق العمل ومسار العمل الحر)",
  description: "اختبار مهارات العمل الحر (Freelancing)، بناء البورتفوليو، تسعير المشاريع، سياسة التعديلات، ومواصفات التصدير للنشر.",
  sessionId: 10,
  status: "published",
  questions: [
    {
      id: "s10_q1",
      type: "mcq",
      prompt: "أهم حاجة تركز عليها كي تكون تصنع في الـ Showreel (البورتفوليو الفيديوي) تاعك هي:",
      points: 1,
      options: [
        { id: "o1", text: "تحط أقوى وأفضل لقطاتك في أول 15 إلى 30 ثانية مع ريتم قوي وبلا حشو ولا لقطات ضعيفة", correct: true },
        { id: "o2", text: "تحط كامل الأعمال لي درتها فـ 5 سنين حتى يولي طول الفيديو ساعة", correct: false },
        { id: "o3", text: "تستعمل موسيقى هادئة تنعس المتفرج", correct: false },
        { id: "o4", text: "ما تحطش حتى وسيلة تواصل في الأخير", correct: false }
      ]
    },
    {
      id: "s10_q2",
      type: "mcq",
      prompt: "باش تحمي روحك من الـ Scope Creep (العميل لي يطلب تعديلات لا نهائية خارج الاتفاق الأولي)، واش لازم تحدد فالعقد مسبقاً؟",
      points: 1,
      options: [
        { id: "o1", text: "تحدد بدقة عدد جولات التعديل المشمولة فالسعر (مثلا جولتين مراجعة) وأي تعديل إضافي يكون بفاتورة منفصلة", correct: true },
        { id: "o2", text: "توافق على أي طلب مجاناً مهما كان كبير", correct: false },
        { id: "o3", text: "ما تدير حتى اتفاق مكتوب وتعتمد على النوايا برك", correct: false },
        { id: "o4", text: "ترسل الفيديو النهائي بلا ما تخليه يشوف حتى مسودة", correct: false }
      ]
    },
    {
      id: "s10_q3",
      type: "mcq",
      prompt: "المقاس والـ Resolution المناسب لفيديوهات منصات Instagram Reels و TikTok و YouTube Shorts هو:",
      points: 1,
      options: [
        { id: "o1", text: "1080x1920 (Aspect Ratio 9:16 عمودي)", correct: true },
        { id: "o2", text: "1920x1080 (Aspect Ratio 16:9 أفقي)", correct: false },
        { id: "o3", text: "1280x720 (Aspect Ratio 4:3)", correct: false },
        { id: "o4", text: "640x360", correct: false }
      ]
    },
    {
      id: "s10_q4",
      type: "direct",
      prompt: "واش نسميو النسخة التصديرية النهائية بأعلى جودة ممكنة لي يحتفظ بيها صانع المحتوى أو نسلموها للتلفزيون والسينما؟",
      points: 1,
      acceptedAnswers: ["Master", "master", "Master Export", "master export", "Master copy"]
    },
    {
      id: "s10_q5",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "التسعير على أساس القيمة (Value-Based Pricing) يعتمد على شحال الفيديو راح يدخل أرباح وفوائد للكليون، مش على شحال من ساعة قعدت قدام البيسي برك.",
      trueFalseAnswer: true,
      points: 1
    },
    {
      id: "s10_q6",
      type: "fillgap",
      prompt: "أكمل الجملة بالـ Codec المعتمد عالمياً:",
      gapTemplate: "كي تصدر فيديو للنشر على الويب ومنصات التواصل بجودة ممتازة وحجم معقول، أفضل Codec معتمد عالمياً هو ___.",
      gapAnswer: "H.264",
      points: 1
    },
    {
      id: "s10_q7",
      type: "timed_mcq",
      prompt: "واش هي الصيغة الأكثر توافقاً وشهرة للصوت عند تصدير الفيديو للإنترنت؟",
      timeLimitSec: 10,
      points: 1,
      options: [
        { id: "o1", text: "AAC (Stereo 320 kbps)", correct: true },
        { id: "o2", text: "WAV Mono 8 kHz", correct: false },
        { id: "o3", text: "MIDI", correct: false },
        { id: "o4", text: "FLAC 32-bit", correct: false }
      ]
    },
    {
      id: "s10_q8",
      type: "mcq",
      prompt: "كي تخدم مع كليون جديد أول مرة، واش هي الممارسة الاحترافية بخصوص الدفع؟",
      points: 1,
      options: [
        { id: "o1", text: "طلب دفعة أولى مقدمة (Deposit بنسبة 30% إلى 50%) قبل انطلاق العمل، وتسليم النسخة النهائية بدون ووترمارك بعد استلام باقي المبلغ", correct: true },
        { id: "o2", text: "تسليم كل الملفات المفتوحة كاملة قبل ما يخلص حتى دينار", correct: false },
        { id: "o3", text: "العمل بالمجان دائماً على أمل أنه يخلصك في المستقبل", correct: false },
        { id: "o4", text: "عدم إرسال أي فاتورة أو وصل", correct: false }
      ]
    },
    {
      id: "s10_q9",
      type: "sequence",
      prompt: "رتب خطوات التعامل مع عميل جديد من أول اتصال حتى تسليم العمل:",
      points: 1,
      sequenceItems: [
        "جلسة التعرف والاتفاق على الـ Brief ومخرجات العمل والميزانية والمواعيد",
        "توقيع الاتفاقية واستلام الدفعة الأولى المقدمة (Deposit)",
        "إرسال النسخة الأولى للمراجعة (Review Copy مع Watermark خفيفة) واستلام الملاحظات",
        "تطبيق التعديلات المتفق عليها، استلام باقي المبلغ، وتسليم الـ Master Export النقي"
      ]
    },
    {
      id: "s10_q10",
      type: "truefalse",
      prompt: "صح أو خطأ:",
      trueFalseStatement: "منصة Frame.io مدمجة مباشرة مع Premiere Pro وتسهل على الكليون يحط ملاحظاته وتعديلاته فريم باي فريم مباشرة في التايملاين تاعك.",
      trueFalseAnswer: true,
      points: 1
    }
  ]
};

/* ==========================================================================
   MAP OF ALL 10 SESSIONS QUIZZES
   ========================================================================== */
export const DEFAULT_SESSION_QUIZZES: Record<number, CourseQuiz> = {
  1: SESSION_1_QUIZ,
  2: SESSION_2_QUIZ,
  3: SESSION_3_QUIZ,
  4: SESSION_4_QUIZ,
  5: SESSION_5_QUIZ,
  6: SESSION_6_QUIZ,
  7: SESSION_7_QUIZ,
  8: SESSION_8_QUIZ,
  9: SESSION_9_QUIZ,
  10: SESSION_10_QUIZ
};

export const DEFAULT_QUIZZES_LIST: CourseQuiz[] = [
  SESSION_1_QUIZ,
  SESSION_2_QUIZ,
  SESSION_3_QUIZ,
  SESSION_4_QUIZ,
  SESSION_5_QUIZ,
  SESSION_6_QUIZ,
  SESSION_7_QUIZ,
  SESSION_8_QUIZ,
  SESSION_9_QUIZ,
  SESSION_10_QUIZ
];

// Ready-made content shown directly inside sections (users can add their own).

export const WHISPERS_AR = [
  'لستِ متأخرة، أنتِ في طريقك.', 'التوقف استراحة، وليس نهاية.', 'خطوة صغيرة اليوم أصدق من خطة كبيرة مؤجلة.',
  'كوني لطيفة مع نفسك كما تكونين مع من تحبين.', 'ما فاتكِ أمس لا يُلغي ما تستطيعينه اليوم.', 'الراحة جزء من الإنجاز.',
  'يكفي أن تعودي، العودة نفسها إنجاز.', 'لا تقيسي يومك بما لم يتم، بل بما حاولتِ.', 'قلبكِ يستحق بعض الهدوء الآن.',
  'تنفّسي… أنتِ هنا، وهذا يكفي للبدء.', 'التعثّر يعلّمكِ الطريق، لا يُخرجك منه.', 'اختاري أهم شيء واحد، واتركي الباقي بسلام.',
  'ما تزرعينه بهدوء يكبر بهدوء.', 'لا بأس أن يكون اليوم بسيطًا.', 'امنحي نفسك الإذن بالبدء من جديد.',
  'كل ورقة تكتبينها هي حوار مع نفسك.', 'ما تشعرين به مفهوم، ويستحق أن يُسمع.', 'الثبات الهادئ يتفوّق على الحماس المتقطّع.',
  'أنتِ أكثر من قائمة مهامك.', 'اشكري جسدك على ما حمله عنك اليوم.', 'الامتنان يفتح نوافذ لم تكوني ترينها.',
  'ما كان لكِ سيصلك، فاسعي بطمأنينة.', 'دعي الكمال جانبًا، واختاري التقدم.', 'خففي، فالطريق طويل وجميل.',
  'ابتسامة صغيرة لنفسك في المرآة بداية جيدة.', 'لا تحملي الغد اليوم.', 'من يتوكل على الله فهو حسبه.',
  'فكرة واحدة مكتوبة أخفّ من عشرة في الرأس.', 'يومك لا يحتاج أن يكون مثاليًا ليكون جميلًا.', 'استمعي لتعبك قبل أن يصرخ.',
  'إن مع العسر يسرًا.', 'سجّلي ولو سطرًا واحدًا، فالقليل الدائم كثير.', 'اسألي نفسك: ما الذي أحتاجه الآن فعلًا؟',
  'أنتِ تستحقين الوقت الذي تمنحينه للآخرين.', 'بعض الأيام للبذر، وبعضها للحصاد.', 'صوتكِ الداخلي يستحق أن يكون رفيقًا لا قاضيًا.',
  'كل عودة إلى نفسك تحتسب.', 'لا تقارني فصلك الأول بفصل غيرك العاشر.', 'اجعلي من الهدوء عادة يومية.', 'أنتِ لستِ وحدك في هذا.',
]
export const WHISPERS_FR = [
  'Tu n’es pas en retard, tu es en chemin.', 'Faire une pause n’est pas abandonner.', 'Un petit pas aujourd’hui vaut mieux qu’un grand plan reporté.',
  'Sois douce avec toi-même.', 'Le repos fait partie du progrès.', 'Revenir, c’est déjà réussir.', 'Respire… tu es là, et c’est suffisant pour commencer.',
  'Choisis une seule chose importante, laisse le reste en paix.', 'Ta journée n’a pas besoin d’être parfaite pour être belle.', 'Tu es plus que ta liste de tâches.',
]
export const WHISPERS_EN = [
  'You are not late, you are on your way.', 'A pause is a rest, not an end.', 'A small step today is truer than a big plan put off.',
  'Be as gentle with yourself as you are with those you love.', 'What you missed yesterday doesn’t cancel what you can do today.', 'Rest is part of achievement.',
  'Coming back is enough; the return itself is an achievement.', 'Don’t measure your day by what wasn’t done, but by what you tried.', 'Your heart deserves some calm right now.',
  'Breathe… you are here, and that is enough to begin.', 'Stumbling teaches you the path; it doesn’t take you off it.', 'Choose the one most important thing, and leave the rest in peace.',
  'What you plant calmly grows calmly.', 'It’s fine for today to be simple.', 'Give yourself permission to start again.',
  'Every page you write is a conversation with yourself.', 'What you feel makes sense and deserves to be heard.', 'Quiet steadiness beats on-and-off enthusiasm.',
  'You are more than your to-do list.', 'Thank your body for what it carried for you today.', 'Gratitude opens windows you couldn’t see.',
  'What is meant for you will reach you, so strive with peace.', 'Put perfection aside, and choose progress.', 'Go gently; the road is long and beautiful.',
  'A small smile to yourself in the mirror is a good start.', 'Don’t carry tomorrow today.', 'Whoever relies on Allah, He is enough for them.',
  'One idea written down is lighter than ten in your head.', 'Your day doesn’t need to be perfect to be beautiful.', 'Listen to your tiredness before it shouts.',
  'Indeed, with hardship comes ease.', 'Note even one line; a little that lasts is a lot.', 'Ask yourself: what do I really need right now?',
  'You deserve the time you give to others.', 'Some days are for sowing, some for harvest.', 'Your inner voice deserves to be a companion, not a judge.',
  'Every return to yourself counts.', 'Don’t compare your first chapter with someone else’s tenth.', 'Make calm a daily habit.', 'You are not alone in this.',
]
/** One whisper per day: walks a fixed shuffled order, so no whisper repeats until all have been seen. */
const ORDER: Record<number, number[]> = {}
function order(n: number) {
  if (ORDER[n]) return ORDER[n]
  const a = Array.from({ length: n }, (_, i) => i); let seed = 20261208
  for (let i = n - 1; i > 0; i--) { seed = (seed * 1103515245 + 12345) >>> 0; const j = seed % (i + 1); [a[i], a[j]] = [a[j], a[i]] }
  return (ORDER[n] = a)
}
export function whisperOfDay(date: string, lang: 'ar' | 'fr' | 'en') {
  const list = lang === 'fr' ? WHISPERS_FR : lang === 'en' ? WHISPERS_EN : WHISPERS_AR
  const day = Math.floor(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)) / 86400000)
  const index = order(list.length)[((day % list.length) + list.length) % list.length]
  return { index, text: list[index] }
}

export const FEELINGS = [
  { k: 'calm', e: '😌' }, { k: 'happy', e: '😊' }, { k: 'grateful', e: '🤲' }, { k: 'hopeful', e: '🌱' }, { k: 'loved', e: '🥰' },
  { k: 'proud', e: '🌟' }, { k: 'tired', e: '😮‍💨' }, { k: 'anxious', e: '😟' }, { k: 'sad', e: '😢' }, { k: 'angry', e: '😠' },
  { k: 'overwhelmed', e: '🌊' }, { k: 'lonely', e: '🫥' }, { k: 'confused', e: '😕' }, { k: 'bored', e: '😐' }, { k: 'motivated', e: '🔥' },
  { k: 'peaceful', e: '🕊️' },
]

export const REFLECTION_QUESTIONS_AR = [
  'ما الذي أخذ من طاقتي اليوم؟ وما الذي أعادها؟', 'لو كنت صديقتي، ماذا كنت سأقول لي الآن؟', 'ما الشيء الصغير الذي أفخر به اليوم؟',
  'ما الذي أحتاجه ولم أطلبه؟', 'ما الذي أريد أن أتركه خلفي هذا الأسبوع؟', 'متى شعرت بالسلام آخر مرة؟ ماذا كنت أفعل؟',
  'ما الخطوة الأصغر التي تعيدني إلى نفسي؟', 'ما الذي تعلمته من تعثري الأخير؟',
]

export const PSY_LIBRARY = [
  { id: 'breath', icon: '🌬️', ar: { t: 'تنفّس 4-4-6', b: 'شهيق من الأنف 4 ثوانٍ، احبسي النفس 4 ثوانٍ، زفير بطيء من الفم 6 ثوانٍ. كرري 5 مرات. الزفير الأطول يساعد الجسم على الهدوء.' }, fr: { t: 'Respiration 4-4-6', b: 'Inspire 4 s, retiens 4 s, expire lentement 6 s. Répète 5 fois.' }, en: { t: '4-4-6 breathing', b: 'Breathe in through the nose for 4 seconds, hold for 4, breathe out slowly through the mouth for 6. Repeat 5 times. The longer out-breath helps the body calm down.' } },
  { id: 'name', icon: '🏷️', ar: { t: 'سمّي شعورك', b: 'تسمية الشعور بدقة ("قلق من موعد الغد" بدل "متضايقة") تخفف حدّته وتساعدك على اختيار ما تحتاجينه.' }, fr: { t: 'Nommer l’émotion', b: 'Mettre un mot précis sur ce que tu ressens aide à en réduire l’intensité.' }, en: { t: 'Name your feeling', b: 'Naming the feeling precisely (“worried about tomorrow’s appointment” rather than “upset”) softens it and helps you choose what you need.' } },
  { id: 'ground', icon: '🖐️', ar: { t: 'تمرين 5-4-3-2-1', b: 'لاحظي 5 أشياء ترينها، 4 تلمسينها، 3 تسمعينها، 2 تشمّينها، 1 تتذوقينه. يعيدك إلى اللحظة الحاضرة.' }, fr: { t: 'Exercice 5-4-3-2-1', b: '5 choses que tu vois, 4 que tu touches, 3 que tu entends, 2 que tu sens, 1 que tu goûtes.' }, en: { t: 'The 5-4-3-2-1 exercise', b: 'Notice 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste. It brings you back to the present moment.' } },
  { id: 'write', icon: '✍️', ar: { t: 'الكتابة التعبيرية', b: 'اكتبي 10 دقائق دون توقف أو تصحيح عمّا يشغلك. لا أحد سيقرأ. الهدف التفريغ لا الأسلوب.' }, fr: { t: 'Écriture expressive', b: 'Écris 10 minutes sans t’arrêter ni te corriger.' }, en: { t: 'Expressive writing', b: 'Write for 10 minutes without stopping or correcting about what is on your mind. Nobody will read it. The aim is to let it out, not style.' } },
  { id: 'tiny', icon: '🐾', ar: { t: 'العادة الصغيرة', b: 'اربطي عادة جديدة بعادة قائمة واجعليها صغيرة جدًا: "بعد قهوة الصباح أكتب سطرًا واحدًا".' }, fr: { t: 'Micro-habitude', b: 'Attache une nouvelle habitude à une habitude existante, et rends-la minuscule.' }, en: { t: 'The tiny habit', b: 'Attach a new habit to an existing one and make it very small: “after my morning coffee I write one line”.' } },
  { id: 'return', icon: '🧭', ar: { t: 'العودة بعد الانقطاع', b: 'لا تعوّضي كل ما فات. اختاري خطوة واحدة صغيرة اليوم، وسجليها. العودة تبدأ بخطوة لا بخطة.' }, fr: { t: 'Revenir après une pause', b: 'Ne rattrape pas tout. Choisis un seul petit pas aujourd’hui.' }, en: { t: 'Coming back after a break', b: 'Don’t make up for everything you missed. Choose one small step today and note it. Coming back starts with a step, not a plan.' } },
]
export const LIBRARY_DISCLAIMER = {
  ar: 'محتوى تثقيفي للمساعدة الذاتية، ولا يقدّم تشخيصًا أو علاجًا. عند الضيق الشديد أو المستمر تواصلي مع مختص أو شخص تثقين به.',
  fr: 'Contenu éducatif d’auto-assistance, sans diagnostic ni traitement. En cas de détresse forte ou durable, contacte un professionnel ou une personne de confiance.',
  en: 'Educational self-help content, with no diagnosis or treatment. If distress is strong or lasting, contact a professional or someone you trust.',
}

// House routine templates (one tap → recurring item)
export const HOME_TEMPLATES = [
  { title: 'ترتيب المطبخ', titleFr: 'Ranger la cuisine', titleEn: 'Tidy the kitchen', freq: 'daily', icon: '🍽️' },
  { title: 'غسل الأواني', titleFr: 'Vaisselle', titleEn: 'Washing up', freq: 'daily', icon: '🧽' },
  { title: 'ترتيب السرير', titleFr: 'Faire le lit', titleEn: 'Make the bed', freq: 'daily', icon: '🛏️' },
  { title: 'جولة ترتيب 10 دقائق', titleFr: 'Rangement express 10 min', titleEn: '10-minute tidy-up', freq: 'daily', icon: '⏱️' },
  { title: 'غسيل الملابس', titleFr: 'Lessive', titleEn: 'Laundry', freq: 'weekly', byweekday: [6], icon: '🧺' },
  { title: 'كنس ومسح الأرضيات', titleFr: 'Sols', titleEn: 'Floors', freq: 'weekly', byweekday: [0], icon: '🧹' },
  { title: 'تنظيف الحمّام', titleFr: 'Salle de bain', titleEn: 'Clean the bathroom', freq: 'weekly', byweekday: [3], icon: '🛁' },
  { title: 'تغيير الأغطية', titleFr: 'Changer les draps', titleEn: 'Change the sheets', freq: 'weekly', byweekday: [5], icon: '🧷' },
  { title: 'تنظيف الثلاجة', titleFr: 'Nettoyer le frigo', titleEn: 'Clean the fridge', freq: 'monthly', icon: '🧊' },
  { title: 'مراجعة المؤونة', titleFr: 'Vérifier les provisions', titleEn: 'Check the pantry', freq: 'monthly', icon: '🫙' },
  { title: 'صيانة وفحص البيت', titleFr: 'Petite maintenance', titleEn: 'Home check and upkeep', freq: 'monthly', icon: '🔧' },
]
export const HEALTH_TEMPLATES = [
  { title: 'شرب الماء', titleFr: 'Boire de l’eau', titleEn: 'Drink water', icon: '💧' }, { title: 'العناية بالبشرة صباحًا', titleFr: 'Soin visage matin', titleEn: 'Morning skin care', icon: '🧴' },
  { title: 'العناية بالبشرة مساءً', titleFr: 'Soin visage soir', titleEn: 'Evening skin care', icon: '🌙' }, { title: 'تنظيف الأسنان', titleFr: 'Brossage des dents', titleEn: 'Brush teeth', icon: '🪥' },
  { title: 'الاستحمام', titleFr: 'Douche', titleEn: 'Shower', icon: '🚿' }, { title: 'العناية بالشعر', titleFr: 'Soin cheveux', titleEn: 'Hair care', icon: '💆‍♀️' },
  { title: 'مشي 20 دقيقة', titleFr: 'Marche 20 min', titleEn: '20-minute walk', icon: '🚶‍♀️' }, { title: 'تمارين تمدد', titleFr: 'Étirements', titleEn: 'Stretching', icon: '🧘‍♀️' },
]
export const DOMAINS = [
  { k: 'worship', icon: '🕌' }, { k: 'hamasat', icon: '🌸' }, { k: 'health', icon: '🌿' }, { k: 'home', icon: '🏡' },
  { k: 'family', icon: '👨‍👩‍👧' }, { k: 'kids', icon: '🧒' }, { k: 'budget', icon: '💰' }, { k: 'work', icon: '💼' }, { k: 'learning', icon: '📚' },
  { k: 'habits', icon: '🔁' }, { k: 'paths', icon: '🧭' },
] as const
export type DomainKey = typeof DOMAINS[number]['k']

/** A template title in the chosen language. */
export const titleIn = (h: { title: string; titleFr: string; titleEn?: string }, lang: string) => lang === 'fr' ? h.titleFr : lang === 'en' ? (h.titleEn || h.titleFr) : h.title

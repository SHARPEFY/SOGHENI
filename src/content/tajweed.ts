// Tajweed course: ordered lessons, each with a simple explanation, a mind map, Quran examples with the rule highlighted,
// the Warsh (al-Azraq) difference where there is one, and a short quiz.
// Educational summary only — correct application is learnt by recitation to a qualified teacher.
export type L = { ar: string; fr: string; en: string }
export interface Example { t: string; h: string; ref: string }            // full words, the part to highlight, sura:ayah
export interface Rule { name: L; def: L; letters?: string; examples?: Example[]; warsh?: L }
export interface MapNode { label: L; sub?: string; children?: MapNode[] }
export interface Quiz { q: L; options: L[]; a: number; why: L }
export interface Lesson { id: string; icon: string; title: L; intro: L; map: MapNode; rules: Rule[]; quiz: Quiz[] }

const l = (ar: string, fr: string, en: string): L => ({ ar, fr, en })

export const TAJWEED: Lesson[] = [
  {
    id: 'makharij', icon: '👄', title: l('مخارج الحروف', 'Points d’articulation', 'Points of articulation (makharij)'),
    intro: l('المخرج هو موضع خروج الحرف. لمعرفة مخرج أي حرف: سكّنه وأدخل عليه همزة (أَبْ، أَتْ…) فحيث ينقطع الصوت فهو مخرجه. للحروف خمسة مخارج عامة.',
      'Le makhraj est le lieu d’où sort la lettre. Pour le trouver : mettre la lettre en sukun précédée d’une hamza (ab, at…). Cinq zones générales.',
      'A letter’s makhraj is the place it comes out from. To find a letter’s point, give it a sukun and put a hamza before it (ab, at…): where the sound stops is its point. Letters have five general points.'),
    map: { label: l('المخارج العامة', '5 zones', 'The general points'), children: [
      { label: l('الجوف', 'Cavité', 'The cavity (jawf)'), sub: 'ا و ي (حروف المد)' },
      { label: l('الحلق', 'Gorge', 'The throat'), sub: 'ء هـ · ع ح · غ خ' },
      { label: l('اللسان', 'Langue', 'The tongue'), sub: 'ق ك ج ش ي ض ل ن ر ط د ت ظ ذ ث ص س ز' },
      { label: l('الشفتان', 'Lèvres', 'The lips'), sub: 'ف · ب م و' },
      { label: l('الخيشوم', 'Nez', 'The nose'), sub: 'الغنّة' },
    ] },
    rules: [
      { name: l('الجوف', 'Al-jawf', 'The cavity (al-jawf)'), def: l('الفراغ داخل الفم والحلق، وتخرج منه حروف المد الثلاثة: الألف الساكنة المفتوح ما قبلها، والواو الساكنة المضموم ما قبلها، والياء الساكنة المكسور ما قبلها.', 'Le vide de la bouche et de la gorge : les trois lettres de prolongation.', 'The empty space inside the mouth and throat. The three madd letters come from it: alif sakin after fatha, waw sakin after damma, ya sakin after kasra.'),
        examples: [{ t: 'نُوحِيهَا', h: 'وحِي', ref: 'هود 49' }] },
      { name: l('الحلق', 'Al-halq', 'The throat (al-halq)'), def: l('أقصى الحلق: الهمزة والهاء. وسطه: العين والحاء. أدناه (أقربه إلى الفم): الغين والخاء.', 'Fond : ء ه ; milieu : ع ح ; haut : غ خ.', 'Deepest part: hamza and ha (ء هـ). Middle: ‘ayn and ḥa (ع ح). Nearest the mouth: ghayn and kha (غ خ).'), letters: 'ء هـ ع ح غ خ' },
      { name: l('اللسان', 'Al-lisan', 'The tongue (al-lisan)'), def: l('أكثر المخارج حروفًا: أقصاه للقاف والكاف، ووسطه للجيم والشين والياء، وحافته للضاد، وطرفه لللام والنون والراء، ورأسه مع أصول الثنايا للطاء والدال والتاء، ومع أطرافها للظاء والذال والثاء، وللصفير الصاد والسين والزاي.', 'La zone la plus riche : 18 lettres, du fond de la langue à sa pointe.', 'The richest point (18 letters): its back for ق ك, its middle for ج ش ي, its edge for ض, its tip for ل ن ر, with the gum ridge for ط د ت, with the edges of the front teeth for ظ ذ ث, and the whistling letters ص س ز.') },
      { name: l('الشفتان', 'Ash-shafatan', 'The lips (ash-shafatan)'), def: l('الفاء: من باطن الشفة السفلى مع أطراف الثنايا العليا. الباء والميم والواو (غير المدية): من الشفتين معًا.', 'ف : lèvre inférieure + incisives ; ب م و : les deux lèvres.', 'ف: inside of the lower lip with the tips of the upper front teeth. ب م و (non-madd): both lips together.') },
      { name: l('الخيشوم', 'Al-khayshum', 'The nose (al-khayshum)'), def: l('أقصى الأنف، ومنه تخرج الغنّة التي تصاحب النون والميم. جرّبي: أمسكي أنفك وانطقي النون المشددة فينقطع الصوت.', 'Le nez : d’où sort la ghunna du noun et du mim.', 'The back of the nose: the ghunna (nasal sound) of noon and meem comes from it. Try it: hold your nose and say a noon with shadda — the sound stops.'),
        examples: [{ t: 'إِنَّ', h: 'نَّ', ref: '' }] },
    ],
    quiz: [
      { q: l('من أين تخرج العين والحاء؟', 'D’où sortent ع et ح ?', 'Where do ع and ح come from?'), options: [l('أقصى الحلق', 'Fond', 'Deepest throat'), l('وسط الحلق', 'Milieu de la gorge', 'Middle of the throat'), l('الشفتان', 'Lèvres', 'The lips')], a: 1, why: l('العين والحاء من وسط الحلق.', 'Milieu de la gorge.', 'Middle of the throat.') },
      { q: l('الغنّة مخرجها:', 'La ghunna sort de :', 'The ghunna comes from:'), options: [l('الجوف', 'Cavité', 'The cavity'), l('اللسان', 'Langue', 'The tongue'), l('الخيشوم', 'Nez', 'The nose')], a: 2, why: l('الغنّة صوت يخرج من الخيشوم.', 'Du nez.', 'The ghunna is a sound that comes from the nose.') },
      { q: l('كيف أعرف مخرج حرف؟', 'Comment trouver un makhraj ?', 'How do I find a letter’s point of articulation?'), options: [l('أسكّنه وأسبقه بهمزة', 'Sukun + hamza avant', 'Give it a sukun and put a hamza before it'), l('أمدّه طويلًا', 'Le prolonger', 'Stretch it long'), l('أشدّده', 'Le doubler', 'Double it')], a: 0, why: l('أَبْ، أَتْ… حيث ينقطع الصوت.', 'ab, at… là où le son s’arrête.', 'Say ab, at… — where the sound stops is its point.') },
    ],
  },
  {
    id: 'sifat', icon: '🔤', title: l('صفات الحروف', 'Attributs des lettres', 'Characteristics of the letters (sifat)'),
    intro: l('الصفة هي كيفية نطق الحرف (قوة، ضعف، جريان النفس…). بها تتميّز الحروف التي تشترك في المخرج: الطاء والتاء من مخرج واحد، والفرق في الصفات.',
      'L’attribut est la manière de prononcer la lettre ; il distingue des lettres de même makhraj (ط / ت).',
      'A characteristic is how the letter is pronounced (strength, weakness, breath flowing…). It is what tells apart letters that share a point: ط and ت come from the same place; the difference is in their characteristics.'),
    map: { label: l('الصفات', 'Attributs', 'Characteristics'), children: [
      { label: l('لها ضد', 'Avec opposé', 'With an opposite'), children: [
        { label: l('الهمس ↔ الجهر', 'Souffle ↔ voix', 'Whisper ↔ voiced'), sub: 'فحثه شخص سكت' },
        { label: l('الشدة / التوسط / الرخاوة', 'Fort / moyen / doux', 'Strong / medium / soft'), sub: 'أجد قط بكت · لن عمر' },
        { label: l('الاستعلاء ↔ الاستفال', 'Élévation ↔ abaissement', 'Raised ↔ lowered'), sub: 'خص ضغط قظ' },
        { label: l('الإطباق ↔ الانفتاح', 'Adhérence ↔ ouverture', 'Closed ↔ open'), sub: 'ص ض ط ظ' },
      ] },
      { label: l('لا ضد لها', 'Sans opposé', 'Without an opposite'), children: [
        { label: l('الصفير', 'Sifflement', 'Whistling'), sub: 'ص ز س' },
        { label: l('القلقلة', 'Rebond', 'Echo (qalqala)'), sub: 'قطب جد' },
        { label: l('اللين', 'Douceur', 'Softness'), sub: 'وْ يْ بعد فتح' },
        { label: l('الانحراف · التكرير · التفشي · الاستطالة', 'Autres', 'Other'), sub: 'ل ر · ر · ش · ض' },
      ] },
    ] },
    rules: [
      { name: l('الهمس', 'Al-hams', 'Whispering (al-hams)'), def: l('جريان النفس عند النطق بالحرف لضعف الاعتماد عليه. حروفه: "فحثه شخص سكت".', 'Le souffle passe : « فحثه شخص سكت ».', 'Breath flows when the letter is pronounced because it relies lightly on its point. Its letters: «فحثه شخص سكت».'), letters: 'ف ح ث هـ ش خ ص س ك ت', examples: [{ t: 'مِن شَرِّ', h: 'ش', ref: 'الفلق 2' }] },
      { name: l('الشدة', 'Ash-shidda', 'Strength (ash-shidda)'), def: l('انحباس الصوت عند النطق بالحرف الساكن. حروفها: "أجد قط بكت". وحروف التوسط بينهما: "لن عمر".', 'Le son se bloque : « أجد قط بكت » ; intermédiaires : « لن عمر ».', 'The sound is held back when the letter has a sukun. Its letters: «أجد قط بكت». The in-between letters: «لن عمر».') },
      { name: l('الاستعلاء', 'Al-isti‘la’', 'Elevation (al-isti‘la’)'), def: l('ارتفاع أقصى اللسان عند النطق فيُفخَّم الحرف دائمًا. حروفه: "خص ضغط قظ"، وأقواها حروف الإطباق ص ض ط ظ.', 'Lettres toujours emphatiques : « خص ضغط قظ ».', 'The back of the tongue rises, so the letter is always heavy (full). Its letters: «خص ضغط قظ», strongest of all ص ض ط ظ.'), examples: [{ t: 'الصِّرَاطَ', h: 'ص', ref: 'الفاتحة 6' }] },
      { name: l('الصفير والتفشي والاستطالة', 'Sifflement, diffusion, allongement', 'Whistling, spreading, stretching'), def: l('الصفير: صوت زائد يشبه صفير الطائر في ص ز س. التفشي: انتشار الهواء في الفم عند الشين. الاستطالة: امتداد الصوت في الضاد من أول حافة اللسان إلى آخرها.', 'ص ز س sifflent ; ش se diffuse ; ض s’allonge.', 'Whistling: an extra sound like a bird’s whistle in ص ز س. Spreading: air spreads in the mouth with ش. Stretching: the sound of ض runs along the edge of the tongue.') },
      { name: l('التكرير والانحراف', 'Répétition et déviation', 'Trilling and deviation'), def: l('التكرير قابلية الراء للارتعاد، والمطلوب إخفاؤه لا إظهاره. الانحراف: ميل الصوت في اللام والراء عن مخرجه.', 'Le ر a tendance à vibrer : on l’évite.', 'Trilling is the tendency of ر to vibrate; it should be hidden, not shown. Deviation: the sound of ل and ر leans away from its point.') },
    ],
    quiz: [
      { q: l('حروف الاستعلاء مجموعة في:', 'Lettres emphatiques :', 'The raised letters are gathered in:'), options: [l('قطب جد', 'قطب جد', 'قطب جد'), l('خص ضغط قظ', 'خص ضغط قظ', 'خص ضغط قظ'), l('يرملون', 'يرملون', 'يرملون')], a: 1, why: l('خص ضغط قظ، وتُفخّم دائمًا.', 'Toujours emphatiques.', 'خص ضغط قظ, always heavy.') },
      { q: l('ما الفرق بين الطاء والتاء؟', 'Différence entre ط et ت ?', 'What is the difference between ط and ت?'), options: [l('المخرج', 'Le makhraj', 'The point of articulation'), l('الصفات (الطاء مطبقة مستعلية)', 'Les attributs', 'The characteristics (ط is closed and raised)'), l('لا فرق', 'Aucune', 'No difference')], a: 1, why: l('مخرجهما واحد، والطاء فيها إطباق واستعلاء وجهر.', 'Même makhraj, attributs différents.', 'Same point; ط has closure, elevation and voice.') },
      { q: l('أي حرف فيه صفة التفشي؟', 'Quelle lettre se diffuse ?', 'Which letter has spreading (tafashshi)?'), options: [l('الشين', 'ش', 'ش'), l('الضاد', 'ض', 'ض'), l('الراء', 'ر', 'ر')], a: 0, why: l('التفشي في الشين.', 'Le ش.', 'Spreading is in ش.') },
    ],
  },
  {
    id: 'nun', icon: '🟢', title: l('النون الساكنة والتنوين', 'Noun sakina et tanwin', 'Noon sakinah and tanween'),
    intro: l('إذا جاءت نون ساكنة (نْ) أو تنوين (ـً ـٍ ـٌ) فانظري إلى الحرف الذي بعدها: له أربعة أحكام.',
      'Après un noun sakin ou un tanwin, regardez la lettre suivante : quatre règles.',
      'When a noon sakinah (نْ) or a tanween (ـً ـٍ ـٌ) comes, look at the letter after it: there are four rules.'),
    map: { label: l('النون الساكنة والتنوين', 'Noun sakina / tanwin', 'Noon sakinah and tanween'), children: [
      { label: l('الإظهار', 'Izhar', 'Izhar (clear)'), sub: 'ء هـ ع ح غ خ' },
      { label: l('الإدغام', 'Idgham', 'Idgham (merging)'), sub: 'يرملون', children: [{ label: l('بغنّة', 'Avec ghunna', 'With ghunna'), sub: 'ي ن م و' }, { label: l('بلا غنّة', 'Sans ghunna', 'Without ghunna'), sub: 'ل ر' }] },
      { label: l('الإقلاب', 'Iqlab', 'Iqlab (changing)'), sub: 'ب' },
      { label: l('الإخفاء', 'Ikhfa', 'Ikhfa (hiding)'), sub: '15 حرفًا' },
    ] },
    rules: [
      { name: l('الإظهار الحلقي', 'Izhar', 'Throat izhar'), def: l('إذا جاء بعدها حرف من حروف الحلق الستة نُطقت النون واضحة بلا غنّة زائدة.', 'Devant les 6 lettres de la gorge : noun clair.', 'If one of the six throat letters follows, the noon is said clearly without extra ghunna.'), letters: 'ء هـ ع ح غ خ',
        examples: [{ t: 'مَنْ ءَامَنَ', h: 'نْ ءَ', ref: 'البقرة 62' }, { t: 'عَذَابٌ أَلِيمٌ', h: 'ٌ أَ', ref: 'البقرة 10' }, { t: 'مِنْ خَيْرٍ', h: 'نْ خَ', ref: 'البقرة 105' }] },
      { name: l('الإدغام بغنّة', 'Idgham avec ghunna', 'Idgham with ghunna'), def: l('مع حروف "ينمو" تُدغم النون في الحرف التالي مع غنّة بمقدار حركتين. ويُشترط أن يكون في كلمتين؛ فإن كان في كلمة واحدة أُظهرت مثل: الدُّنْيَا، صِنْوَانٌ، قِنْوَانٌ، بُنْيَانٌ.', 'Avec ي ن م و, entre deux mots, avec ghunna de 2 temps. Dans un même mot (الدنيا) : izhar.', 'With the letters of «ينمو» the noon merges into the next letter with a ghunna of two counts. This only happens between two words; inside one word it stays clear, as in الدُّنْيَا، صِنْوَانٌ، قِنْوَانٌ، بُنْيَانٌ.'), letters: 'ي ن م و',
        examples: [{ t: 'مَن يَقُولُ', h: 'ن يَ', ref: 'البقرة 8' }, { t: 'وُجُوهٌ يَوْمَئِذٍ', h: 'ٌ يَ', ref: 'القيامة 22' }],
        warsh: l('في "يسٓ والقرآن" و"نٓ والقلم": حفص يُظهر النون، وورش يُدغمها في الواو.', 'Dans « يس والقرآن » et « ن والقلم » : Hafs fait izhar, Warsh idgham.', 'In «يسٓ والقرآن» and «نٓ والقلم»: Hafs pronounces the noon clearly, Warsh merges it into the waw.') },
      { name: l('الإدغام بلا غنّة', 'Idgham sans ghunna', 'Idgham without ghunna'), def: l('مع اللام والراء تُدغم النون إدغامًا كاملًا بلا غنّة.', 'Avec ل ر : idgham complet sans ghunna.', 'With lam and ra the noon merges completely, without ghunna.'), letters: 'ل ر',
        examples: [{ t: 'مِّن رَّبِّهِمْ', h: 'ن رَّ', ref: 'البقرة 5' }, { t: 'هُدًى لِّلْمُتَّقِينَ', h: 'ً لِّ', ref: 'البقرة 2' }] },
      { name: l('الإقلاب', 'Iqlab', 'Iqlab'), def: l('إذا جاء بعدها الباء قُلبت النون ميمًا مخفاة مع غنّة، وتُرسم في المصحف ميم صغيرة (ۢ).', 'Devant ب : le noun devient un mim caché avec ghunna (petit ۢ).', 'If ba follows, the noon turns into a hidden meem with ghunna, marked in the mushaf by a small meem (ۢ).'), letters: 'ب',
        examples: [{ t: 'أَنۢبِئْهُم', h: 'نۢب', ref: 'البقرة 33' }, { t: 'سَمِيعٌۢ بَصِيرٌ', h: 'ٌۢ بَ', ref: 'الحج 61' }] },
      { name: l('الإخفاء الحقيقي', 'Ikhfa', 'True ikhfa'), def: l('مع بقية الحروف الخمسة عشر تُنطق النون بين الإظهار والإدغام مع غنّة، ويُهيّأ الفم لنطق الحرف التالي. حروفه في أوائل: صِف ذا ثنا كم جاد شخص قد سما، دُم طيبًا زد في تقى ضع ظالمًا.', 'Les 15 autres lettres : entre izhar et idgham, avec ghunna.', 'With the remaining fifteen letters the noon is said between izhar and idgham, with ghunna, as the mouth prepares for the next letter. Its letters start the words of: صِف ذا ثنا كم جاد شخص قد سما، دُم طيبًا زد في تقى ضع ظالمًا.'), letters: 'ص ذ ث ك ج ش ق س د ط ز ف ت ض ظ',
        examples: [{ t: 'مِن قَبْلِكَ', h: 'ن قَ', ref: 'البقرة 4' }, { t: 'أَنتُمْ', h: 'نت', ref: 'البقرة 22' }, { t: 'رِيحًا صَرْصَرًا', h: 'ًا صَ', ref: 'فصلت 16' }] },
    ],
    quiz: [
      { q: l('"مِن رَّبِّهِمْ" — ما الحكم؟', '« مِن رَّبِّهِمْ » : quelle règle ?', '«مِن رَّبِّهِمْ» — which rule?'), options: [l('إخفاء', 'Ikhfa', 'Ikhfa'), l('إدغام بلا غنّة', 'Idgham sans ghunna', 'Idgham without ghunna'), l('إقلاب', 'Iqlab', 'Iqlab')], a: 1, why: l('النون الساكنة قبل الراء: إدغام بلا غنّة.', 'Noun avant ر.', 'Noon sakinah before ra: idgham without ghunna.') },
      { q: l('"الدُّنْيَا" — لماذا لا إدغام؟', 'Pourquoi pas d’idgham dans « الدنيا » ?', '«الدُّنْيَا» — why no idgham?'), options: [l('لأنها في كلمة واحدة', 'Un seul mot', 'Because it is inside one word'), l('لأن الياء ليست من ينمو', 'ي n’est pas concerné', 'Because ya is not one of ينمو'), l('لأنه وقف', 'Arrêt', 'Because it is a stop')], a: 0, why: l('الإدغام يكون بين كلمتين فقط؛ في الكلمة الواحدة يُظهر (إظهار مطلق).', 'L’idgham se fait entre deux mots.', 'Idgham only happens between two words; inside one word the noon stays clear (absolute izhar).') },
      { q: l('النون قبل الباء تُقرأ:', 'Le noun devant ب :', 'Noon before ba is read with:'), options: [l('إظهار', 'Izhar', 'Izhar'), l('إقلاب ميمًا مع غنّة', 'Iqlab', 'Iqlab into a meem with ghunna'), l('إدغام', 'Idgham', 'Idgham')], a: 1, why: l('الإقلاب حرفه الباء وحدها.', 'Seule ب.', 'Iqlab has only one letter: ba.') },
      { q: l('"مَنْ ءَامَنَ"', '« مَنْ ءَامَنَ »', '«مَنْ ءَامَنَ»'), options: [l('إظهار حلقي', 'Izhar', 'Throat izhar'), l('إخفاء', 'Ikhfa', 'Ikhfa'), l('إدغام بغنّة', 'Idgham', 'Idgham with ghunna')], a: 0, why: l('الهمزة من حروف الحلق.', 'ء est une lettre de gorge.', 'Hamza is a throat letter.') },
    ],
  },
  {
    id: 'mim', icon: '🟣', title: l('الميم الساكنة والغنّة', 'Mim sakina et ghunna', 'Meem sakinah and ghunna'),
    intro: l('الميم الساكنة (مْ) لها ثلاثة أحكام بحسب ما بعدها. والنون والميم المشدّدتان تُنطقان دائمًا بغنّة كاملة بمقدار حركتين.',
      'Le mim sakin : trois règles. Noun et mim avec shadda : toujours ghunna de 2 temps.',
      'Meem sakinah (مْ) has three rules depending on what comes after it. Noon and meem with shadda are always said with a full ghunna of two counts.'),
    map: { label: l('الميم الساكنة', 'Mim sakina', 'Meem sakinah'), children: [
      { label: l('الإخفاء الشفوي', 'Ikhfa shafawi', 'Lip ikhfa'), sub: 'ب' },
      { label: l('إدغام المثلين', 'Idgham mithlayn', 'Idgham of identical letters'), sub: 'م' },
      { label: l('الإظهار الشفوي', 'Izhar shafawi', 'Lip izhar'), sub: 'بقية الحروف' },
      { label: l('الغنّة', 'Ghunna', 'Ghunna'), sub: 'نّ مّ' },
    ] },
    rules: [
      { name: l('الإخفاء الشفوي', 'Ikhfa shafawi', 'Lip ikhfa (ikhfa shafawi)'), def: l('إذا جاء بعد الميم الساكنة باء أُخفيت الميم مع غنّة.', 'Devant ب : mim caché avec ghunna.', 'If ba follows a meem sakinah, the meem is hidden with ghunna.'), letters: 'ب', examples: [{ t: 'تَرْمِيهِم بِحِجَارَةٍ', h: 'م بِ', ref: 'الفيل 4' }] },
      { name: l('إدغام المثلين الصغير', 'Idgham mithlayn', 'Small idgham of identical letters'), def: l('إذا جاء بعدها ميم أُدغمت فيها مع غنّة.', 'Devant م : fusion avec ghunna.', 'If another meem follows, it merges into it with ghunna.'), letters: 'م', examples: [{ t: 'كَم مِّن فِئَةٍ', h: 'م مِّ', ref: 'البقرة 249' }] },
      { name: l('الإظهار الشفوي', 'Izhar shafawi', 'Lip izhar (izhar shafawi)'), def: l('مع بقية الحروف تُظهر الميم، ويُحرص عليه أكثر عند الواو والفاء لقرب المخرج.', 'Avec les autres lettres, surtout و et ف.', 'With all other letters the meem is said clearly, with extra care before waw and fa because their points are close.'), examples: [{ t: 'أَلَمْ تَرَ', h: 'مْ تَ', ref: 'الفيل 1' }, { t: 'هُمْ فِيهَا', h: 'مْ فِ', ref: 'البقرة 25' }],
        warsh: l('صلة ميم الجمع: يصل ورش ميم الجمع بواو إذا جاء بعدها همزة قطع، مثل: "عَلَيْهِمُوٓ ءَأَنذَرْتَهُمْ"، وتُمدّ مدًّا منفصلًا. حفص يُسكّنها.', 'Warsh relie le mim du pluriel par un و devant une hamza (عليهمو ءأنذرتهم) ; Hafs le laisse sakin.', 'Linking the plural meem: Warsh joins the plural meem with a waw when a hamzat qat‘ follows, as in «عَلَيْهِمُوٓ ءَأَنذَرْتَهُمْ», and stretches it as a separate madd. Hafs keeps it sakin.') },
      { name: l('النون والميم المشدّدتان', 'Noun et mim avec shadda', 'Noon and meem with shadda'), def: l('تُنطقان بغنّة كاملة بمقدار حركتين في كل حال.', 'Ghunna complète de 2 temps.', 'Always said with a full ghunna of two counts.'), examples: [{ t: 'إِنَّ', h: 'نَّ', ref: '' }, { t: 'ثُمَّ', h: 'مَّ', ref: '' }] },
    ],
    quiz: [
      { q: l('"تَرْمِيهِم بِحِجَارَةٍ"', '« تَرْمِيهِم بِحِجَارَةٍ »', '«تَرْمِيهِم بِحِجَارَةٍ»'), options: [l('إظهار شفوي', 'Izhar', 'Lip izhar'), l('إخفاء شفوي', 'Ikhfa shafawi', 'Lip ikhfa'), l('إدغام', 'Idgham', 'Idgham')], a: 1, why: l('ميم ساكنة بعدها باء.', 'Mim puis ب.', 'Meem sakinah followed by ba.') },
      { q: l('عند أي حرفين يُشدَّد الحرص على إظهار الميم؟', 'Devant quelles lettres insister sur l’izhar ?', 'Before which two letters do we take extra care to say the meem clearly?'), options: [l('الواو والفاء', 'و et ف', 'Waw and fa'), l('الباء والميم', 'ب et م', 'Ba and meem'), l('اللام والراء', 'ل et ر', 'Lam and ra')], a: 0, why: l('لقرب مخرجهما أو اتحاده مع الميم.', 'Makhraj proche.', 'Because their point is close to, or the same as, the meem’s.') },
      { q: l('مقدار غنّة "إِنَّ"', 'Durée de la ghunna de « إِنَّ »', 'Length of the ghunna in «إِنَّ»'), options: [l('حركة', '1 temps', 'One count'), l('حركتان', '2 temps', 'Two counts'), l('ست حركات', '6 temps', 'Six counts')], a: 1, why: l('الغنّة الكاملة حركتان.', '2 temps.', 'A full ghunna is two counts.') },
    ],
  },
  {
    id: 'madd', icon: '〰️', title: l('المدود', 'Les prolongations (madd)', 'The prolongations (mudud)'),
    intro: l('حروف المد: الألف والواو والياء. المد أصلي (طبيعي، حركتان) أو فرعي بسبب همز أو سكون بعده. "الحركة" = زمن قبض الإصبع أو بسطه.',
      'Madd naturel (2 temps) ou dérivé, causé par une hamza ou un sukun. Un « temps » = plier ou déplier un doigt.',
      'The madd letters are alif, waw and ya. A madd is either original (natural, two counts) or secondary, caused by a hamza or a sukun after it. A “count” is the time it takes to fold or unfold a finger.'),
    map: { label: l('المدود', 'Madd', 'Prolongations'), children: [
      { label: l('أصلي (طبيعي)', 'Naturel', 'Natural'), sub: '2' },
      { label: l('بسبب الهمز', 'Par hamza', 'Because of hamza'), children: [{ label: l('متصل', 'Muttasil', 'Joined (muttasil)'), sub: '4–5 · ورش 6' }, { label: l('منفصل', 'Munfasil', 'Separate (munfasil)'), sub: '4–5 · ورش 6' }, { label: l('بدل', 'Badal', 'Substitute (badal)'), sub: '2 · ورش 2/4/6' }] },
      { label: l('بسبب السكون', 'Par sukun', 'Because of sukun'), children: [{ label: l('عارض للسكون', 'Aarid', 'Temporary (‘arid)'), sub: '2/4/6' }, { label: l('لازم', 'Lazim', 'Necessary (lazim)'), sub: '6' }, { label: l('لين', 'Lin', 'Soft (lin)'), sub: 'وقفًا' }] },
    ] },
    rules: [
      { name: l('المد الطبيعي', 'Madd tabi‘i', 'Natural madd'), def: l('حرف مد ليس بعده همز ولا سكون، يُمد حركتين.', 'Sans hamza ni sukun après : 2 temps.', 'A madd letter with no hamza or sukun after it: two counts.'), examples: [{ t: 'قَالَ', h: 'ا', ref: '' }, { t: 'نُوحِيهَا', h: 'وحِي', ref: 'هود 49' }] },
      { name: l('المد المتصل (واجب)', 'Madd muttasil', 'Joined madd (obligatory)'), def: l('حرف مد بعده همز في الكلمة نفسها. لحفص من الشاطبية 4 أو 5 حركات.', 'Hamza dans le même mot : 4 ou 5 temps (Hafs).', 'A madd letter followed by hamza in the same word. For Hafs (ash-Shatibiyyah) 4 or 5 counts.'), examples: [{ t: 'جَآءَ', h: 'آء', ref: 'النصر 1' }, { t: 'السَّمَآءِ', h: 'آء', ref: 'البقرة 19' }], warsh: l('ورش (الأزرق): 6 حركات.', 'Warsh : 6 temps.', 'Warsh (al-Azraq): 6 counts.') },
      { name: l('المد المنفصل (جائز)', 'Madd munfasil', 'Separate madd (permitted)'), def: l('حرف مد في آخر كلمة وهمز في أول الكلمة التالية. لحفص من الشاطبية 4 أو 5 حركات.', 'Hamza au début du mot suivant : 4 ou 5 temps (Hafs).', 'A madd letter at the end of a word and hamza at the start of the next. For Hafs (ash-Shatibiyyah) 4 or 5 counts.'), examples: [{ t: 'بِمَآ أُنزِلَ', h: 'آ أُ', ref: 'البقرة 4' }, { t: 'يَآ أَيُّهَا', h: 'آ أَ', ref: 'البقرة 21' }], warsh: l('ورش: 6 حركات.', 'Warsh : 6 temps.', 'Warsh: 6 counts.') },
      { name: l('مد البدل', 'Madd badal', 'Badal madd'), def: l('همز قبل حرف المد، مثل: ءَامَنُوا، إِيمَانًا، أُوتُوا. لحفص حركتان.', 'Hamza avant la lettre de madd : 2 temps (Hafs).', 'Hamza before the madd letter, as in ءَامَنُوا، إِيمَانًا، أُوتُوا. For Hafs two counts.'), examples: [{ t: 'ءَامَنُوا', h: 'ءَا', ref: 'البقرة 9' }], warsh: l('لورش من طريق الأزرق: القصر والتوسط والإشباع (2/4/6)، ولكلٍّ استثناءات تُتلقى عن الشيخ.', 'Warsh (al-Azraq) : 2, 4 ou 6 temps, avec exceptions.', 'For Warsh via al-Azraq: 2, 4 or 6 counts, each with exceptions learnt from the teacher.') },
      { name: l('العارض للسكون', 'Madd ‘arid', 'Madd for a temporary sukun'), def: l('حرف مد بعده حرف سُكّن للوقف، يجوز فيه 2 أو 4 أو 6.', 'Sukun dû à l’arrêt : 2, 4 ou 6.', 'A madd letter followed by a letter made sakin for the stop: 2, 4 or 6 counts are allowed.'), examples: [{ t: 'الْعَٰلَمِينَ', h: 'ين', ref: 'الفاتحة 2' }, { t: 'نَسْتَعِينُ', h: 'ين', ref: 'الفاتحة 5' }] },
      { name: l('المد اللازم', 'Madd lazim', 'Necessary madd'), def: l('حرف مد بعده سكون أصلي ثابت وصلًا ووقفًا، يُمد 6 حركات لزومًا. يكون في كلمة (الضَّآلِّينَ) أو في الحروف المقطعة (الٓمٓ).', 'Sukun originel : 6 temps obligatoires (الضالين، الم).', 'A madd letter followed by an original sukun kept in joining and stopping: 6 counts, required. In a word (الضَّآلِّينَ) or in the opening letters (الٓمٓ).'), examples: [{ t: 'وَلَا الضَّآلِّينَ', h: 'آلّ', ref: 'الفاتحة 7' }, { t: 'الٓمٓ', h: 'لٓمٓ', ref: 'البقرة 1' }] },
      { name: l('مد اللين', 'Madd lin', 'Soft madd (lin)'), def: l('واو أو ياء ساكنتان قبلهما فتح، ويُمد عند الوقف 2 أو 4 أو 6.', 'وْ ou يْ après fatha, à l’arrêt : 2, 4 ou 6.', 'Waw or ya sakin after a fatha; stretched when stopping 2, 4 or 6 counts.'), examples: [{ t: 'خَوْفٍ', h: 'وْ', ref: 'قريش 4' }, { t: 'الْبَيْتِ', h: 'يْ', ref: 'قريش 3' }], warsh: l('اللين المهموز (شَيْءٍ، سَوْءَ): لورش فيه التوسط والإشباع وصلًا ووقفًا.', 'Lin suivi de hamza (شيء) : Warsh prolonge 4 ou 6.', 'Lin followed by hamza (شَيْءٍ، سَوْءَ): Warsh has 4 or 6 counts, in joining and stopping.') },
    ],
    quiz: [
      { q: l('"بِمَآ أُنزِلَ" — نوع المد', '« بِمَآ أُنزِلَ » : quel madd ?', '«بِمَآ أُنزِلَ» — which madd?'), options: [l('متصل', 'Muttasil', 'Joined'), l('منفصل', 'Munfasil', 'Separate'), l('لازم', 'Lazim', 'Necessary')], a: 1, why: l('الهمز في كلمة تالية.', 'Hamza dans le mot suivant.', 'The hamza is in the next word.') },
      { q: l('مقدار المد اللازم', 'Durée du madd lazim', 'Length of the necessary madd'), options: [l('حركتان', '2', 'Two counts'), l('4 أو 5', '4 ou 5', '4 or 5'), l('6 حركات', '6', '6 counts')], a: 2, why: l('يُمد 6 حركات لزومًا.', '6 temps.', 'It is stretched 6 counts, required.') },
      { q: l('المتصل والمنفصل عند ورش:', 'Muttasil et munfasil chez Warsh :', 'Joined and separate madd for Warsh:'), options: [l('حركتان', '2', 'Two counts'), l('6 حركات', '6', '6 counts'), l('4 حركات', '4', '4 counts')], a: 1, why: l('ورش من طريق الأزرق يُشبعهما 6 حركات.', 'Warsh : 6 temps.', 'Warsh via al-Azraq stretches both 6 counts.') },
      { q: l('"ءَامَنُوا" — نوع المد', '« ءامنوا » : quel madd ?', '«ءَامَنُوا» — which madd?'), options: [l('بدل', 'Badal', 'Badal'), l('طبيعي', 'Naturel', 'Natural'), l('عارض', 'Aarid', 'Temporary')], a: 0, why: l('الهمز قبل حرف المد.', 'Hamza avant la lettre.', 'The hamza comes before the madd letter.') },
    ],
  },
  {
    id: 'qalqala', icon: '💥', title: l('القلقلة', 'Qalqala', 'Qalqala'),
    intro: l('القلقلة اضطراب الحرف عند سكونه حتى يُسمع له نبرة قوية. حروفها خمسة مجموعة في "قطب جد".', 'Léger rebond des lettres « قطب جد » quand elles portent un sukun.', 'Qalqala is a slight bounce of the letter when it has a sukun, so that a strong echo is heard. Its five letters are gathered in «قطب جد».'),
    map: { label: l('القلقلة: قطب جد', 'Qalqala : قطب جد', 'Qalqala: قطب جد'), children: [
      { label: l('صغرى', 'Mineure', 'Minor'), sub: 'ساكن وسط الكلمة' },
      { label: l('كبرى', 'Majeure', 'Major'), sub: 'عند الوقف' },
      { label: l('أكبر', 'Maximale', 'Strongest'), sub: 'وقف على مشدّد' },
    ] },
    rules: [
      { name: l('الصغرى', 'Mineure', 'Minor'), def: l('إذا كان الحرف ساكنًا في وسط الكلمة أو آخرها وصلًا.', 'Lettre sakina au milieu du mot.', 'When the letter is sakin in the middle of a word, or at the end while joining.'), letters: 'ق ط ب ج د', examples: [{ t: 'يَجْعَلُونَ', h: 'جْ', ref: 'البقرة 19' }, { t: 'يَقْطَعُونَ', h: 'قْ', ref: 'البقرة 27' }] },
      { name: l('الكبرى', 'Majeure', 'Major'), def: l('إذا سُكّن الحرف للوقف في آخر الكلمة، وهي أوضح.', 'À l’arrêt en fin de mot : plus nette.', 'When the letter is made sakin for a stop at the end of a word; clearer.'), examples: [{ t: 'الْفَلَقِ', h: 'قِ', ref: 'الفلق 1' }, { t: 'مُحِيطٌ', h: 'طٌ', ref: 'البروج 20' }] },
      { name: l('الأكبر', 'Maximale', 'Strongest'), def: l('إذا وقفتِ على حرف قلقلة مشدّد، وهي أقوى الدرجات.', 'Arrêt sur une lettre de qalqala avec shadda.', 'When you stop on a qalqala letter with shadda; the strongest degree.'), examples: [{ t: 'وَتَبَّ', h: 'بَّ', ref: 'المسد 1' }, { t: 'الْحَقُّ', h: 'قُّ', ref: '' }] },
    ],
    quiz: [
      { q: l('حروف القلقلة:', 'Lettres de qalqala :', 'The qalqala letters:'), options: [l('قطب جد', 'قطب جد', 'قطب جد'), l('ينمو', 'ينمو', 'ينمو'), l('فحثه شخص سكت', 'فحثه شخص سكت', 'فحثه شخص سكت')], a: 0, why: l('خمسة: ق ط ب ج د.', 'ق ط ب ج د.', 'Five: ق ط ب ج د.') },
      { q: l('الوقف على "الْفَلَقِ" قلقلة:', 'Arrêt sur « الفلق » :', 'Stopping on «الْفَلَقِ» gives a qalqala that is:'), options: [l('صغرى', 'Mineure', 'Minor'), l('كبرى', 'Majeure', 'Major'), l('لا قلقلة', 'Aucune', 'No qalqala')], a: 1, why: l('قاف سُكّنت للوقف في آخر الكلمة.', 'ق en fin de mot à l’arrêt.', 'Qaf made sakin for the stop at the end of the word.') },
    ],
  },
  {
    id: 'lam', icon: '🔠', title: l('اللامات والتفخيم', 'Les lam et l’emphase', 'The lams and heaviness'),
    intro: l('التفخيم تسمين صوت الحرف، والترقيق تنحيفه. حروف الاستعلاء مفخّمة دائمًا، والألف تتبع ما قبلها، واللام والراء تُفخّمان في أحوال وتُرقّقان في أخرى.',
      'Emphase et allègement : les lettres hautes toujours emphatiques ; l’alif suit la lettre d’avant ; ل et ر selon le cas.',
      'Tafkhim makes a letter’s sound full; tarqiq makes it thin. Raised letters are always heavy, alif follows the letter before it, and lam and ra are heavy in some cases and light in others.'),
    map: { label: l('اللامات', 'Les lam', 'The lams'), children: [
      { label: l('لام التعريف', 'Lam de l’article', 'The lam of «ال»'), children: [{ label: l('قمرية تُظهر', 'Lunaire', 'Moon lam (said)'), sub: 'ابغ حجك وخف عقيمه' }, { label: l('شمسية تُدغم', 'Solaire', 'Sun lam (merged)'), sub: 'بقية الحروف' }] },
      { label: l('لام لفظ الجلالة', 'Lam d’Allah', 'The lam in Allah’s name'), children: [{ label: l('تُفخّم', 'Emphatique', 'Heavy'), sub: 'بعد فتح أو ضم' }, { label: l('تُرقّق', 'Légère', 'Light'), sub: 'بعد كسر' }] },
      { label: l('تغليظ اللام (ورش)', 'Taghlidh (Warsh)', 'Heavy lam (Warsh)'), sub: 'بعد ص ط ظ' },
    ] },
    rules: [
      { name: l('اللام القمرية', 'Lam lunaire', 'Moon lam'), def: l('تُظهر لام "ال" إذا جاء بعدها حرف من: ابغ حجك وخف عقيمه.', 'Lam prononcé devant « ابغ حجك وخف عقيمه ».', 'The lam of «ال» is said clearly if one of «ابغ حجك وخف عقيمه» follows.'), examples: [{ t: 'الْقَمَرِ', h: 'لْق', ref: 'القمر 1' }, { t: 'الْحَمْدُ', h: 'لْح', ref: 'الفاتحة 2' }] },
      { name: l('اللام الشمسية', 'Lam solaire', 'Sun lam'), def: l('تُدغم لام "ال" في الحرف التالي فلا تُنطق، ويُشدَّد الحرف بعدها.', 'Le lam s’assimile, la lettre suivante prend une shadda.', 'The lam of «ال» merges into the next letter and is not said; the next letter takes a shadda.'), examples: [{ t: 'الشَّمْسِ', h: 'ش', ref: 'الشمس 1' }, { t: 'الرَّحْمَٰنِ', h: 'ر', ref: 'الفاتحة 3' }] },
      { name: l('لام لفظ الجلالة', 'Lam du nom Allah', 'The lam in Allah’s name'), def: l('تُفخّم إذا سبقها فتح أو ضم، وتُرقّق إذا سبقها كسر.', 'Emphatique après a/ou, légère après i.', 'Heavy after a fatha or damma, light after a kasra.'), examples: [{ t: 'قَالَ اللَّهُ', h: 'لَّ', ref: 'آل عمران 55' }, { t: 'رَسُولُ اللَّهِ', h: 'لَّ', ref: 'الفتح 29' }, { t: 'بِسْمِ اللَّهِ', h: 'لَّ', ref: 'الفاتحة 1' }] },
      { name: l('تغليظ اللام عند ورش', 'Taghlidh chez Warsh', 'Heavy lam for Warsh'), def: l('يغلّظ ورش (الأزرق) اللام المفتوحة إذا سبقها صاد أو طاء أو ظاء مفتوحة أو ساكنة. حفص يرقّقها.', 'Warsh épaissit le lam ouvert après ص ط ظ (ouverts ou sakin) ; Hafs non.', 'Warsh (al-Azraq) makes a lam with fatha heavy when it comes after ص, ط or ظ with fatha or sukun. Hafs keeps it light.'), examples: [{ t: 'الصَّلَوٰةَ', h: 'لَ', ref: 'البقرة 3' }, { t: 'ظَلَمُوا', h: 'لَ', ref: 'البقرة 59' }, { t: 'مَطْلَعِ', h: 'لَ', ref: 'القدر 5' }],
        warsh: l('هذا الحكم خاص بورش؛ ولا تغليظ عند حفص.', 'Propre à Warsh.', 'This rule belongs to Warsh; Hafs has no heavy lam here.') },
    ],
    quiz: [
      { q: l('"بِسْمِ اللَّهِ" — لام الجلالة', '« بسم الله » : le lam', '«بِسْمِ اللَّهِ» — the lam of Allah’s name'), options: [l('مفخّمة', 'Emphatique', 'Heavy'), l('مرقّقة', 'Légère', 'Light')], a: 1, why: l('سبقها كسر.', 'Précédé d’un i.', 'A kasra comes before it.') },
      { q: l('"الشَّمْسِ" — اللام', '« الشمس » : le lam', '«الشَّمْسِ» — the lam'), options: [l('قمرية تُظهر', 'Lunaire', 'Moon lam, said'), l('شمسية تُدغم', 'Solaire', 'Sun lam, merged')], a: 1, why: l('الشين من الحروف الشمسية.', 'ش est solaire.', 'Shin is a sun letter.') },
      { q: l('تغليظ اللام في "الصَّلَوٰةَ" عند:', 'Lam épais dans « الصلاة » chez :', 'The heavy lam in «الصَّلَوٰةَ» is for:'), options: [l('حفص', 'Hafs', 'Hafs'), l('ورش', 'Warsh', 'Warsh'), l('كليهما', 'Les deux', 'Both')], a: 1, why: l('التغليظ من أصول ورش.', 'Règle de Warsh.', 'Heavy lam is one of Warsh’s principles.') },
    ],
  },
  {
    id: 'ra', icon: '🔁', title: l('أحكام الراء', 'Le ra', 'The rules of ra'),
    intro: l('الراء تُفخّم أحيانًا وتُرقّق أحيانًا بحسب حركتها وما قبلها وما بعدها.', 'Le ر est emphatique ou léger selon sa voyelle et son entourage.', 'Ra is sometimes heavy and sometimes light, according to its vowel and what comes before and after it.'),
    map: { label: l('الراء', 'Ra', 'Ra'), children: [
      { label: l('تُفخّم', 'Emphatique', 'Heavy'), sub: 'رَ رُ · ساكنة بعد فتح/ضم · بعد كسر عارض · قبل استعلاء' },
      { label: l('تُرقّق', 'Légère', 'Light'), sub: 'رِ · ساكنة بعد كسر أصلي' },
      { label: l('ورش', 'Warsh', 'Warsh'), sub: 'ترقيق رَ رُ بعد كسر أو ياء ساكنة' },
    ] },
    rules: [
      { name: l('التفخيم', 'Emphase', 'Heaviness'), def: l('إذا كانت مفتوحة أو مضمومة، أو ساكنة بعد فتح أو ضم، أو ساكنة بعد كسر عارض (همزة وصل)، أو ساكنة بعد كسر وبعدها حرف استعلاء غير مكسور.', 'Ouverte/fermée, sakina après a/ou, après i accidentel, ou devant une lettre haute.', 'Ra with fatha or damma; ra sakin after fatha or damma; ra sakin after a temporary kasra (hamzat al-wasl); or ra sakin after kasra followed by a raised letter without kasra.'),
        examples: [{ t: 'رَبِّ', h: 'رَ', ref: 'الفاتحة 2' }, { t: 'مَرْيَمَ', h: 'رْ', ref: 'آل عمران 36' }, { t: 'ارْجِعُوا', h: 'رْ', ref: 'يوسف 81' }, { t: 'مِرْصَادًا', h: 'رْ', ref: 'النبأ 21' }] },
      { name: l('الترقيق', 'Allègement', 'Lightness'), def: l('إذا كانت مكسورة، أو ساكنة بعد كسر أصلي وليس بعدها حرف استعلاء.', 'Avec kasra, ou sakina après un i originel sans lettre haute après.', 'Ra with kasra, or ra sakin after an original kasra with no raised letter after it.'), examples: [{ t: 'رِجَالٌ', h: 'رِ', ref: 'النور 37' }, { t: 'فِرْعَوْنَ', h: 'رْ', ref: 'البقرة 49' }] },
      { name: l('الراء عند ورش', 'Le ra chez Warsh', 'Ra for Warsh'), def: l('يرقّق ورش (الأزرق) الراء المفتوحة والمضمومة إذا سبقها كسر لازم أو ياء ساكنة، مع استثناءات (منها ما بعده حرف استعلاء أو تكرّرت فيه الراء).', 'Warsh allège ر ouvert/fermé après un i ou un ي sakin, avec exceptions.', 'Warsh (al-Azraq) makes ra with fatha or damma light when an original kasra or a ya sakin comes before it, with exceptions (such as a raised letter after it, or a repeated ra).'),
        examples: [{ t: 'خَبِيرًا', h: 'رً', ref: 'النساء 35' }, { t: 'بَصِيرًا', h: 'رً', ref: 'النساء 58' }], warsh: l('حفص يفخّم هذه الراءات.', 'Hafs les rend emphatiques.', 'Hafs makes these ras heavy.') },
    ],
    quiz: [
      { q: l('"فِرْعَوْنَ" — الراء', '« فرعون » : le ra', '«فِرْعَوْنَ» — the ra'), options: [l('مفخّمة', 'Emphatique', 'Heavy'), l('مرقّقة', 'Légère', 'Light')], a: 1, why: l('ساكنة بعد كسر أصلي وليس بعدها استعلاء.', 'Sakina après i originel.', 'Sakin after an original kasra with no raised letter after it.') },
      { q: l('"ارْجِعُوا" — الراء', '« ارجعوا » : le ra', '«ارْجِعُوا» — the ra'), options: [l('مفخّمة', 'Emphatique', 'Heavy'), l('مرقّقة', 'Légère', 'Light')], a: 0, why: l('الكسر قبلها عارض (همزة وصل).', 'Le i avant est accidentel.', 'The kasra before it is temporary (hamzat al-wasl).') },
      { q: l('"خَبِيرًا" عند ورش', '« خبيرا » chez Warsh', '«خَبِيرًا» for Warsh'), options: [l('مفخّمة', 'Emphatique', 'Heavy'), l('مرقّقة', 'Légère', 'Light')], a: 1, why: l('سبقتها ياء ساكنة.', 'Précédée d’un ي sakin.', 'A ya sakin comes before it.') },
    ],
  },
  {
    id: 'waqf', icon: '⏸️', title: l('الوقف والابتداء', 'Arrêt et reprise', 'Stopping and starting'),
    intro: l('الوقف قطع الصوت زمنًا يُتنفس فيه بنيّة استئناف القراءة. يُختار موضعه بحسب المعنى، ويُبتدأ بما لا يُفسده.',
      'S’arrêter pour respirer en gardant le sens ; reprendre là où le sens est complet.',
      'Stopping is cutting the sound long enough to breathe, intending to continue. Choose where to stop by the meaning, and start again with what doesn’t spoil it.'),
    map: { label: l('الوقف', 'Arrêt', 'Stopping'), children: [
      { label: l('أنواعه', 'Types', 'Its kinds'), sub: 'تام · كافٍ · حسن · قبيح' },
      { label: l('علامات حفص', 'Signes (Hafs)', 'Hafs signs'), sub: 'مـ · لا · ج · صلى · قلى · ∴' },
      { label: l('علامة ورش', 'Signe (Warsh)', 'Warsh sign'), sub: 'صه (وقف الهبطي)' },
      { label: l('كيف أقف', 'Comment', 'How to stop'), sub: 'سكون · روم · إشمام' },
    ] },
    rules: [
      { name: l('أنواع الوقف', 'Types d’arrêt', 'Kinds of stop'), def: l('تام: لا تعلّق لما بعده بما قبله لفظًا ولا معنى. كافٍ: تعلّق في المعنى فقط. حسن: كلام مفيد لكن ما بعده متعلّق به لفظًا. قبيح: لا يُفهم منه المعنى أو يُفسده، مثل الوقف على "لَا تَقْرَبُوا الصَّلَوٰةَ".', 'Complet, suffisant, bon, laid (qui casse le sens).', 'Complete: what follows is linked to what came before neither in wording nor meaning. Sufficient: linked in meaning only. Good: a meaningful stop, but what follows is linked in wording. Bad: the meaning is not understood or is spoiled, as in stopping on «لَا تَقْرَبُوا الصَّلَوٰةَ».') },
      { name: l('علامات المصحف (حفص)', 'Signes (Hafs)', 'Mushaf signs (Hafs)'), def: l('مـ: وقف لازم. لا: لا تقفي. ج: يجوز الوقف والوصل. صلى: الوصل أولى. قلى: الوقف أولى. ∴ ∴: تعانق، قفي على أحدهما لا كليهما.', 'مـ obligatoire, لا interdit, ج permis, صلى lier de préférence, قلى s’arrêter de préférence, ∴ un des deux.', 'مـ: necessary stop. لا: don’t stop. ج: stopping and joining both allowed. صلى: joining is better. قلى: stopping is better. ∴ ∴: stop at one of the two, not both.') },
      { name: l('الوقف في مصحف ورش', 'Arrêts du mushaf Warsh', 'Stops in the Warsh mushaf'), def: l('مصاحف رواية ورش في المغرب العربي تضع علامة واحدة "صه" على مواضع الوقف المختارة وفق وقوف الإمام الهبطي.', 'Les mushafs Warsh du Maghreb utilisent un seul signe « صه » (arrêts d’al-Habti).', 'The Warsh mushafs of the Maghreb place one sign, «صه», at the chosen stops following the stops of Imam al-Habti.'), warsh: l('اتّبعي علامة صه في مصحفك.', 'Suivez le signe صه.', 'Follow the صه sign in your mushaf.') },
      { name: l('كيفية الوقف', 'Comment s’arrêter', 'How to stop'), def: l('يُوقف بالسكون غالبًا. التاء المربوطة تُقلب هاء (رَحْمَهْ). تنوين الفتح يُبدَل ألفًا (عَلِيمَا). ويجوز الروم والإشمام في المضموم، والروم في المكسور.', 'Sukun ; ة → ه ; tanwin fath → alif ; rawm et ishmam possibles.', 'Usually with a sukun. Ta marbuta becomes ha (رَحْمَهْ). Tanween with fatha becomes an alif (عَلِيمَا). Rawm and ishmam are allowed with damma, and rawm with kasra.'), examples: [{ t: 'عَلِيمًا حَكِيمًا', h: 'مًا', ref: 'النساء 11' }] },
    ],
    quiz: [
      { q: l('علامة "قلى" تعني:', '« قلى » signifie :', 'The sign «قلى» means:'), options: [l('الوصل أولى', 'Lier de préférence', 'Joining is better'), l('الوقف أولى', 'S’arrêter de préférence', 'Stopping is better'), l('وقف ممنوع', 'Arrêt interdit', 'Stopping is forbidden')], a: 1, why: l('قلى: الوقف أولى.', 'Arrêt préférable.', 'قلى: stopping is better.') },
      { q: l('عند الوقف على "حَكِيمًا" نقرأ:', 'Arrêt sur « حكيما » :', 'When stopping on «حَكِيمًا» we read:'), options: [l('حَكِيمْ', 'hakim', 'ḥakīm'), l('حَكِيمَا', 'hakima', 'ḥakīmā'), l('حَكِيمَنْ', 'hakiman', 'ḥakīman')], a: 1, why: l('تنوين الفتح يُبدل ألفًا.', 'Tanwin fath → alif.', 'Tanween with fatha becomes an alif.') },
      { q: l('العلامة المعتمدة في مصاحف ورش المغاربية:', 'Signe des mushafs Warsh :', 'The sign used in Maghrebi Warsh mushafs:'), options: [l('مـ', 'مـ', 'مـ'), l('صه', 'صه', 'صه'), l('ج', 'ج', 'ج')], a: 1, why: l('صه وفق وقوف الهبطي.', 'صه, arrêts d’al-Habti.', 'صه, following the stops of al-Habti.') },
    ],
  },
]

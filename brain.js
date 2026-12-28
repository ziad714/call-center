/* CALL CENTER TYCOON — customer brain (local, no API) */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';

  function norm(s) {
    return (s || '')
      .toString()
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[ؤئ]/g, 'ء')
      .replace(/[^\w\u0600-\u06FF\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .trim();
  }
  C.norm = norm;

  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  C.rnd = rnd; C.ri = ri;

  var recent = [];
  function pick(arr) {
    if (!arr || !arr.length) return '';
    var fresh = arr.filter(function (x) { return recent.indexOf(x) === -1; });
    var pool = fresh.length ? fresh : arr;
    var s = pool[Math.floor(Math.random() * pool.length)];
    recent.push(s);
    if (recent.length > 30) recent.shift();
    return s;
  }

  /* ---------------- line banks ---------------- */
  var AR = {
    greetCold: ['ألو.', 'أيوه؟', 'الو، مين؟', 'نعم، أهلاً.'],
    greetWarm: ['ألو، مساء الخير.', 'أهلاً بيك.', 'السلام عليكم.', 'ألو، أهلاً.'],
    hotOpen: [
      'ألو! أنا بقالي ٤٠ دقيقة على الخط، ده اسمه خدمة عملاء؟',
      'أيوه، أنا مش هطول معاك. أنا زهقت من الشركة دي خلاص.',
      'ألو؟ أخيرًا حد رد. أنا بقالي ساعة بجرّب.'
    ],
    problemLead: ['بص،', 'أنا عندي مشكلة.', 'الموضوع باختصار:', 'هقولك على طول:'],
    verifyGiven: ['الرقم {phone}. اتحقق وخلصني بقى.', 'الرقم {phone}، واسمي {name}.', '{phone}. أيوه أنا صاحب الخط.', 'اسمي {name}، وآخر ٤ من البطاقة {nid}.'],
    verifyAgain: ['أنا قلتلك الرقم خلاص.', 'الرقم قدامك في السيستم، {phone}.'],
    verifyGood: ['تمام، أيوه أنا.', 'أيوه، ده رقمي.'],
    diagLead: ['بص،', 'أيوه،', 'الحقيقة،'],
    diagAgain: ['قلتلك، جربت. في حاجة تانية؟', 'نفس الكلام، جربت كل ده.'],
    diagOff: ['وده علاقته إيه بالموضوع؟', 'إيه علاقة ده باللي أنا بقوله؟', 'ده سؤال ملهوش لازمة.'],
    empathyGood: [
      'أه، شكرًا إنك على الأقل بتسمعني.',
      'ماشي، أنا حاسس إنك فاهمني.',
      'ربنا يكرمك، أنا مش متعوّد حد يتكلم معايا كده.',
      'طيب، ده بيريح شوية.'
    ],
    empathyBad: [
      'إنت مش حاسس بأي حاجة، صح؟',
      'أنا بقولك مشكلتي وإنت زي الآلة.',
      'يعني إيه "تمام"؟ أنا مش مبسوط خالص.'
    ],
    solutionProbe: [
      'إنت لسه ما سألتش عن أي حاجة. هتعمل إيه على أساس إيه؟',
      'استنى، إنت فاهم المشكلة أصلًا؟',
      'قبل ما تقولي هتعمل إيه، اسألني الأول.'
    ],
    solutionOk: [
      'طيب، لو عملت كده المشكلة هتتحل فعلاً؟',
      'ماشي. وإمتى ده هيحصل؟',
      'وهو ده الحل النهائي؟ مش هرجع تاني؟'
    ],
    solutionBad: [
      'ده مش حل. أنا جربت ده قبل كده ومفيش فايدة.',
      'لا لا، ده مش هينفع معايا خالص.',
      'ده كلام عام. أنا عايز حاجة تتحل.'
    ],
    resolved: [
      'تمام، شكرًا ليك. لو ما اتحلتش هرجعلك.',
      'ماشي، أنا هصدقك المرة دي.',
      'طيب، شكرًا. أهو على الأقل حد عمل حاجة.'
    ],
    closeEarly: [
      'استنى، إحنا لسه ما حليناش حاجة.',
      'تقفل؟ أنا لسه مشكلتي زي ما هي.',
      'ماشي، يعني مفيش فايدة من الشركة دي.'
    ],
    closeOk: ['شكرًا ليك، سلام.', 'تمام، مع السلامة.', 'شكرًا، باي.'],
    holdBad: ['لحظة لحظة، إنت سبتني؟', 'ألو؟ إنت معايا؟', 'رد عليا، أنا مش فاضي.'],
    rude: [
      'إنت بتكلمني إزاي؟ أنا هعمل شكوى فيك بالاسم.',
      'أنا مش هسمحلك تتكلم معايا كده.',
      'خلاص، أنا عايز مديرك حالاً.'
    ],
    escalateAccept: ['طيب، حولني لحد مسؤول بسرعة.', 'ماشي، مدير أحسن.'],
    escalateRefuse: [
      'مدير؟ إنت لسه ما عملتش حاجة!',
      'عايز مدير ليه؟ إنت اللي المفروض تحل.',
      'كل مرة مدير. أنا عايز حل مش تحويل.'
    ],
    talk: [
      'طيب، وإيه؟',
      'مش فاهمك.',
      'يعني إيه؟',
      'أنا مش فاضي أشرح تاني.',
      'هو إنت هتحل حاجة ولا بتتكلم بس؟',
      'أنا مستني إيه منك بالظبط دلوقتي؟',
      'حاسس إنك بتروح وتيجي.',
      'معلش، عايز أفهم إنت هتعمل إيه.',
      'يعني مفيش أمل يعني؟',
      'أنا بقالي ساعة على الخط عشان أسمع الكلام ده؟',
      'كل ده كلام ومفيش حاجة بتتحرك.',
      'طيب ما تقولي إنت شايف إيه؟'
    ],
    pressure: [
      'أنا لسه مستني.',
      'كل شوية "استنى".',
      'ممكن نخلص؟ أنا مش فاضي.',
      'الوقت بيعدي وأنا على الخط.',
      'أنا مش هقعد هنا للساعة الجاية.'
    ],
    askBack: ['طيب إنت عايز مني إيه بالظبط؟', 'أعمل إيه يعني؟', 'إنت هتساعدني ولا لأ؟'],
    hangup: ['خلاص، أنا هقفل.', 'مفيش فايدة. باي.', 'أنا مش هكمل معاك.'],
    thanks: ['شكرًا، سلام.', 'تمام، باي.'],
    confirm: ['تمام، مستني.', 'ماشي، شكرًا.', 'أوكي، هستنى كده.'],
    interrupt: ['لحظة، لحظة. إنت بتحكي إيه؟', 'استنى، مش لاحق.'],
    englishAsk: ['ممكن نتكلم إنجليزي؟', 'أنا مش فاهم عربي كويس، ممكن إنجليزي؟'],
    pushback: [
      'أنتوا كل شوية تقولوا لي كده، الله يخرب بيتكم.',
      'تاني؟ كل مرة نفس الكلام. أنا سامع الجملة دي من ٣ موظفين.',
      'دي الجملة اللي بتقولوها لكل الناس. أنا مش أول واحد.',
      'معلش، الكلام ده أنا حفظته. في حاجة تانية؟'
    ],
    concede: ['طيب، أيوه جربت. بس برضه المشكلة موجودة.', 'ماشي، خلاص، جربت. إيه تاني؟', 'أيوه عملت كده قبل ما أتصل.'],
    pendingRepeat: ['قلتلك قبل كده إني جربت! إنت مش بتسمع؟', 'نفس الكلام تاني؟ أنا زهقت.'],
    help: ['أيوه، محتاج حل للمشكلة دي.', 'أيوه، أنا مش عارف أتصرف خلاص.', 'معلش، أنا محتاج حد يفهمني.', 'أيوه، أنا محتاج حد يخلصني من الحكاية دي.'],
    notHeard: ['إيه؟ مش سامعك كويس.', 'معلش، الصوت واصل متقطع.', 'ممكن تعيد تاني؟'],
    dataAnchor: ['البيانات اللي قلتلك عليها هي اللي في السيستم، إيه اللي ناقص؟', 'أنا قلتلك الاسم والرقم والباقة. محتاج مني حاجة تانية؟', 'البيانات كلها قدامك، قولي إنت عايز تعمل إيه.'],
    clarify: ['معلش، مش فاهم قصدك. أنا مشكلتي في {issue} — إنت هتعمل إيه؟', 'إنت بتقولي إيه؟ خلينا في {issue}.', 'أنا مش شايف علاقة كلامك بمشكلتي. المشكلة {issue}، وإنت لسه ما عملتش حاجة.', 'معلش، أنا تايه. أنا كلمتكم بخصوص {issue}، قولي إنت هتعمل إيه بالظبط.'],
    afterSolution: ['أنا لسه مستني أعرف: الحل ده هيتنفذ إمتى؟', 'طيب، وأنا هستنى إيه بالظبط؟', 'ماشي، بس أنا عايز أعرف الشغل هيتعمل إمتى.'],
    ackGood: ['أه، شكرًا إنك سمعتني.', 'طيب، ده كلام حد فاهم.']
  };

  var EN = {
    greetCold: ['Hello?', 'Yes?', 'Speaking.'],
    greetWarm: ['Hello, good evening.', 'Hi there.', 'Hello?'],
    hotOpen: ['I have been waiting forty minutes. Is this customer service?', 'I am not going to waste time. I am done with this company.'],
    problemLead: ['Look,', 'The thing is,', 'Straight to it:'],
    verifyGiven: ['It is {phone}. Go ahead.', 'The number is {phone}, my name is {name}.'],
    verifyAgain: ['I already gave you the number.', 'It is {phone}, it is on your screen.'],
    verifyGood: ['Yes, that is me.', 'Correct.'],
    diagLead: ['Yes,', 'Well,'],
    diagAgain: ['I told you, I tried that.', 'Same thing, I tried everything.'],
    diagOff: ['What does that have to do with it?', 'That is not relevant.'],
    empathyGood: ['Thank you for at least listening.', 'Okay, you understand.'],
    empathyBad: ['You are not listening to me at all.', 'Do you even care?'],
    solutionProbe: ['You have not asked me anything. What are you going to do exactly?', 'Do you even know what the problem is?'],
    solutionOk: ['And that will actually fix it?', 'When will that happen?'],
    solutionBad: ['That is not a fix. I tried that already.', 'That is not going to work.'],
    resolved: ['Alright, thank you. I will come back if it happens again.', 'Fine, I will trust you on this.'],
    closeEarly: ['Wait, we have not fixed anything.', 'You are closing it? Nothing is solved.'],
    closeOk: ['Thank you, bye.', 'Alright, goodbye.'],
    holdBad: ['Hello? Are you there?', 'Do not leave me on hold.'],
    rude: ['Do not talk to me like that.', 'I want your manager, now.'],
    escalateAccept: ['Fine, put me through to someone.', 'Okay, a manager then.'],
    escalateRefuse: ['A manager? You have not done anything yet.', 'I want a solution, not a transfer.'],
    talk: ['So what now?', 'I do not understand.', 'And?', 'Are you going to help or not?'],
    askBack: ['What do you want me to do?', 'Are you helping me or not?'],
    hangup: ['Forget it, I am hanging up.', 'This is useless. Bye.'],
    thanks: ['Thank you, bye.', 'Okay, bye.'],
    confirm: ['Okay, I will wait.', 'Alright.'],
    interrupt: ['Hold on, hold on.'],
    englishAsk: ['Can we speak in English?'],
    pushback: ['You people always say the same thing.', 'I have heard that line from three agents already.'],
    concede: ['Fine, I tried that. The problem is still there.'],
    pendingRepeat: ['I already told you I tried that!'],
    ackGood: ['Thank you for actually listening.']
  };

  /* persona-specific overrides for the beats that carry personality */
  var PER = {
    angry: {
      ar: {
        hotOpen: ['ألو! أنا بقالي ٤٠ دقيقة مستني، وأنا مش طايق أسمع كلام كتير!', 'أيوه؟ أنا زهقت. كل مرة نفس القصة.'],
        empathyBad: ['إنت مش حاسس بحاجة!', 'كلامك كله زي بعضه، أنا عايز فعل.'],
        solutionBad: ['ده مش حل! أنا جربته وطلع غلط!', 'إنت بتضحك عليا؟!'],
        escalateRefuse: ['مدير؟! إنت لسه ما عملتش حاجة عشان أطلب مدير!'],
        talk: ['بتلف وتدور. أنا عايز حاجة ملموسة.', 'كلام كتير ومفيش حل.'],
        help: ['حل؟ أنا بقالي ساعة مستني حل!', 'أنا مش عايز كلام، أنا عايز المشكلة تخلص.'],
        closeEarly: ['تقفل؟! أنا هروح أعمل شكوى فيك.']
      },
      en: {
        hotOpen: ['I have been waiting forty minutes and I am not in the mood!', 'Every single time, the same story.'],
        solutionBad: ['That is not a fix and you know it!', 'Are you joking with me?'],
        talk: ['You are going in circles.', 'Talk is cheap, fix it.']
      },
      pb: 0.82,
      interject: ['يا فندم،', 'بص يا سيدي،', 'أنا مش طايق،']
    },
    hurried: {
      ar: {
        hotOpen: ['ألو، أنا معايا دقيقتين بس، قوللي الحل على طول.', 'أنا في الشغل، اختصر.'],
        diagOff: ['مفيش وقت للأسئلة دي، ادخل في الموضوع.', 'اختصر عليّ بقى.'],
        empathyBad: ['مش محتاج كلام حلو، محتاج حل بسرعة.'],
        talk: ['أنا مش فاضي. اختصر.', 'كل ده كلام، أنا مستعجل.'],
        solutionOk: ['طيب هيحصل إمتى؟ أنا مش هنا كتير.']
      },
      en: {
        hotOpen: ['I have two minutes, give me the fix.', 'I am at work, make it quick.'],
        talk: ['I do not have time for this.', 'Get to the point.'],
        help: ['Yes, quickly, what do you need from me?']
      },
      pb: 0.55,
      interject: ['بسرعة،', 'خلينا نخلص،']
    },
    confused: {
      ar: {
        hotOpen: ['ألو؟ أنا مش عارف أشرح، بس في حاجة غلط في الخط بتاعي.', 'أنا مش فاهم حاجة، أنا عايز حد يساعدني.'],
        diagOff: ['مش فاهم السؤال، أنا مش فاهم أصلًا.'],
        talk: ['مش فاهم قصدك.', 'تقصد إيه بالكلام ده؟', 'أنا مش متعلم الكلام ده.'],
        solutionOk: ['يعني أعمل إيه بالظبط؟ خطوة خطوة.'],
        empathyBad: ['أنا مش فاهم، إنت بتقول إيه؟']
      },
      en: {
        hotOpen: ['I do not really know how to explain, something is wrong.', 'I do not understand any of this.'],
        talk: ['I do not understand.', 'What do you mean?']
      },
      pb: 0.3,
      interject: ['معلش، أنا مش فاهم،']
    },
    curious: {
      ar: {
        hotOpen: ['أهلاً، أنا عندي سؤال ومشكلة، وممكن أسألك على حاجات تانية؟', 'ألو، أنا عايز أفهم كل حاجة عن الحساب بتاعي.'],
        empathyGood: ['شكرًا، طيب سؤال تاني: ليه ده بيحصل أصلًا؟'],
        solutionOk: ['طيب ليه حصلت المشكلة من الأول؟ وهل هتتكرر؟'],
        talk: ['معلش سؤال: إنت متأكد؟', 'وعلى فكرة، أنا ليا سؤال تاني بعد ما نخلص.']
      },
      en: {
        hotOpen: ['Hi, I have a problem but also a few questions.', 'I want to understand everything on my account.'],
        solutionOk: ['Why did it happen in the first place? Will it happen again?']
      },
      pb: 0.36,
      interject: ['معلش سؤال،', 'وعلى فكرة،']
    },
    manager: {
      ar: {
        hotOpen: ['أنا عايز أتكلم مع مدير. أنا مش هضيع وقتي مع موظف.', 'من الأول: حولني للمسؤول.'],
        escalateRefuse: ['لأ، أنا عايز المدير دلوقتي مش بعد شوية.'],
        talk: ['إنت مش هتحل حاجة، أنا عارف. حولني للمدير.', 'أنا مش مقتنع بيك.'],
        help: ['عايز حد يحل المشكلة، مش حد يسمعني.'],
        solutionOk: ['وهل إنت أصلًا ليك صلاحية تعمل كده؟']
      },
      en: {
        hotOpen: ['I want to speak to a manager.', 'Put me through to someone senior.'],
        talk: ['I am not convinced. Get me a manager.']
      },
      pb: 0.72,
      interject: ['بص،', 'أنا هقولك حاجة،']
    },
    dialect: {
      ar: {
        hotOpen: ['ألو يا بيه، الحكاية مش مزبوطة خالص، الشريحة بترمي والدنيا قلابة.', 'إزيك يا معلم، أنا زهقان من الحوار ده بصراحة.'],
        diagOff: ['يا عم ده كلام فاضي، أنا بقولك الحكاية كلها قلابة.'],
        talk: ['يا بيه إنت فاهم ولا لأ؟', 'معلش يعني، الكلام ده ما يمشيش معايا.'],
        solutionOk: ['طيب، وهنعمل إيه في الحكاية دي؟']
      },
      en: {
        hotOpen: ['Listen, the whole thing is a mess.', 'Nothing works, I am telling you.']
      },
      pb: 0.6,
      interject: ['يا بيه،', 'يا معلم،']
    },
    techie: {
      ar: {
        hotOpen: ['ألو، أنا مهندس شبكات. المشكلة تقنية ومحتاجة حد فاهم.', 'أنا هشرحلك بالتفصيل، عايز أعرف إنت فاهم في الشبكات ولا لأ.'],
        diagOff: ['السؤال ده سطحي. أنا عايز أعرف إيه السبب الجذري.'],
        talk: ['إنت متأكد إنك فاهم اللي بقوله؟', 'ده كلام كول سنتر مش كلام فني.'],
        solutionOk: ['طيب، وإيه الـroot cause؟ ولا هنعالج الأعراض؟']
      },
      en: {
        hotOpen: ['I am a network engineer, this needs someone technical.', 'Let me explain in detail.'],
        diagOff: ['That is a surface question. What is the root cause?']
      },
      pb: 0.45,
      interject: ['بص، أنا مهندس،', 'من الناحية التقنية،']
    },
    calm: {
      ar: {
        hotOpen: ['أهلاً، معلش هاخد من وقتك شوية، عندي مشكلة بسيطة.', 'مساء الخير، أنا آسف إني بزعجك.'],
        empathyGood: ['شكرًا لذوقك، ده بيفرق معايا.'],
        talk: ['معلش، مش فاهم قصدك.'],
        solutionOk: ['تمام، وإمتى ده هيحصل؟']
      },
      en: {
        hotOpen: ['Hello, sorry to bother you, I have a small issue.', 'Good evening.'],
        empathyGood: ['Thank you, that means a lot.']
      },
      pb: 0.15,
      interject: ['معلش،', 'لو تسمح،']
    }
  };

  function bank(cust, key) {
    var lang = cust.lang === 'en' ? 'en' : 'ar';
    var p = PER[cust.persona] && PER[cust.persona][lang] && PER[cust.persona][lang][key];
    var base = (lang === 'en' ? EN : AR)[key] || AR[key] || [];
    return (p && p.length ? p : base);
  }
  function say(cust, key, extra) {
    cust._lastKey = key;
    var arr = bank(cust, key);
    var s = pick(arr) || '';
    if (extra) s = s + ' ' + extra;
    return s.replace(/\{issue\}/g, (cust.issue && cust.issue.ar) || '').replace(/\{phone\}/g, cust.phone).replace(/\{name\}/g, cust.name).replace(/\{nid\}/g, cust.nid4 || '').replace(/\{line\}/g, cust.landline || '');
  }
  C.say = say;

  /* ---------------- customer creation ---------------- */
  C.Brain = {};

  C.Brain.newCall = function (company, opts) {
    opts = opts || {};
    var persona = opts.persona || pickPersona(company);
    var P = C.PERSONAS[persona];
    var issueId = opts.issue || rnd(company.issues);
    var issue = C.ISSUES[issueId];
    var vk = (C.VOICE_FIX && C.VOICE_FIX[persona]) || rnd(['man', 'man', 'woman', 'woman', 'girl', 'oldman', 'oldwoman', 'kid']);
    var female = (vk === 'woman' || vk === 'girl' || vk === 'oldwoman');
    var gender = female ? 'f' : 'm';
    var lang = 'ar';
    var name;
    if (lang === 'en') name = rnd(C.NAMES.en);
    else name = gender === 'm' ? rnd(C.NAMES.m) : rnd(C.NAMES.f);
    var phone = '01' + rnd(['0', '1', '2']) + ri(10000000, 99999999);

    var cust = {
      name: name, gender: gender, lang: lang, persona: persona, company: company,
      issueId: issueId, issue: issue,
      phone: phone,
      landline: '03' + ri(2000000, 2999999) + '',
      nid4: String(ri(1000, 9999)),
      address: rnd(['سموحة، الإسكندرية', 'سيدي بشر، الإسكندرية', 'المعادي، القاهرة', 'مدينة نصر، القاهرة', 'المنصورة، الدقهلية']),
      vkind: vk,
      voice: {
        man: { pitch: 0.82, rate: 0.95, vol: 1 },
        woman: { pitch: 1.18, rate: 1.0, vol: 1 },
        girl: { pitch: 1.45, rate: 1.08, vol: 1 },
        oldman: { pitch: 0.72, rate: 0.8, vol: 1 },
        oldwoman: { pitch: 1.22, rate: 0.78, vol: 1 },
        kid: { pitch: 1.7, rate: 1.12, vol: 1 }
      }[vk],
      plan: rnd(['باقة 200', 'باقة 350', 'كنترول 100', 'باقة بزنس 800']),
      tenure: rnd(['سنة', '3 سنين', '6 سنين', 'شهرين']),
      st: {
        patience: 100, trust: P.trust, satisfaction: 45,
        verified: false, diagDone: false, diagAsked: 0,
        solutionOffered: false, solutionCorrect: false, resolved: false,
        empathy: 0, rude: 0, escalations: 0, holds: 0, turns: 0,
        stage: 'open', langWarn: 0, pending: null, pendingType: null
      },
      log: []
    };
    return cust;
  };

  function pickPersona(company) {
    var mix = company.mix || {};
    var bag = [];
    for (var k in mix) { for (var i = 0; i < mix[k]; i++) bag.push(k); }
    if (!bag.length) return 'calm';
    return rnd(bag);
  }

  /* ---------------- opening line ---------------- */
  C.Brain.openingParts = function (cust) {
    var P = C.PERSONAS[cust.persona];
    var greet;
    if (cust.persona === 'angry' || cust.persona === 'manager') greet = say(cust, 'hotOpen');
    else if (cust.persona === 'calm') greet = say(cust, 'greetWarm');
    else greet = say(cust, 'hotOpen');
    var prob = cust.issue.lang === 'en' || cust.lang === 'en'
      ? (cust.issue.en && cust.issue.en.length ? rnd(cust.issue.en) : rnd(cust.issue.problem))
      : rnd(cust.issue.problem);
    cust._lastKey = 'open';
    cust.problemLine = prob;
    return { greet: greet, problem: prob };
  };

  C.Brain.opening = function (cust) {
    var p = C.Brain.openingParts(cust);
    var line = p.greet + ' ' + p.problem;
    cust.log.push({ who: 'cust', text: line });
    return line;
  };

  /* ---------------- intent detection ---------------- */
  var K = {
    escalate: ['مدير', 'مسؤول', 'المسؤول', 'تحويل', 'حولني', 'رئيس', 'supervisor', 'manager', 'transfer', 'escalate', 'speak to someone'],
    empathy: ['اسف', 'آسف', 'اعتذر', 'أعتذر', 'متفهم', 'متفهمه', 'حاسس بيك', 'حقك عليا', 'معاك حق', 'مضايق', 'sorry', 'apolog', 'understand', 'frustrat', 'i hear you'],
    help: ['ساعدني', 'تساعدني', 'مساعدة', 'ممكن تساعد', 'محتاج مساعده', 'help me', 'please help', 'لو سمحت', 'بليز'],
    data: ['البيانات', 'بياناتك', 'هات الرقم', 'قولي رقمك', 'هات الاسم', 'ممكن اسمك', 'البطاقة', 'الرقم القومي'],
    verify: ['اسمك', 'الاسم', 'الرقم', 'هويتك', 'تاكيد', 'أكد', 'اتحقق', 'verify', 'confirm', 'identity', 'number', 'date of birth'],
    ask: ['مشكله', 'المشكله', 'قولي', 'احكي', 'ايه اللي', 'حصل ايه', 'what', 'issue', 'problem', 'help', 'اساعدك', 'أوصف'],
    hold: ['لحظه', 'ثانيه', 'استني', 'دقيقه', 'hold', 'moment', 'one sec', 'wait'],
    close: ['شكرا', 'مع السلامه', 'باي', 'في حاجه تانيه', 'اي خدمه', 'تحت امرك', 'bye', 'thank', 'anything else', 'goodbye'],
    rude: ['غبي', 'حمار', 'كلب', 'مش فاهم حاجه', 'stupid', 'idiot', 'useless', 'shut up', 'اسكت'],
    confirm: ['تمام', 'ماشي', 'اوكي', 'أوكي', 'هعمل', 'هبعت', 'هنفذ', 'ok', 'okay', 'yes', 'sure', 'i will'],
    greet: ['اهلا', 'أهلا', 'مرحبا', 'السلام عليكم', 'صباح', 'مساء', 'hello', 'hi ', 'good morning', 'good evening'],
    question: ['ليه', 'ازاي', 'امتى', 'فين', 'كام', 'هل', 'ممكن', 'ينفع', 'ايه', 'إيه', 'why', 'how', 'when', 'where', 'can you']
  };

  function hasAny(t, keys) {
    for (var i = 0; i < keys.length; i++) {
      if (t.indexOf(norm(keys[i])) !== -1) return true;
    }
    return false;
  }

  C.Brain.detect = function (t, cust) {
    var out = {};
    var issue = cust.issue;
    out.rude = hasAny(t, K.rude);
    out.escalate = hasAny(t, K.escalate);
    out.empathy = hasAny(t, K.empathy);
    out.verify = hasAny(t, K.verify);
    out.ask = hasAny(t, K.ask);
    out.hold = hasAny(t, K.hold);
    out.close = hasAny(t, K.close);
    out.confirm = hasAny(t, K.confirm);
    out.help = hasAny(t, K.help);
    out.data = hasAny(t, K.data);
    out.greet = hasAny(t, K.greet);
    out.question = hasAny(t, K.question);
    out.diag = hasAny(t, issue.diagKeys);
    out.fix = hasAny(t, issue.fix.keys);
    out.wrong = hasAny(t, issue.wrong);
    if (out.rude) { out.fix = false; out.diag = false; out.wrong = false; }
    if (out.data) { out.diag = false; out.fix = false; out.wrong = false; out.verify = false; }
    return out;
  };

  /* ---------------- the reply engine ---------------- */
  var TEXTBOOK = ['رستر', 'رستار', 'فصل الراوتر', 'شغله تاني', 'شغلة تاني', 'افصل الفيشة', 'استنى 24', 'انتظر 24', 'امسح الكاش', 'حدث التطبيق', 'هعيد تشغيل', 'هعمل ريستارت', 'جرب تاني', 'اقرا الشروط', 'حسب العقد', 'restart', 'reboot', 'reset the router', 'turn it off and on', 'wait 24'];

  function sharesRun(a, b, n) {
    a = norm(a); b = norm(b);
    if (!a || !b || a.length < n) return false;
    for (var i = 0; i + n <= a.length; i++) {
      if (b.indexOf(a.substr(i, n)) !== -1) return true;
    }
    return false;
  }

  function isTextbook(t) {
    for (var i = 0; i < TEXTBOOK.length; i++) if (t.indexOf(norm(TEXTBOOK[i])) !== -1) return true;
    return false;
  }

  function replyInner(cust, rawText, hint) {
    var st = cust.st;
    var P = C.PERSONAS[cust.persona];
    var text = (rawText || '').trim();
    var t = norm(text);
    var ints = C.Brain.detect(t, cust);
    st.recent = st.recent || [];
    (function () {
      var tag = ints.data ? 'data' : ints.verify ? 'verify' : ints.fix ? 'fix' : ints.diag ? 'diag'
        : ints.empathy ? 'empathy' : ints.escalate ? 'escalate' : ints.help ? 'help' : ints.ask ? 'ask' : 'other';
      st.recent.push(tag);
      if (st.recent.length > 3) st.recent.shift();
    })();
    if (hint === 'offdiag') { ints.diag = false; ints.fix = false; ints.wrong = false; ints.question = true; }
    if (hint === 'offfix') { ints.diag = false; ints.fix = false; ints.wrong = true; }
    if (hint === 'diag') { ints.diag = true; ints.fix = false; ints.wrong = false; }
    if (hint === 'fix') { ints.diag = false; ints.fix = true; ints.wrong = false; }
    var res = { say: '', end: false, effects: {} };

    st.turns++;

    // language check
    if (cust.lang === 'en' && /[\u0600-\u06FF]/.test(text)) {
      st.langWarn++;
      st.trust -= 3;
      if (st.langWarn === 1) res.say = pick(EN.englishAsk) + ' ';
    }

    // patience drain
    var drain = 5.5 / P.patience;
    if (st.turns > 4) drain += 1.5;
    st.patience = Math.max(0, st.patience - drain);

    function endWith(line) {
      res.say = (res.say || '') + line;
      res.end = true;
      cust.log.push({ who: 'cust', text: res.say });
      return res;
    }

    // 1) rudeness
    if (ints.rude) {
      st.rude++;
      st.satisfaction -= 25;
      st.patience -= 25;
      res.say += say(cust, 'rude');
      if (st.patience <= 0) return endWith(' ' + say(cust, 'hangup'));
      return res;
    }

    // 1.5) waiting for the player to acknowledge the pushback
    if (st.pending) {
      if (ints.empathy || ints.confirm || ints.ask) {
        st.pending = null;
        if (st.pendingType === 'diag') {
          st.diagDone = true; st.diagAsked++;
          st.satisfaction += 5; st.trust += 4;
          var det = cust.lang === 'en' ? (cust.issue.detailEn && cust.issue.detailEn.length ? rnd(cust.issue.detailEn) : (cust.issue.en && cust.issue.en.length ? rnd(cust.issue.en) : rnd(cust.issue.detail))) : rnd(cust.issue.detail);
          res.say += say(cust, 'ackGood') + ' ' + det;
        } else {
          st.solutionOffered = true; st.solutionCorrect = true;
          st.satisfaction += 18; st.trust += 6;
          res.say += say(cust, 'solutionOk');
          st.stage = 'awaitConfirm';
        }
        st.pendingType = null;
        return res;
      }
      if (ints.diag || ints.fix || ints.wrong) {
        st.patience -= 9; st.satisfaction -= 6;
        res.say += say(cust, 'pendingRepeat');
        if (st.patience <= 0) return endWith(' ' + say(cust, 'hangup'));
        return res;
      }
    }

    // 1.6) textbook answer -> attitude (the whole point)
    if ((ints.diag || ints.fix) && !ints.wrong && isTextbook(t)) {
      var pbChance = (PER[cust.persona] && PER[cust.persona].pb) || 0.35;
      if (Math.random() < pbChance) {
        st.pending = true;
        st.pendingType = ints.fix ? 'fix' : 'diag';
        st.patience -= 4;
        res.say += say(cust, 'pushback');
        res._pb = true;
        return res;
      }
    }

    // 2) solution attempt
    if (ints.wrong || ints.fix) {
      if (ints.wrong || !ints.fix) {
        st.satisfaction -= 12;
        st.patience -= 8;
        res.say += say(cust, 'solutionBad');
      } else {
        var ready = (!cust.issue.verify || st.verified) && st.diagDone;
        if (!ready) {
          st.satisfaction -= 6;
          res.say += say(cust, 'solutionProbe');
        } else if (st.solutionOffered) {
          res.say += say(cust, 'solutionOk');
          st.stage = 'awaitConfirm';
        } else {
          st.solutionOffered = true;
          st.solutionCorrect = true;
          st.satisfaction += 22;
          st.trust += 8;
          st.patience = Math.min(100, st.patience + 10);
          res.say += say(cust, 'solutionOk');
          st.stage = 'awaitConfirm';
        }
      }
      if (st.patience <= 0) return endWith(' ' + say(cust, 'hangup'));
      return res;
    }

    // 3) diagnostic question
    if (ints.diag) {
      if (st.diagDone) {
        res.say += say(cust, 'diagAgain');
        st.patience -= 3;
      } else {
        st.diagDone = true;
        st.diagAsked++;
        st.satisfaction += 7;
        st.trust += 5;
        st.patience = Math.min(100, st.patience + 4);
        var detail = cust.lang === 'en' ? (cust.issue.detailEn && cust.issue.detailEn.length ? rnd(cust.issue.detailEn) : (cust.issue.en && cust.issue.en.length ? rnd(cust.issue.en) : rnd(cust.issue.detail))) : rnd(cust.issue.detail);
        res.say += say(cust, 'diagLead') + ' ' + detail;
      }
      return res;
    }

    // 4) verification
    if (ints.verify) {
      if (st.verified) {
        res.say += say(cust, 'verifyAgain');
      } else {
        st.verified = true;
        st.satisfaction += 8;
        st.trust += 6;
        res.say += say(cust, 'verifyGiven');
      }
      return res;
    }

    // 5) escalation
    if (ints.escalate) {
      st.escalations++;
      var willing = st.trust > 55 || st.satisfaction > 60;
      if (willing) {
        st.satisfaction -= 4;
        return endWith(say(cust, 'escalateAccept'));
      }
      st.satisfaction -= 10;
      st.patience -= 8;
      res.say += say(cust, 'escalateRefuse');
      if (st.patience <= 0) return endWith(' ' + say(cust, 'hangup'));
      return res;
    }

    // 6) empathy
    if (ints.empathy) {
      st.empathy++;
      st.satisfaction += st.empathy <= 3 ? 7 : 2;
      st.trust += 6;
      st.patience = Math.min(100, st.patience + 7);
      res.say += say(cust, 'empathyGood');
      return res;
    }

    // 7) hold
    if (ints.hold) {
      st.holds++;
      st.patience -= 6;
      res.say += say(cust, 'holdBad');
      return res;
    }

    // 8) closing
    if (ints.close) {
      if (st.solutionCorrect) {
        st.resolved = true;
        st.satisfaction += 12;
        return endWith(say(cust, 'resolved'));
      }
      if (st.stage === 'awaitConfirm' && st.solutionOffered) {
        st.resolved = true;
        st.satisfaction += 10;
        return endWith(say(cust, 'thanks'));
      }
      st.satisfaction -= 8;
      res.say += say(cust, 'closeEarly');
      return res;
    }

    // 9) waiting for confirmation after a solution
    if (st.stage === 'awaitConfirm' && st.solutionOffered) {
      if (ints.confirm || ints.close) {
        st.resolved = true;
        st.satisfaction += 10;
        return endWith(say(cust, 'resolved'));
      }
      st.patience -= 3;
      res.say += say(cust, 'afterSolution');
      return res;
    }

    // 9.5) greeting
    if (ints.greet && st.turns <= 2) {
      var gopts = cust.lang === 'en'
        ? ['Hello.', 'Yes, speaking.', 'Good evening.']
        : ['مساء الخير.', 'صباح الخير.', 'السلام عليكم.', 'أيوه، معاك.', 'تمام، أسمعك.'];
      var usable = gopts.filter(function (g) { return !sharesRun(t, g, 4); });
      var lead = usable.length ? rnd(usable) : (cust.lang === 'en' ? 'Go ahead.' : 'تمام.');
      res.say += lead + ' ' + (cust.problemLine || rnd(cust.issue.problem));
      return res;
    }

    // 9.5) the player asks for the account data
    if (ints.data && !ints.fix && !ints.diag) {
      st.dataGiven = true;
      st.trust += 3;
      res.say += (cust.lang === 'en'
        ? 'Name ' + cust.name + ', number ' + cust.landline + ', plan ' + cust.plan + '.'
        : (st.dataGivenAgain ? 'قلتلك خلاص: ' : '') + 'الاسم ' + cust.name + '، الرقم ' + cust.landline + '، الباقة ' + cust.plan + '، وآخر ٤ أرقام من البطاقة ' + cust.nid4 + '.');
      st.dataGivenAgain = true;
      return res;
    }

    // 9.55) the player asks how they can help
    if (ints.help && !ints.fix && !ints.diag) {
      st.patience = Math.min(100, st.patience + 2);
      if (st.turns <= 2) {
        res.say += say(cust, 'help') + ' ' + (cust.problemLine || rnd(cust.issue.problem));
      } else {
        res.say += say(cust, 'help');
      }
      return res;
    }

    // 9.58) too little to work with
    if (t.split(' ').filter(Boolean).length <= 1 && !ints.fix && !ints.diag) {
      st.patience -= 2;
      res.say += say(cust, 'notHeard');
      return res;
    }

    // 9.6) off-topic question
    if (ints.question && !ints.ask) {
      st.patience -= 4; st.satisfaction -= 3;
      res.say += say(cust, 'diagOff');
      return res;
    }

    // 10) asked about the problem
    if (ints.ask) {
      if (st.turns <= 2) {
        res.say += (cust.lang === 'en' ? 'Like I said: ' : 'زي ما قلتلك: ') + (cust.problemLine || rnd(cust.issue.problem));
      } else {
        res.say += say(cust, 'askBack');
      }
      st.patience -= 3;
      return res;
    }

    // 10.5) the manager-demander escalates on his own
    if (cust.persona === 'manager' && st.turns >= 3 && !st.askedMgr) {
      st.askedMgr = true;
      st.patience -= 10; st.satisfaction -= 8;
      res.say += cust.lang === 'en' ? 'That is it. Get me your manager now.' : 'خلاص. أنا عايز مديرك دلوقتي، مش هكمل معاك.';
      if (st.patience <= 0) return endWith(' ' + say(cust, 'hangup'));
      return res;
    }

    // 11) nothing useful
    st.patience -= 4;
    if (cust.persona === 'curious' && Math.random() < 0.45) {
      res.say += say(cust, 'talk') + ' ' + (cust.lang === 'en' ? 'Also, why does this keep happening?' : 'وعلى فكرة، ليه ده بيحصل كل شهر؟');
    } else if (t.split(' ').length <= 2) {
      res.say += say(cust, 'notHeard');
    } else if (st.patience < 55 && Math.random() < 0.4) {
      res.say += say(cust, 'pressure');
    } else if (st.recent && st.recent.indexOf('data') !== -1 && st.dataGiven) {
      res.say += say(cust, 'dataAnchor');
    } else if (Math.random() < 0.65) {
      res.say += say(cust, 'clarify');
    } else {
      res.say += say(cust, 'talk');
    }
    // never mirror the player's own words back at them
    var guard = 0;
    while (sharesRun(t, res.say, 7) && guard++ < 4) {
      res.say = say(cust, st.patience < 50 ? 'pressure' : 'talk');
    }
    if (sharesRun(t, res.say, 7)) {
      res.say = cust.lang === 'en' ? 'I am not following you.' : 'أنا مش لاحق اللي بتقوله.';
    }
    if (st.patience <= 0) return endWith(' ' + say(cust, 'hangup'));
    return res;
  }

  C.Brain.reply = function (cust, rawText, hint) {
    cust._lastKey = '';
    var r = replyInner(cust, rawText, hint);
    r.key = cust._lastKey || '';
    var p = PER[cust.persona];
    if (r && r.say && rawText && sharesRun(rawText, r.say, 10)) {
      r.say = say(cust, cust.st.patience < 50 ? 'pressure' : 'talk');
      r._pb = false;
    }
    if (r && r.say && !r._pb && !r.end && p && p.interject && Math.random() < 0.3) {
      r.say = rnd(p.interject) + ' ' + r.say;
    }
    return r;
  };

  /* ---------------- scoring ---------------- */
  C.Brain.evaluate = function (cust, meta) {
    meta = meta || {};
    var st = cust.st;
    var issue = cust.issue;
    var empathy = 35 + Math.min(3, st.empathy) * 20 - st.rude * 30;
    if (cust.persona === 'angry' && st.empathy === 0) empathy -= 15;
    var understanding = (st.verified || !issue.verify ? 20 : 0) + (st.diagDone ? 35 : 0) + Math.min(20, st.diagAsked * 10) + (st.dataComplete ? 25 : st.dataGiven ? 10 : 0);
    var solution = st.resolved && st.solutionCorrect ? 100 : st.solutionCorrect ? 65 : st.solutionOffered ? 40 : 12;
    var professional = 100 - st.rude * 25 - Math.max(0, st.escalations - 1) * 10 - st.holds * 6 - st.langWarn * 6;
    var csat = Math.max(0, Math.min(100, Math.round(st.satisfaction)));
    empathy = Math.max(0, Math.min(100, empathy));
    understanding = Math.max(0, Math.min(100, understanding));
    professional = Math.max(0, Math.min(100, professional));

    var qa = Math.round(empathy * 0.2 + understanding * 0.22 + solution * 0.3 + professional * 0.18 + csat * 0.1);

    var strengths = [], errors = [];
    if (st.empathy >= 1) strengths.push('قدّرت مشاعر العميل (' + st.empathy + ' مرة)');
    if (st.verified && issue.verify) strengths.push('أكدت هوية العميل قبل ما تتعامل مع الحساب');
    if (st.diagDone) strengths.push('سألت سؤال تشخيص قبل ما تدّي حل');
    if (st.solutionCorrect) strengths.push('الحل اللي عرضته مطابق للمشكلة');
    if (st.resolved) strengths.push('قفلت المكالمة والعميل راضي');
    if (st.dataComplete) strengths.push('سجلت بيانات العميل صح في السيستم');

    if (st.empathy === 0) errors.push('مفيش أي تعاطف في المكالمة');
    if (issue.verify && !st.verified) errors.push('ما أكدتش هوية العميل (مخالفة إجراء)');
    if (!st.diagDone) errors.push('ما سألتش سؤال تشخيص، فالحل كان على العميان');
    if (!st.solutionCorrect) errors.push('الحل المناسب للمشكلة ده ما اتقالش');
    if (st.rude) errors.push('استخدمت كلام غير لائق مع العميل');
    if (st.escalations > 1) errors.push('حولت للعميل أكتر من مرة');
    if (st.holds > 1) errors.push('استخدمت الانتظار أكتر من مرة');
    if (!st.resolved && !st.transferred) errors.push('المكالمة اتقفلت من غير حل مؤكد');
    if (st.transferred) errors.push('حوّلت العميل بدل ما تحل');
    if (!st.dataComplete) errors.push('ما سجلتش بيانات العميل في السيستم');

    return {
      empathy: empathy, understanding: understanding, solution: solution,
      professional: professional, csat: csat, qa: qa,
      aht: meta.aht || 0, target: meta.ahtTarget || 240,
      resolved: !!st.resolved, strengths: strengths, errors: errors,
      turns: st.turns, persona: (C.PERSONAS[cust.persona] || {}).ar || '', issue: issue.ar
    };
  };

  /* ---------------- interview scoring (local) ---------------- */
  C.Brain.interviewScore = function (answers) {
    var total = 0, per = [];
    for (var i = 0; i < C.INTERVIEW.length; i++) {
      var a = norm(answers[i] || '');
      var q = C.INTERVIEW[i];
      var hits = 0;
      for (var j = 0; j < q.keys.length; j++) if (a.indexOf(norm(q.keys[j])) !== -1) hits++;
      var len = a.length;
      var s = Math.min(100, hits * 22 + (len > 25 ? 25 : len > 10 ? 12 : 0) + 10);
      per.push(s);
      total += s;
    }
    return { score: Math.round(total / C.INTERVIEW.length), per: per };
  };

  /* ---------------- tests ---------------- */
  C.TESTS = {
    lang: [
      { q: 'العميل بيقول: «أنا مش قادر أدخل على حسابي». الرد الأنسب؟', opts: ['مش عارف', 'أقدر أساعدك، ممكن تأكدلي رقم الموبايل من فضلك؟', 'انت اللي غلطان'], a: 1 },
      { q: 'العميل بيقول: «دي تالت مرة أتصل». الرد الأنسب؟', opts: ['دي مش مشكلتي', 'أنا آسف على ده جداً، وأنا هحلها معاك صح المرة دي', 'اهدى بس'], a: 1 },
      { q: 'إزاي تقفل المكالمة باحترافية؟', opts: ['سلام', 'في حاجة تانية أقدر أساعدك فيها النهاردة؟', 'خلصت'], a: 1 }
    ],
    cs: [
      { q: 'عميل غاضب بيشتم. تعمل إيه؟', opts: ['ترد بنفس الأسلوب', 'تحافظ على هدوئك وتعتذر وتطلب منه يوصف المشكلة', 'تقفل الخط'], a: 1 },
      { q: 'عميل طلب حاجة مش من صلاحياتك.', opts: ['تقوله مفيش', 'تشرح الحدود وتقدم بديل أو تصعّد', 'تسيب المكالمة مفتوحة'], a: 1 },
      { q: 'أهم خطوة قبل أي حل تقني؟', opts: ['تبعت فني على طول', 'تسأل أسئلة تشخيص وتتأكد من الهوية', 'تعمل خصم'], a: 1 }
    ]
  };
})(window.CCT);

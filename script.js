const PASSWORD = '15052009';

// تاريخ بداية العداد: 13 يوليو 2026
const START = new Date(2026, 6, 13, 10, 14, 45);

const WRONG = [
  'غلط يا قمر 😅 حاولي تاني.. التاريخ ده مهم أوي!',
  'لا لا لا 🙈 دي مش الكلمة.. فكّري في أحلى يوم!',
  'يا بسبوستي ركّزي 😂 الرقم عبارة عن تاريخ، تلميح كبير أهو.',
  'أنا عارف إنك بتحبيني، بس الباب مش هيفتح بالحب لوحده 😘',
  'لو مين غيرك دخل هزعل أوي! حاولي تاني ❤️',
  'القلب مفتوح ليكي، بس الموقع لأ 😌 كمّلي محاولاتك!',
  'ياه.. كده هتخليني أديكي مكافأة لو فتحتيها صح 🎁',
  'إنتِ بتهزري صح؟ 😂 افتكري أهم يوم، وهتفتح على طول.'
];

const $ = id => document.getElementById(id);
let wrongCount = 0;

function updateReadingBar() {
  const bar = $('readingBar');
  if (!bar || $('site').hidden) return;

  const maxScroll =
    document.documentElement.scrollHeight - innerHeight;

  bar.style.width =
    (maxScroll > 0
      ? Math.min(100, Math.max(0, scrollY / maxScroll * 100))
      : 0) + '%';
}

addEventListener('scroll', updateReadingBar, { passive: true });
addEventListener('resize', updateReadingBar, { passive: true });

const song = $('song');

function tryUnlock() {
  const val = $('pass').value.trim();

  if (val === PASSWORD) {
    $('lockMsg').textContent = 'أهلاً بيكي ❤️';
    $('lock').classList.add('out');

    setTimeout(() => {
      $('lock').hidden = true;
      $('welcome').hidden = false;
    }, 900);
  } else {
    $('lockMsg').textContent = WRONG[wrongCount % WRONG.length];
    wrongCount++;

    const box = $('lockBox');
    box.classList.remove('shake');
    void box.offsetWidth;
    box.classList.add('shake');

    $('pass').value = '';
    $('pass').focus();
  }
}

$('enter').addEventListener('click', tryUnlock);

$('pass').addEventListener('keydown', e => {
  if (e.key === 'Enter') tryUnlock();
});

$('startBtn').addEventListener('click', () => {
  $('welcome').classList.add('out');
  $('site').hidden = false;

  setTimeout(() => {
    $('welcome').hidden = true;
  }, 900);

  [
    startHearts,
    startCounter,
    setupReveal,
    typeWriter,
    updateReadingBar
  ].forEach(fn => {
    try {
      fn();
    } catch (e) {
      console.error(e);
    }
  });

  startMusic();
});

// عداد الوقت
function startCounter() {
  const pad = n => String(n).padStart(2, '0');

  function tick() {
    const now = new Date();

    let months =
      (now.getFullYear() - START.getFullYear()) * 12 +
      now.getMonth() - START.getMonth();

    let t = new Date(START);
    t.setMonth(START.getMonth() + months);

    if (t > now) {
      months--;
      t = new Date(START);
      t.setMonth(START.getMonth() + months);
    }

    let rest = Math.max(0, Math.floor((now - t) / 1000));

    const days = Math.floor(rest / 86400);
    rest %= 86400;

    const hours = Math.floor(rest / 3600);
    rest %= 3600;

    $('cMonths').textContent = pad(months);
    $('cDays').textContent = pad(days);
    $('cHours').textContent = pad(hours);
    $('cMins').textContent = pad(Math.floor(rest / 60));
    $('cSecs').textContent = pad(rest % 60);

    const nxt = new Date(START);
    nxt.setMonth(START.getMonth() + months + 1);

    const left = Math.max(0, nxt - now);

    $('nextAnni').textContent =
      `باقي ${Math.floor(left / 864e5)} يوم و` +
      `${Math.floor(left % 864e5 / 36e5)} ساعة على شهرنا الجاي ❤️`;
  }

  tick();
  setInterval(tick, 1000);
}

// ظهور الأقسام
function setupReveal() {
  const io = new IntersectionObserver(
    entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        io.unobserve(entry.target);
      }
    }),
    { threshold: .15 }
  );

  document.querySelectorAll('.reveal').forEach(el => {
    io.observe(el);
  });
}

// القلوب المتحركة
const cv = $('fx');
const ctx = cv.getContext('2d');

let hearts = [];
let running = false;

const EMOJI = ['❤', '💗', '💖', '🤍', '💕'];

function resize() {
  cv.width = innerWidth;
  cv.height = innerHeight;
}

addEventListener('resize', resize);

function spawn(x, y, burst) {
  hearts.push({
    x: x ?? Math.random() * cv.width,
    y: y ?? cv.height + 20,
    s: 14 + Math.random() * 22,
    vy: burst ? -(2 + Math.random() * 4) : -(0.5 + Math.random() * 1.2),
    vx: burst ? (Math.random() - .5) * 6 : (Math.random() - .5) * .6,
    a: 1,
    w: Math.random() * 6,
    e: EMOJI[Math.floor(Math.random() * EMOJI.length)],
    burst
  });
}

function startHearts() {
  if (running) return;

  running = true;
  resize();

  setInterval(() => {
    if (hearts.length < 40) spawn();
  }, 500);

  (function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);

    hearts = hearts.filter(h => h.y > -40 && h.a > 0);

    hearts.forEach(h => {
      h.w += .03;
      h.x += h.vx + Math.sin(h.w) * .4;
      h.y += h.vy;

      if (h.burst) h.a -= .012;

      ctx.globalAlpha = Math.max(h.a, 0) * .75;
      ctx.font = h.s + 'px serif';
      ctx.fillText(h.e, h.x, h.y);
    });

    requestAnimationFrame(loop);
  })();
}

function burst(x, y, n = 28) {
  for (let i = 0; i < n; i++) spawn(x, y, true);
}

function burstFromEl(el) {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2);
}

// الصور وتقليبها
document.querySelectorAll('.flip').forEach(card => {
  const toggle = () => card.classList.toggle('on');

  card.addEventListener('click', toggle);

  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  });

  const ph = card.querySelector('.ph');
  const img = card.querySelector('.ph-img');
  if (!ph || !img) return;

  // لو الصورة اتحملت: نخفي الإيموجي ونعرض الصورة
  const imageOk = () => {
    ph.classList.add('has-img');
    ph.classList.remove('no-img');
  };

  // لو الصورة مش موجودة: نخفي الصورة المكسورة ونسيب الإيموجي
  const imageFail = () => {
    ph.classList.add('no-img');
    ph.classList.remove('has-img');
    console.warn('الصورة مش موجودة:', img.getAttribute('src'));
  };

  img.addEventListener('load', imageOk);
  img.addEventListener('error', imageFail);

  // لو الصورة خلصت تحميل قبل ما نضيف المستمعين
  if (img.complete) {
    if (img.naturalWidth > 0) imageOk();
    else imageFail();
  }
});

// الظرف
const env = $('envelope');

function openEnv() {
  env.classList.toggle('open');

  const opened = env.classList.contains('open');
  $('letter').classList.toggle('show', opened);

  if (opened) burstFromEl(env);
}

env.addEventListener('click', openEnv);

env.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openEnv();
  }
});

// الرسالة السرية
$('secretBtn').addEventListener('click', e => {
  $('secret').classList.add('show');
  e.target.textContent = 'السر بينّا بس 🤫❤️';
  burstFromEl($('secret'));
});

// زر القلب
$('heartBtn').addEventListener('click', e => {
  burstFromEl(e.target);
  setTimeout(() => burstFromEl($('heartBtn')), 300);

  e.target.textContent = 'وصلني.. وبحبك أكتر ❤️';
  $('heartReply').textContent =
    'كل قلب بتبعتيه بيوصل لقلبي على طول 💗';
});

// مشغل الأغنية
let songFailed = false;

function showSongError() {
  songFailed = true;
  $('playState').textContent =
    'ملف song.mp3 مش موجود بجانب index.html';
  $('playBtn').textContent = '▶';
  $('bars').classList.remove('on');
}

function syncPlayer() {
  const playing = !song.paused && !song.ended;

  $('playBtn').textContent = playing ? '❚❚' : '▶';
  $('bars').classList.toggle('on', playing);

  if (playing) {
    songFailed = false;
    $('playState').textContent = 'شغّالة دلوقتي';
  } else if (songFailed) {
    $('playState').textContent =
      'ملف song.mp3 مش موجود بجانب index.html';
  } else {
    $('playState').textContent = 'اضغطي للتشغيل';
  }
}

function handlePlayError(err) {
  if (err && err.name === 'AbortError') return;

  if (err && err.name === 'NotAllowedError') {
    // المتصفح منع التشغيل التلقائي: التشغيل اليدوي بالزرار هيشتغل
    $('playState').textContent = 'اضغطي ▶ للتشغيل';
    return;
  }

  showSongError();
}

function startMusic() {
  if (songFailed || song.error) return;

  const p = song.play();

  if (p && typeof p.then === 'function') {
    p.then(syncPlayer).catch(err => {
      handlePlayError(err);
      syncPlayer();
    });
  }
}

$('playBtn').addEventListener('click', async () => {
  if (song.paused) {
    // لو حصل خطأ قبل كده نحاول نحمّل الملف تاني
    if (songFailed || song.error) {
      songFailed = false;
      song.load();
    }

    try {
      await song.play();
    } catch (err) {
      handlePlayError(err);
    }

    syncPlayer();
  } else {
    song.pause();
    syncPlayer();
  }
});

song.addEventListener('play', syncPlayer);
song.addEventListener('playing', syncPlayer);
song.addEventListener('pause', syncPlayer);
song.addEventListener('ended', syncPlayer);

song.addEventListener('canplay', () => {
  songFailed = false;
  syncPlayer();
});

song.addEventListener('error', () => {
  showSongError();
  syncPlayer();
});

// لو الخطأ حصل قبل ما يتضاف المستمع
if (song.error || song.networkState === 3) {
  showSongError();
}

// الكتابة المتحركة
function typeWriter() {
  const el = $('typed');
  const txt = el.textContent.trim();

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  el.style.minHeight = el.offsetHeight + 'px';
  el.textContent = '';

  let i = 0;

  const timer = setInterval(() => {
    el.textContent = txt.slice(0, ++i);
    if (i >= txt.length) clearInterval(timer);
  }, 55);
}

// أسباب عشوائية
const REASONS = [
  'عشان ضحكتك بتصلّح يومي كله 😊',
  'عشان وجودك بيريّح قلبي 🤍',
  'عشان طيبتك حقيقية ومش متصنّعة 🌸',
  'عشان بتفكريني إن الدنيا لسه حلوة ✨',
  'عشان صوتك أحلى حاجة أسمعها 🎙️',
  'عشان بتخليني عايز أكون أحسن كل يوم 💪',
  'عشان إنتي إنتي.. وكفاية 💕',
  'عشان الراحة اللي بحسها في وجودك ✨',
  'عشان شخصيتك اللي مفيش منها اتنين 🌸',
  'عشان روحك الجميلة 💕',
  'عشان ضحكتك 😊',
  'عشان خفة دمك 😂',
  'عشان طريقتك في الكلام 💬',
  'عشان هبلك اللي بيضحكني 🙈',
  'عشان حلاوتك أكيد 💗'
];

let lastReason = -1;

$('reasonBtn').addEventListener('click', () => {
  let i;

  do {
    i = Math.floor(Math.random() * REASONS.length);
  } while (i === lastReason);

  lastReason = i;

  const r = $('reason');
  r.classList.remove('pop');
  void r.offsetWidth;

  r.textContent = REASONS[i];
  r.classList.add('pop');

  burstFromEl($('reasonBtn'));
});

// تأثيرات المؤشر
let lastSpark = 0;

document.addEventListener('pointermove', e => {
  if ($('site').hidden || Date.now() - lastSpark < 70) return;

  lastSpark = Date.now();

  const s = document.createElement('span');
  s.className = 'spark';
  s.textContent = ['✨', '💗', '🤍'][Math.floor(Math.random() * 3)];
  s.style.left = e.clientX + 'px';
  s.style.top = e.clientY + 'px';

  document.body.appendChild(s);
  setTimeout(() => s.remove(), 900);
});

document.addEventListener('pointerdown', e => {
  if (!$('site').hidden && !e.target.closest('button,a,.flip,.envelope')) {
    burst(e.clientX, e.clientY, 8);
  }
});

// الرسائل المختلفة
const messages = {
  happy: [
    'يا سيدي على الضحكة دي، فرحتك بالدنيا كلها والله، ويا رب دايماً مبسوطة ومرتاحة كده',
    'أحلى حاجة في الدنيا إنك تفضلي رايقة ومبسوطة، ضحكتك بتقلب مود يومي بالكامل',
    'استمري كده، لما بتبقي فرحانة بحس إن الدنيا حلوة وبسيطة'
  ],

  sad: [
    'معلش يا حبيبتي، أي يوم تقيل بيعدي، ومش لازم تشيلي هم لوحدك؛ أنا موجود في أي وقت تحبي تحكي فيه',
    'ولا يهمك، خدي نفسك كده واهدي، الدنيا مش هتقف على يوم صعب وهتظبط بإذن الله',
    'لو اليوم كله كان عكسك، أنا في ضهرك وهفضل أقولك إنك قدها وإن اللي جاي أحسن'
  ],

  tired: [
    'قفلي أي دوشة دلوقتي وريّحي دماغك شوية، مش مطلوب منك تعملي أي حاجة ولا تشرحي حاجة',
    'خدي وقتك ومراحتك على الآخر، أنا هنا مش مستعجل على أي حاجة غير إنك تبقي مرتاحة',
    'محتاجة تفصلي شوية؟ افصلي براحتك خالص، وأنا موجود وقت ما تحبي ترجعي'
  ],

  upset: [
    'مش لازم تتكلمي لو مش حابة دلوقتي، أنا فاهم ومقدر إنك ساعات بتحبي تسكتي وتلمي نفسك',
    'خدي راحتك تماماً، ولا هسألك مالك ولا هضغط عليكي... أنا جنبك لو احتجتي أي حاجة',
    'حتى وإنتي ساكتة وقافلة، وجودك غالي عندي ومش محتاج تبرير... وقت ما تحبي تحكي أنا سامعك بس ياريت تحكي'
  ],

  love: [
    'من غير مناسبة ومن غير مقدمات... بحبك جداً ووجودك في حياتي بالدنيا'
  ]
};

const messageDisplay = $('messageDisplay');
const lastMessages = {};

document.querySelectorAll('.message-card').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.message;
    const list = messages[key];

    let index = 0;

    if (list.length > 1) {
      do {
        index = Math.floor(Math.random() * list.length);
      } while (index === lastMessages[key]);
    }

    lastMessages[key] = index;
    messageDisplay.textContent = list[index];
    messageDisplay.classList.add('show');

    burstFromEl(btn);
  });
});

// الهدية
$('giftBtn').addEventListener('click', () => {
  const box = $('giftMessage');
  box.classList.toggle('show');

  $('giftBtn').textContent =
    box.classList.contains('show') ? '💝' : '🎁';

  if (box.classList.contains('show')) {
    burstFromEl($('giftBtn'));
  }
});

// النجمة
$('starBtn').addEventListener('click', () => {
  $('starMessage').classList.toggle('show');
  burstFromEl($('starBtn'));
});

// حفظ الأمنيات
const wishes = document.querySelectorAll('#wishList input');
const wishProgress = $('wishProgress');

function updateWishes() {
  let completed = 0;

  wishes.forEach((checkbox, index) => {
    checkbox.checked =
      localStorage.getItem('wish_' + index) === 'true';

    checkbox.closest('.wish').classList.toggle(
      'done',
      checkbox.checked
    );

    if (checkbox.checked) completed++;
  });

  wishProgress.textContent =
    `حققنا ${completed} من ${wishes.length} أمنيات 🌸`;
}

wishes.forEach((checkbox, index) => {
  checkbox.addEventListener('change', () => {
    localStorage.setItem('wish_' + index, checkbox.checked);
    updateWishes();

    if (checkbox.checked) {
      burstFromEl(checkbox.closest('.wish'));
    }
  });
});

updateWishes();
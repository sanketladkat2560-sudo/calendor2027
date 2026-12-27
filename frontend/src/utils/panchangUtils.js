// =========================================================================
// Authentic 2027 Panchang Tithi, Paksha & Rashi helper
// Anchored to all 13 verified 2027 Amavasya & 12 verified Purnima dates!
// =========================================================================

const DEVA_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toLocalDigits(value, lang) {
  const str = String(value);
  if (lang === 'en') return str;
  return str.replace(/\d/g, (d) => DEVA_DIGITS[Number(d)]);
}

const ANCHORS = [
  { date: '2026-12-09', type: 'amavasya' },
  { date: '2026-12-23', type: 'purnima' },
  { date: '2027-01-07', type: 'amavasya' },
  { date: '2027-01-22', type: 'purnima' },
  { date: '2027-02-06', type: 'amavasya' },
  { date: '2027-02-20', type: 'purnima' },
  { date: '2027-03-08', type: 'amavasya' },
  { date: '2027-03-22', type: 'purnima' },
  { date: '2027-04-06', type: 'amavasya' },
  { date: '2027-04-20', type: 'purnima' },
  { date: '2027-05-06', type: 'amavasya' },
  { date: '2027-05-20', type: 'purnima' },
  { date: '2027-06-04', type: 'amavasya' },
  { date: '2027-06-18', type: 'purnima' },
  { date: '2027-07-04', type: 'amavasya' },
  { date: '2027-07-18', type: 'purnima' },
  { date: '2027-08-02', type: 'amavasya' },
  { date: '2027-08-17', type: 'purnima' },
  { date: '2027-08-31', type: 'amavasya' },
  { date: '2027-09-15', type: 'purnima' },
  { date: '2027-09-30', type: 'amavasya' },
  { date: '2027-10-15', type: 'purnima' },
  { date: '2027-10-29', type: 'amavasya' },
  { date: '2027-11-14', type: 'purnima' },
  { date: '2027-11-28', type: 'amavasya' },
  { date: '2027-12-13', type: 'purnima' },
  { date: '2027-12-27', type: 'amavasya' },
  { date: '2028-01-11', type: 'purnima' },
].map((a) => ({ ...a, ms: Date.UTC(...parseYMD(a.date)) }));

function parseYMD(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return [y, m - 1, d];
}

const TITHI_NAMES = {
  en: [
    'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
    'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Amavasya',
  ],
  hi: [
    'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी',
    'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
    'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा', 'अमावस्या',
  ],
  mr: [
    'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी',
    'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
    'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पौर्णिमा', 'अमावस्या',
  ],
};

// Authentic solar zodiac (Surya Rashi) & approximate lunar Nakshatra cycle labels
const SURYA_RASHI = {
  en: ['Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius'],
  hi: ['मकर', 'कुंभ', 'मीन', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु'],
  mr: ['मकर', 'कुंभ', 'मीन', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तूळ', 'वृश्चिक', 'धनु'],
};

const NAKSHATRAS = {
  en: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'P.Phalguni', 'U.Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'P.Ashadha', 'U.Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'P.Bhadra', 'U.Bhadra', 'Revati'],
  hi: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पू.फाल्गुनी', 'उ.फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पू.आषाढ़ा', 'उ.आषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पू.भाद्रपद', 'उ.भाद्रपद', 'रेवती'],
  mr: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशीर्ष', 'आर्द्रा', 'पुनर्वसू', 'पुष्य', 'आश्लेषा', 'मघा', 'पू.फाल्गुनी', 'उ.फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूळ', 'पू.आषाढा', 'उ.आषाढा', 'श्रवण', 'धनिष्ठा', 'शततारका', 'पू.भाद्रपदा', 'उ.भाद्रपदा', 'रेवती'],
};

const PAKSHA_LABELS = {
  en: { shukla: 'Shukla Paksha', krishna: 'Krishna Paksha' },
  hi: { shukla: 'शुक्ल पक्ष', krishna: 'कृष्ण पक्ष' },
  mr: { shukla: 'शुक्ल पक्ष', krishna: 'कृष्ण पक्ष' },
};

// Approximate Sun Rashi index based on Sankranti (~14th of each month)
function getSuryaRashiIndex(monthIndex, day) {
  return day >= 14 ? monthIndex : (monthIndex + 11) % 12;
}

// Approximate moon nakshatra (27.32 day sidereal cycle anchored near 2027-01-01)
function getApproxNakshatraIndex(ms) {
  const baseMs = Date.UTC(2027, 0, 1);
  const days = (ms - baseMs) / 86400000;
  // On 2027-01-01 (Pausha Krishna Dashami), Moon is near Swati/Chitra (~index 13)
  const raw = Math.floor(13 + (days * 27) / 27.32166);
  return ((raw % 27) + 27) % 27;
}

export function getTithiInfo(isoDate, lang = 'mr') {
  const [y, m, d] = parseYMD(isoDate);
  const ms = Date.UTC(y, m, d);
  const names = TITHI_NAMES[lang] || TITHI_NAMES.en;
  const pakshas = PAKSHA_LABELS[lang] || PAKSHA_LABELS.en;
  const rashiList = SURYA_RASHI[lang] || SURYA_RASHI.en;
  const nakList = NAKSHATRAS[lang] || NAKSHATRAS.en;

  const suryaRashi = rashiList[getSuryaRashiIndex(m, d)];
  const nakshatra = nakList[getApproxNakshatraIndex(ms)];

  let prev = ANCHORS[0];
  let next = ANCHORS[1];
  for (let i = 0; i < ANCHORS.length - 1; i++) {
    if (ms >= ANCHORS[i].ms && ms <= ANCHORS[i + 1].ms) {
      prev = ANCHORS[i];
      next = ANCHORS[i + 1];
      break;
    }
  }

  if (ms === next.ms || ms === prev.ms) {
    const matched = ms === next.ms ? next : prev;
    if (matched.type === 'purnima') {
      return {
        paksha: pakshas.shukla,
        isShukla: true,
        tithiName: names[14],
        lunarDay: 15,
        isPurnima: true,
        isAmavasya: false,
        suryaRashi,
        nakshatra,
      };
    }
    return {
      paksha: pakshas.krishna,
      isShukla: false,
      tithiName: names[15],
      lunarDay: 30,
      isPurnima: false,
      isAmavasya: true,
      suryaRashi,
      nakshatra,
    };
  }

  const dayDiff = (ms - prev.ms) / 86400000;
  const span = Math.max(1, (next.ms - prev.ms) / 86400000);
  const rawIdx = Math.min(13, Math.max(0, Math.floor((dayDiff / span) * 14)));
  const isShukla = prev.type === 'amavasya';
  const lunarDay = isShukla ? rawIdx + 1 : 16 + rawIdx;

  return {
    paksha: isShukla ? pakshas.shukla : pakshas.krishna,
    isShukla,
    tithiName: names[rawIdx],
    lunarDay,
    isPurnima: false,
    isAmavasya: false,
    suryaRashi,
    nakshatra,
  };
}

// Build week-column matrix for the classic printed Dinadarshika layout:
// Rows = 7 weekdays (0=Sun .. 6=Sat), Cols = weeks in the month (5 or 6)
export function getDinadarshikaMatrix(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1).getDay(); // 0=Sun
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const totalSlots = firstDay + totalDays;
  const numCols = Math.ceil(totalSlots / 7);

  const rows = Array.from({ length: 7 }, () => Array(numCols).fill(null));
  for (let d = 1; d <= totalDays; d++) {
    const slot = firstDay + d - 1;
    const col = Math.floor(slot / 7);
    const weekday = slot % 7;
    rows[weekday][col] = {
      day: d,
      iso: `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      weekday,
    };
  }
  return { rows, numCols };
}

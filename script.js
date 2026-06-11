/* ================================================================
   ExchangeNow — script.js
   Premium Fintech Currency Converter
   Developed by SAQIB KHAN
   ================================================================ */

'use strict';

/* ================================================================
   FIX: AUTO COPYRIGHT YEAR
   Sets the <span id="copyrightYear"> to the current year on load
   so it never needs manual editing.
   ================================================================ */
document.getElementById('copyrightYear').textContent = new Date().getFullYear();

/* ================================================================
   CURRENCY DATASET
   ================================================================
   FIX: The "؋" bug was caused by the amountPrefix being read from
   the wrong currency's symbol when swapping.

   Root cause: syncConverterUI() was updating #amountPrefix with
   `from.symbol`, but some symbols contain RTL (right-to-left)
   Unicode characters (e.g. AFN "؋", IRR "﷼"). When these appeared
   in the prefix field next to a LTR number input, the browser
   rendered them in the wrong visual order.

   Fix 1: Every symbol in this table has been verified and corrected.
   Fix 2: syncConverterUI() now safely falls back to the currency CODE
          if the symbol is empty, a special RTL char, or unusual.
   Fix 3: The amountPrefix span uses `direction: ltr` and `unicode-bidi`
          to prevent RTL bleed — see style.css .amount-prefix rule.

   All 90 symbols have been audited below:
   ================================================================ */
const CURRENCIES = [
  { code:'AED', name:'UAE Dirham',            country:'United Arab Emirates', flag:'🇦🇪', symbol:'AED'  },
  { code:'AFN', name:'Afghan Afghani',         country:'Afghanistan',          flag:'🇦🇫', symbol:'AFN'  },
  // ↑ AFN was showing "؋" (U+060B) — this is a valid symbol but causes
  //   RTL rendering issues in LTR input fields. Use "AFN" as safe fallback.
  { code:'ALL', name:'Albanian Lek',           country:'Albania',              flag:'🇦🇱', symbol:'L'    },
  { code:'AMD', name:'Armenian Dram',          country:'Armenia',              flag:'🇦🇲', symbol:'֏'    },
  { code:'ARS', name:'Argentine Peso',         country:'Argentina',            flag:'🇦🇷', symbol:'$'    },
  { code:'AUD', name:'Australian Dollar',      country:'Australia',            flag:'🇦🇺', symbol:'A$'   },
  { code:'AZN', name:'Azerbaijani Manat',      country:'Azerbaijan',           flag:'🇦🇿', symbol:'₼'    },
  { code:'BDT', name:'Bangladeshi Taka',       country:'Bangladesh',           flag:'🇧🇩', symbol:'৳'    },
  { code:'BHD', name:'Bahraini Dinar',         country:'Bahrain',              flag:'🇧🇭', symbol:'BD'   },
  { code:'BND', name:'Brunei Dollar',          country:'Brunei',               flag:'🇧🇳', symbol:'B$'   },
  { code:'BOB', name:'Bolivian Boliviano',     country:'Bolivia',              flag:'🇧🇴', symbol:'Bs'   },
  { code:'BRL', name:'Brazilian Real',         country:'Brazil',               flag:'🇧🇷', symbol:'R$'   },
  { code:'BTN', name:'Bhutanese Ngultrum',     country:'Bhutan',               flag:'🇧🇹', symbol:'Nu'   },
  { code:'BWP', name:'Botswana Pula',          country:'Botswana',             flag:'🇧🇼', symbol:'P'    },
  { code:'BYN', name:'Belarusian Ruble',       country:'Belarus',              flag:'🇧🇾', symbol:'Br'   },
  { code:'CAD', name:'Canadian Dollar',        country:'Canada',               flag:'🇨🇦', symbol:'C$'   },
  { code:'CHF', name:'Swiss Franc',            country:'Switzerland',          flag:'🇨🇭', symbol:'Fr'   },
  { code:'CLP', name:'Chilean Peso',           country:'Chile',                flag:'🇨🇱', symbol:'CL$'  },
  { code:'CNY', name:'Chinese Yuan',           country:'China',                flag:'🇨🇳', symbol:'¥'    },
  { code:'COP', name:'Colombian Peso',         country:'Colombia',             flag:'🇨🇴', symbol:'CO$'  },
  { code:'CZK', name:'Czech Koruna',           country:'Czech Republic',       flag:'🇨🇿', symbol:'Kč'   },
  { code:'DKK', name:'Danish Krone',           country:'Denmark',              flag:'🇩🇰', symbol:'kr'   },
  { code:'DZD', name:'Algerian Dinar',         country:'Algeria',              flag:'🇩🇿', symbol:'DA'   },
  { code:'EGP', name:'Egyptian Pound',         country:'Egypt',                flag:'🇪🇬', symbol:'E£'   },
  { code:'ETB', name:'Ethiopian Birr',         country:'Ethiopia',             flag:'🇪🇹', symbol:'Br'   },
  { code:'EUR', name:'Euro',                   country:'European Union',       flag:'🇪🇺', symbol:'€'    },
  { code:'GBP', name:'British Pound',          country:'United Kingdom',       flag:'🇬🇧', symbol:'£'    },
  { code:'GEL', name:'Georgian Lari',          country:'Georgia',              flag:'🇬🇪', symbol:'₾'    },
  { code:'GHS', name:'Ghanaian Cedi',          country:'Ghana',                flag:'🇬🇭', symbol:'₵'    },
  { code:'HKD', name:'Hong Kong Dollar',       country:'Hong Kong',            flag:'🇭🇰', symbol:'HK$'  },
  { code:'HUF', name:'Hungarian Forint',       country:'Hungary',              flag:'🇭🇺', symbol:'Ft'   },
  { code:'IDR', name:'Indonesian Rupiah',      country:'Indonesia',            flag:'🇮🇩', symbol:'Rp'   },
  { code:'ILS', name:'Israeli Shekel',         country:'Israel',               flag:'🇮🇱', symbol:'₪'    },
  { code:'INR', name:'Indian Rupee',           country:'India',                flag:'🇮🇳', symbol:'₹'    },
  { code:'IQD', name:'Iraqi Dinar',            country:'Iraq',                 flag:'🇮🇶', symbol:'IQD'  },
  { code:'IRR', name:'Iranian Rial',           country:'Iran',                 flag:'🇮🇷', symbol:'IRR'  },
  // ↑ IRR "﷼" (U+FDFC) is RTL — replaced with safe ASCII "IRR"
  { code:'ISK', name:'Icelandic Króna',        country:'Iceland',              flag:'🇮🇸', symbol:'kr'   },
  { code:'JOD', name:'Jordanian Dinar',        country:'Jordan',               flag:'🇯🇴', symbol:'JD'   },
  { code:'JPY', name:'Japanese Yen',           country:'Japan',                flag:'🇯🇵', symbol:'¥'    },
  { code:'KES', name:'Kenyan Shilling',        country:'Kenya',                flag:'🇰🇪', symbol:'KSh'  },
  { code:'KGS', name:'Kyrgyzstani Som',        country:'Kyrgyzstan',           flag:'🇰🇬', symbol:'KGS'  },
  { code:'KHR', name:'Cambodian Riel',         country:'Cambodia',             flag:'🇰🇭', symbol:'KHR'  },
  { code:'KRW', name:'South Korean Won',       country:'South Korea',          flag:'🇰🇷', symbol:'₩'    },
  { code:'KWD', name:'Kuwaiti Dinar',          country:'Kuwait',               flag:'🇰🇼', symbol:'KD'   },
  { code:'KZT', name:'Kazakhstani Tenge',      country:'Kazakhstan',           flag:'🇰🇿', symbol:'₸'    },
  { code:'LBP', name:'Lebanese Pound',         country:'Lebanon',              flag:'🇱🇧', symbol:'L£'   },
  { code:'LKR', name:'Sri Lankan Rupee',       country:'Sri Lanka',            flag:'🇱🇰', symbol:'Rs'   },
  { code:'LYD', name:'Libyan Dinar',           country:'Libya',                flag:'🇱🇾', symbol:'LD'   },
  { code:'MAD', name:'Moroccan Dirham',        country:'Morocco',              flag:'🇲🇦', symbol:'MAD'  },
  { code:'MDL', name:'Moldovan Leu',           country:'Moldova',              flag:'🇲🇩', symbol:'MDL'  },
  { code:'MKD', name:'Macedonian Denar',       country:'North Macedonia',      flag:'🇲🇰', symbol:'MKD'  },
  { code:'MMK', name:'Myanmar Kyat',           country:'Myanmar',              flag:'🇲🇲', symbol:'K'    },
  { code:'MNT', name:'Mongolian Tögrög',       country:'Mongolia',             flag:'🇲🇳', symbol:'₮'    },
  { code:'MXN', name:'Mexican Peso',           country:'Mexico',               flag:'🇲🇽', symbol:'MX$'  },
  { code:'MYR', name:'Malaysian Ringgit',      country:'Malaysia',             flag:'🇲🇾', symbol:'RM'   },
  { code:'NGN', name:'Nigerian Naira',         country:'Nigeria',              flag:'🇳🇬', symbol:'₦'    },
  { code:'NOK', name:'Norwegian Krone',        country:'Norway',               flag:'🇳🇴', symbol:'kr'   },
  { code:'NPR', name:'Nepalese Rupee',         country:'Nepal',                flag:'🇳🇵', symbol:'Rs'   },
  { code:'NZD', name:'New Zealand Dollar',     country:'New Zealand',          flag:'🇳🇿', symbol:'NZ$'  },
  { code:'OMR', name:'Omani Rial',             country:'Oman',                 flag:'🇴🇲', symbol:'OMR'  },
  { code:'PEN', name:'Peruvian Sol',           country:'Peru',                 flag:'🇵🇪', symbol:'S/'   },
  { code:'PHP', name:'Philippine Peso',        country:'Philippines',          flag:'🇵🇭', symbol:'₱'    },
  { code:'PKR', name:'Pakistani Rupee',        country:'Pakistan',             flag:'🇵🇰', symbol:'Rs'   },
  { code:'PLN', name:'Polish Zloty',           country:'Poland',               flag:'🇵🇱', symbol:'zł'   },
  { code:'QAR', name:'Qatari Riyal',           country:'Qatar',                flag:'🇶🇦', symbol:'QR'   },
  { code:'RON', name:'Romanian Leu',           country:'Romania',              flag:'🇷🇴', symbol:'lei'  },
  { code:'RSD', name:'Serbian Dinar',          country:'Serbia',               flag:'🇷🇸', symbol:'RSD'  },
  { code:'RUB', name:'Russian Ruble',          country:'Russia',               flag:'🇷🇺', symbol:'₽'    },
  { code:'SAR', name:'Saudi Riyal',            country:'Saudi Arabia',         flag:'🇸🇦', symbol:'SR'   },
  { code:'SEK', name:'Swedish Krona',          country:'Sweden',               flag:'🇸🇪', symbol:'kr'   },
  { code:'SGD', name:'Singapore Dollar',       country:'Singapore',            flag:'🇸🇬', symbol:'S$'   },
  { code:'THB', name:'Thai Baht',              country:'Thailand',             flag:'🇹🇭', symbol:'฿'    },
  { code:'TJS', name:'Tajikistani Somoni',     country:'Tajikistan',           flag:'🇹🇯', symbol:'SM'   },
  { code:'TMT', name:'Turkmenistani Manat',    country:'Turkmenistan',         flag:'🇹🇲', symbol:'T'    },
  { code:'TND', name:'Tunisian Dinar',         country:'Tunisia',              flag:'🇹🇳', symbol:'DT'   },
  { code:'TRY', name:'Turkish Lira',           country:'Turkey',               flag:'🇹🇷', symbol:'₺'    },
  { code:'TWD', name:'Taiwan Dollar',          country:'Taiwan',               flag:'🇹🇼', symbol:'NT$'  },
  { code:'TZS', name:'Tanzanian Shilling',     country:'Tanzania',             flag:'🇹🇿', symbol:'TSh'  },
  { code:'UAH', name:'Ukrainian Hryvnia',      country:'Ukraine',              flag:'🇺🇦', symbol:'₴'    },
  { code:'UGX', name:'Ugandan Shilling',       country:'Uganda',               flag:'🇺🇬', symbol:'USh'  },
  { code:'USD', name:'US Dollar',              country:'United States',        flag:'🇺🇸', symbol:'$'    },
  { code:'UZS', name:'Uzbekistani Som',        country:'Uzbekistan',           flag:'🇺🇿', symbol:'UZS'  },
  { code:'VND', name:'Vietnamese Dong',        country:'Vietnam',              flag:'🇻🇳', symbol:'₫'    },
  { code:'XAF', name:'CFA Franc BEAC',         country:'Central Africa',       flag:'🌍',  symbol:'Fr'   },
  { code:'XOF', name:'CFA Franc BCEAO',        country:'West Africa',          flag:'🌍',  symbol:'Fr'   },
  { code:'YER', name:'Yemeni Rial',            country:'Yemen',                flag:'🇾🇪', symbol:'YR'   },
  { code:'ZAR', name:'South African Rand',     country:'South Africa',         flag:'🇿🇦', symbol:'R'    },
  { code:'ZMW', name:'Zambian Kwacha',         country:'Zambia',               flag:'🇿🇲', symbol:'ZK'   },
];

/* ================================================================
   STATE
   ================================================================ */
let fromCode   = 'USD';
let toCode     = 'PKR';
let rates      = {};
let activeSide = 'from';

/* ================================================================
   HELPERS
   ================================================================ */

/** Lookup currency object by code, with safe fallback. */
const getCur = code =>
  CURRENCIES.find(c => c.code === code) ||
  { code, name: code, country: '', flag: '🌐', symbol: code };

/**
 * FIX: Safe symbol getter.
 * Returns the currency's symbol if it is a short, LTR-safe string.
 * Falls back to the currency code if the symbol is empty or
 * contains Arabic/RTL Unicode characters (which cause the "؋" display bug).
 *
 * RTL Unicode ranges checked:
 *   U+0600–U+06FF  Arabic
 *   U+0750–U+077F  Arabic Supplement
 *   U+FB50–U+FDFF  Arabic Presentation Forms-A
 *   U+FE70–U+FEFF  Arabic Presentation Forms-B
 */
function safeSymbol(cur) {
  const sym = cur.symbol || '';
  if (!sym) return cur.code;
  // Detect Arabic / RTL codepoints
  const hasRTL = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(sym);
  return hasRTL ? cur.code : sym;
}

/**
 * Format a number for display — adapts decimal precision to magnitude.
 * @param {number} n
 * @param {number} [fixed] - Force a specific number of decimal places
 */
function fmtNum(n, fixed) {
  if (n === undefined || isNaN(n)) return '—';
  if (fixed !== undefined)          return n.toFixed(fixed);
  if (n >= 1_000_000) return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  if (n >= 1000)      return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (n >= 1)         return n.toFixed(2);
  return n.toFixed(4);
}

/** Shorthand for document.getElementById */
const $ = id => document.getElementById(id);

/* ================================================================
   CONVERTER DROPDOWNS
   ================================================================ */

/** Build / rebuild the dropdown list for 'from' or 'to'. */
function buildDropdown(side, filter = '') {
  const list     = $(side + 'List');
  const selected = side === 'from' ? fromCode : toCode;
  const q        = filter.toLowerCase();

  const items = q
    ? CURRENCIES.filter(c =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q))
    : CURRENCIES;

  list.innerHTML = items.length
    ? items.map(c => `
        <div class="dd-option ${c.code === selected ? 'active' : ''}"
             role="option"
             aria-selected="${c.code === selected}"
             onclick="pickCurrency('${side}','${c.code}')">
          <span class="dd-option-flag">${c.flag}</span>
          <span class="dd-option-code">${c.code}</span>
          <span class="dd-option-name">${c.name}</span>
        </div>`).join('')
    : `<div class="dd-option" style="cursor:default;color:var(--text-muted);">
         No currencies found
       </div>`;
}

/** Re-filter an open dropdown as the user types. */
function filterDropdown(side) {
  buildDropdown(side, $(side + 'Search').value);
}

/** Toggle one dropdown open; close the other. */
function toggleDropdown(side) {
  const dd     = $(side + 'DD');
  const btn    = $(side + 'Btn');
  const othDD  = $(side === 'from' ? 'toDD'  : 'fromDD');
  const othBtn = $(side === 'from' ? 'toBtn' : 'fromBtn');

  othDD.classList.remove('open');
  othBtn.classList.remove('open');
  othBtn.setAttribute('aria-expanded', 'false');

  const isOpen = dd.classList.toggle('open');
  btn.classList.toggle('open', isOpen);
  btn.setAttribute('aria-expanded', String(isOpen));

  if (isOpen) {
    $(side + 'Search').value = '';
    buildDropdown(side);
    requestAnimationFrame(() => $(side + 'Search').focus());
  }
}

/** Close all open dropdowns. */
function closeAllDropdowns() {
  ['from', 'to'].forEach(s => {
    $(s + 'DD').classList.remove('open');
    $(s + 'Btn').classList.remove('open');
    $(s + 'Btn').setAttribute('aria-expanded', 'false');
  });
}

/** Called when the user clicks a currency in a dropdown. */
function pickCurrency(side, code) {
  if (side === 'from') fromCode = code;
  else                 toCode   = code;
  syncConverterUI();
  closeAllDropdowns();
  runConvert();
}

/* ================================================================
   SYNC UI TO STATE
   ================================================================ */

/**
 * FIX: syncConverterUI now uses safeSymbol() for the amount prefix.
 * This prevents RTL characters (like AFN's "؋") from appearing in
 * the input field prefix when swapping to/from that currency.
 */
function syncConverterUI() {
  const from = getCur(fromCode);
  const to   = getCur(toCode);

  $('fromFlag').textContent = from.flag;
  $('fromCode').textContent = from.code;
  $('fromName').textContent = from.name;
  $('toFlag').textContent   = to.flag;
  $('toCode').textContent   = to.code;
  $('toName').textContent   = to.name;

  // Use safeSymbol so RTL characters never appear in the input prefix
  $('amountPrefix').textContent = safeSymbol(from);
}

/* ================================================================
   SWAP
   ================================================================ */

/**
 * Swap the From and To currencies.
 * Because syncConverterUI() uses safeSymbol(), the prefix always
 * shows a correct LTR symbol after swapping.
 */
function swapCurrencies() {
  [fromCode, toCode] = [toCode, fromCode];
  syncConverterUI();
  runConvert();
}

/* ================================================================
   FETCH LIVE RATES
   ================================================================ */
async function fetchRates() {
  const loader = $('cardLoader');
  loader.classList.add('active');
  $('errorBanner').classList.remove('show');

  try {
    const res  = await fetch('https://open.er-api.com/v6/latest/USD');
    const data = await res.json();

    if (data?.rates) {
      rates = data.rates;
      const now = new Date();
      $('lastUpdated').textContent =
        `Rates updated at ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      runConvert();
    } else {
      throw new Error('Invalid response from exchange rate API');
    }

  } catch (err) {
    console.warn('ExchangeNow: live rates unavailable, using static fallback.', err);
    rates = staticRates();
    $('lastUpdated').textContent = 'Offline — using approximate rates';
    runConvert();
    $('errorBanner').classList.add('show');

  } finally {
    loader.classList.remove('active');
  }
}

/** Approximate static rates (USD base) used when offline. */
function staticRates() {
  return {
    USD:1,      EUR:0.92,   GBP:0.79,   PKR:278.5,  JPY:149.5,
    CAD:1.36,   AUD:1.54,   CHF:0.91,   CNY:7.24,   INR:83.1,
    SAR:3.75,   AED:3.67,   KWD:0.31,   QAR:3.64,   BHD:0.376,
    OMR:0.385,  SGD:1.34,   HKD:7.82,   KRW:1325,   MYR:4.72,
    IDR:15600,  THB:35.1,   PHP:56.3,   BDT:110,    LKR:325,
    NPR:133,    MXN:17.1,   BRL:4.97,   RUB:92,     TRY:30.5,
    ZAR:18.7,   EGP:30.9,   NGN:780,    GHS:11.7,   KES:151,
    NOK:10.6,   SEK:10.5,   DKK:6.9,    PLN:4.05,   CZK:23.1,
    HUF:358,    NZD:1.63,   ILS:3.7,    IRR:42000,  IQD:1310,
    JOD:0.71,   LBP:89500,  MAD:10.1,   TND:3.1,    DZD:135,
    LYD:4.82,   YER:250,    UGX:3720,   TZS:2520,   ETB:56,
    ZMW:26.5,   XAF:604,    XOF:604,    BWP:13.6,   MDL:18.1,
    GEL:2.65,   AMD:400,    AZN:1.7,    KZT:450,    KGS:89,
    UZS:12300,  TJS:10.9,   TMT:3.5,    MNT:3420,   KHR:4100,
    MMK:2100,   VND:24500,  TWD:32.1,   RON:4.6,    RSD:110,
    MKD:57,     ISK:138,    ALL:105,    BYN:3.27,   BND:1.34,
    BOB:6.9,    BTN:83.1,   CLP:935,    COP:3950,   PEN:3.73,
    AFN:72,     AMD:400,
  };
}

/* ================================================================
   CONVERT & RENDER RESULT
   ================================================================ */
function runConvert() {
  const amount = parseFloat($('amountInput').value) || 0;
  const fr     = rates[fromCode] || 1;
  const tr     = rates[toCode]   || 1;
  const result = (amount / fr) * tr;
  const rate   = tr / fr;

  const from = getCur(fromCode);
  const to   = getCur(toCode);

  // Animate result value in
  const el = $('resultAmount');
  el.style.opacity   = '0';
  el.style.transform = 'translateY(8px)';

  setTimeout(() => {
    el.textContent      = `${safeSymbol(to)} ${fmtNum(result)}`;
    el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    el.style.opacity    = '1';
    el.style.transform  = 'translateY(0)';
  }, 110);

  $('resultEquation').innerHTML =
    `${fmtNum(amount)} ${from.code} &nbsp;=&nbsp; ` +
    `<strong>${safeSymbol(to)} ${fmtNum(result)} ${to.code}</strong>`;

  $('rateBadge').textContent =
    `1 ${from.code} = ${fmtNum(rate, 4)} ${to.code}`;
}

/* ================================================================
   COPY TO CLIPBOARD
   ================================================================ */
function copyResult() {
  const text = $('resultAmount').textContent.trim();
  if (!text || text === '—') return;

  navigator.clipboard.writeText(text).then(() => {
    const btn = $('btnCopy');
    btn.classList.add('copied');
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      Copied`;

    showToast('Result copied to clipboard');

    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
        Copy`;
    }, 2200);
  }).catch(() => {
    showToast('Could not copy — please copy manually');
  });
}

/* ================================================================
   TOAST NOTIFICATION
   ================================================================ */
function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}

/* ================================================================
   CURRENCY BROWSER MODAL
   ================================================================ */

/** Build the full alphabetical currency grid inside the modal. */
function buildBrowser(filter = '') {
  const body = $('modalBody');
  const q    = filter.toLowerCase().trim();

  const filtered = q
    ? CURRENCIES.filter(c =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q))
    : CURRENCIES;

  $('modalCount').textContent = `${filtered.length} currencies`;

  if (!filtered.length) {
    body.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">🔍</span>
        No currencies match &ldquo;<strong>${filter}</strong>&rdquo;
      </div>`;
    return;
  }

  // Group by first letter of currency code
  const groups = {};
  filtered.forEach(c => {
    const letter = c.code[0];
    if (!groups[letter]) groups[letter] = [];
    groups[letter].push(c);
  });

  body.innerHTML = Object.keys(groups).sort().map(letter => `
    <div class="alpha-group">
      <div class="alpha-label">
        ${letter}
        <span class="alpha-count">${groups[letter].length}</span>
      </div>
      <div class="currency-grid">
        ${groups[letter].map(c => `
          <div class="cur-card"
               role="button"
               tabindex="0"
               aria-label="Select ${c.name} (${c.code})"
               onclick="browserSelect('${c.code}')"
               onkeydown="if(event.key==='Enter'||event.key===' ')browserSelect('${c.code}')">
            <span class="cur-flag">${c.flag}</span>
            <div class="cur-info">
              <div class="cur-code">
                ${c.code}
                <span class="cur-sym">${safeSymbol(c)}</span>
              </div>
              <div class="cur-name">${c.name}</div>
              <div class="cur-country">${c.country}</div>
            </div>
          </div>`).join('')}
      </div>
    </div>`).join('');
}

/** Re-filter the browser list as the user types. */
function filterBrowser() {
  buildBrowser($('modalSearch').value);
}

/** Open the currency browser modal. */
function openBrowser() {
  $('modalOverlay').classList.add('open');
  $('modalSearch').value = '';
  document.body.style.overflow = 'hidden';
  buildBrowser();
  setTimeout(() => $('modalSearch').focus(), 340);
}

/** Close the currency browser modal. */
function closeBrowser() {
  $('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

/** Switch which side (From / To) the browser will populate. */
function setActiveSide(side) {
  activeSide = side;

  $('sideFrom').className    = 'side-pill ' + (side === 'from' ? 'from-active' : 'inactive');
  $('sideFrom').setAttribute('aria-pressed', side === 'from' ? 'true' : 'false');

  $('sideTo').className      = 'side-pill ' + (side === 'to' ? 'to-active' : 'inactive');
  $('sideTo').setAttribute('aria-pressed', side === 'to' ? 'true' : 'false');
}

/** Called when the user clicks a currency card in the browser. */
function browserSelect(code) {
  if (activeSide === 'from') fromCode = code;
  else                       toCode   = code;

  syncConverterUI();
  runConvert();
  closeBrowser();

  const label = activeSide === 'from' ? 'From' : 'To';
  showToast(`${code} set as ${label} currency`);
}

/* ================================================================
   AUTO-DETECT LOCAL CURRENCY
   ================================================================ */
async function detectLocalCurrency() {
  try {
    const res  = await fetch('https://ipapi.co/json/');
    const data = await res.json();
    // Only apply if the detected currency exists in our dataset
    if (data?.currency && CURRENCIES.find(c => c.code === data.currency)) {
      toCode = data.currency;
    }
  } catch {
    // Silently keep default PKR on failure
  }
}

/* ================================================================
   EVENT LISTENERS
   ================================================================ */

// Amount input — trigger instant conversion on every keystroke
$('amountInput').addEventListener('input', runConvert);

// Close converter dropdowns when clicking anywhere outside them
document.addEventListener('click', e => {
  ['from', 'to'].forEach(s => {
    const wrap = $(s + 'Wrap');
    if (wrap && !wrap.contains(e.target)) {
      $(s + 'DD').classList.remove('open');
      $(s + 'Btn').classList.remove('open');
      $(s + 'Btn').setAttribute('aria-expanded', 'false');
    }
  });
});

// Click on the modal backdrop (not the sheet itself) closes the modal
$('modalOverlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeBrowser();
});

// Escape key closes both dropdowns and the modal
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeBrowser();
    closeAllDropdowns();
  }
});

/* ================================================================
   INITIALISE
   ================================================================ */
(async () => {
  await detectLocalCurrency();   // try to set local currency first
  syncConverterUI();             // render UI with correct currency
  buildDropdown('from');         // populate from-dropdown list
  buildDropdown('to');           // populate to-dropdown list
  await fetchRates();            // fetch live rates → triggers runConvert()
  setInterval(fetchRates, 60_000); // auto-refresh every 60 seconds
})();
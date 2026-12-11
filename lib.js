// Amer Karim Water of Crystallisation - hydrated salts from a mass loss, and the formula back again (no DOM)
(function (root) {
  'use strict';

  var AR = {
    H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5,
    K: 39, Ca: 40, Fe: 56, Cu: 63.5, Zn: 65, Ba: 137
  };
  var WATER_M = 18;

  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }

  // A formula reader for the salts the course uses: element symbols, counts and brackets
  function counts(formula) {
    var text = String(formula || '').replace(/\s+/g, '');
    if (!text) throw new Error('اكتب صيغة الملح اللامائي');
    var i = 0;
    function number() {
      var start = i;
      while (i < text.length && /[0-9]/.test(text[i])) i++;
      return start === i ? 1 : Number(text.slice(start, i));
    }
    function group() {
      var out = {};
      function add(s, n) { out[s] = (out[s] || 0) + n; }
      while (i < text.length) {
        var ch = text[i];
        if (ch === '(') {
          i++;
          var inner = group();
          if (text[i] !== ')') throw new Error('قوس مش مقفول في ' + text);
          i++;
          var mult = number();
          Object.keys(inner).forEach(function (k) { add(k, inner[k] * mult); });
        } else if (ch === ')') {
          return out;
        } else if (/[A-Z]/.test(ch)) {
          var sym = ch; i++;
          while (i < text.length && /[a-z]/.test(text[i])) { sym += text[i]; i++; }
          if (!AR[sym]) throw new Error('العنصر ' + sym + ' مش في الجدول');
          add(sym, number());
        } else {
          throw new Error('حرف مش متوقع في الصيغة: ' + ch);
        }
      }
      return out;
    }
    var result = group();
    if (i !== text.length) throw new Error('الصيغة ' + text + ' مش مظبوطة');
    return result;
  }

  function molarMass(formula) {
    var c = counts(formula);
    var total = 0;
    Object.keys(c).forEach(function (s) { total += AR[s] * c[s]; });
    if (!(total > 0)) throw new Error('الصيغة مفيهاش ذرات معروفة');
    return total;
  }

  // How much of the hydrate was water, from the mass before and after heating
  function waterPercent(massHydrate, massAnhydrous) {
    var h = pos(massHydrate, 'كتلة الملح المتهدرت');
    var a = pos(massAnhydrous, 'كتلة الملح بعد التسخين');
    if (a >= h) throw new Error('كتلة الملح بعد التسخين لازم تكون أقل، لأن الماء اتطاير');
    return (h - a) / h * 100;
  }

  // The moles of water per mole of the anhydrous salt
  function watersOfCrystallisation(massHydrate, massAnhydrous, anhydrousFormula) {
    var h = pos(massHydrate, 'كتلة الملح المتهدرت');
    var a = pos(massAnhydrous, 'كتلة الملح بعد التسخين');
    if (a >= h) throw new Error('كتلة الملح بعد التسخين لازم تكون أقل، لأن الماء اتطاير');
    var M = molarMass(anhydrousFormula);
    var molesSalt = a / M;
    var molesWater = (h - a) / WATER_M;
    var n = molesWater / molesSalt;
    var rounded = Math.round(n);
    return {
      anhydrousMolarMass: M,
      molesSalt: molesSalt,
      molesWater: molesWater,
      n: n,
      nearestWhole: rounded,
      closeToWhole: Math.abs(n - rounded) < 0.1
    };
  }

  // The formula written with its water: CuSO4 with n = 5 becomes CuSO4·5H2O
  function hydrateFormula(anhydrousFormula, n) {
    var k = Number(n);
    if (!isFinite(k) || k !== Math.round(k) || k < 1) throw new Error('عدد جزيئات الماء لازم يكون عدد صحيح من 1 وطالع');
    counts(anhydrousFormula);
    return String(anhydrousFormula).replace(/\s+/g, '') + '·' + (k === 1 ? '' : k) + 'H2O';
  }

  function hydrateMolarMass(anhydrousFormula, n) {
    var k = Number(n);
    if (!isFinite(k) || k !== Math.round(k) || k < 1) throw new Error('عدد جزيئات الماء لازم يكون عدد صحيح من 1 وطالع');
    return molarMass(anhydrousFormula) + k * WATER_M;
  }

  var api = {
    AR: AR,
    WATER_M: WATER_M,
    counts: counts,
    molarMass: molarMass,
    waterPercent: waterPercent,
    watersOfCrystallisation: watersOfCrystallisation,
    hydrateFormula: hydrateFormula,
    hydrateMolarMass: hydrateMolarMass
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Hydrates = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
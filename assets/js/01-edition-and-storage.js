/* NEXORA OS v1.7.0 — runtime block 1: edition-and-storage.
   Extracted from v1.6.8; script order preserved. */
(function () {
      'use strict';
      var ACH_KEY = 'nexora_achievements_v1';
      var THEME_KEY = 'nexora_theme_preference_v1';

      function readBag() {
        try {
          var prefix = '__PTOS_OFFLINE_STORAGE__:';
          if (window.name && window.name.indexOf(prefix) === 0) {
            return JSON.parse(window.name.slice(prefix.length)) || {};
          }
        } catch (_) {}
        return {};
      }
      function readSaved(key) {
        try {
          var localValue = window.localStorage.getItem(key);
          if (localValue !== null) return localValue;
        } catch (_) {}
        try {
          var bag = readBag();
          return Object.prototype.hasOwnProperty.call(bag, key) ? String(bag[key]) : null;
        } catch (_) {}
        return null;
      }

      // Independent rare-edition roll on every full NEXORA launch.
      // Golden: 10%; White: 2.5%; the remaining 87.5% keeps the saved standard/unlocked theme.
      // One random roll keeps the two rare outcomes mutually exclusive and avoids storage dependence.
      var roll = Math.random();
      var golden = roll < 0.10;
      var white = roll >= 0.10 && roll < 0.125;

      var achievements = {};
      try { achievements = JSON.parse(readSaved(ACH_KEY) || '{}') || {}; } catch (_) { achievements = {}; }
      var rubyUnlocked = achievements.mystery === true;
      var amethystUnlocked = achievements.chess34 === true;
      var colorStudioUnlocked = achievements.vietnam === true;
      var preferred = readSaved(THEME_KEY) || 'standard';
      if (preferred === 'ruby' && !rubyUnlocked) preferred = 'standard';
      if (preferred === 'amethyst' && !amethystUnlocked) preferred = 'standard';
      if (preferred !== 'ruby' && preferred !== 'amethyst' && preferred !== 'standard') preferred = 'standard';

      var edition = golden ? 'golden' : (white ? 'white' : preferred);
      var root = document.documentElement;
      root.setAttribute('data-nexora-edition', edition);
      window.__NEXORA_EDITION__ = edition;
      window.__NEXORA_EDITION_ROLL__ = roll;
      window.__NEXORA_GOLDEN_EDITION__ = edition === 'golden';
      window.__NEXORA_WHITE_EDITION__ = edition === 'white';
      window.__NEXORA_RUBY_EDITION__ = edition === 'ruby';
      window.__NEXORA_AMETHYST_EDITION__ = edition === 'amethyst';
      window.__NEXORA_GOLDEN_CYCLE__ = {
        probability: 0.10,
        goldenThisLaunch: golden,
        rule: 'independent-10-percent-per-launch'
      };
      window.__NEXORA_WHITE_CYCLE__ = {
        probability: 0.025,
        whiteThisLaunch: white,
        rule: 'independent-2.5-percent-per-launch'
      };
      window.__NEXORA_ACHIEVEMENT_STATE__ = {
        mystery: rubyUnlocked,
        chess34: amethystUnlocked,
        vietnam: colorStudioUnlocked
      };
      window.__NEXORA_THEME_PREFERENCE__ = preferred;
      window.isNexoraAchievementUnlocked = function (id) {
        var state = window.__NEXORA_ACHIEVEMENT_STATE__ || {};
        return state[id] === true;
      };
      if (edition !== 'standard') root.classList.add('nexora-' + edition + '-edition');
    })();

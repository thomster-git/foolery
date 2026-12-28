/**
 * NFL Playoff Scenarios & Interactive Info Balloon Module
 * Standalone, zero-dependency browser module exposing `window.NFLPlayoffPopover`.
 *
 * Integration Contract:
 *   window.NFLPlayoffPopover = {
 *     open(payload, anchorEl),
 *     close()
 *   }
 */
(function (global) {
  'use strict';

  const STYLE_ID = 'nfl-playoff-popover-styles';
  const POPOVER_ID = 'nfl-playoff-popover';
  const BACKDROP_ID = 'nfl-playoff-popover-backdrop';

  // =========================================================================
  // 1. HISTORICAL FRANCHISE BOUNCE-BACK DATABASE (ALL 32 NFL TEAMS)
  //    Season years are NFL regular-season years (e.g., 2024 = SB LIX, 2025 = SB LX).
  //    `badSeasons` sorted most-recent to oldest.
  // =========================================================================
  const ABBR_ALIASES = {
    WAS: 'WSH',
    LA: 'LAR',
    JAC: 'JAX',
    OAK: 'LV',
    SD: 'LAC',
    STL: 'LAR',
  };

  function s(year, w, l, t) {
    const ties = t || 0;
    const gp = w + l + ties;
    return {
      year: year,
      w: w,
      l: l,
      t: ties,
      pct: gp > 0 ? (w + 0.5 * ties) / gp : 0,
      rec: ties > 0 ? w + '-' + l + '-' + ties : w + '-' + l,
    };
  }

  function sb(seasonYear, sbNum, won, opponent) {
    return { seasonYear: seasonYear, sbNum: sbNum, won: !!won, opponent: opponent };
  }

  const FRANCHISE_HISTORY = {
    ARI: {
      name: 'Arizona Cardinals',
      superBowls: [sb(2008, 'XLIII', false, 'Pittsburgh Steelers')],
      badSeasons: [
        s(2025, 3, 14), s(2023, 4, 13), s(2022, 4, 13), s(2018, 3, 13),
        s(2012, 5, 11), s(2006, 5, 11), s(2003, 4, 12), s(2000, 3, 13),
        s(1958, 2, 9, 1), s(1944, 0, 10),
      ],
      deepRun: '2015 NFC Championship Game',
    },
    ATL: {
      name: 'Atlanta Falcons',
      superBowls: [
        sb(1998, 'XXXIII', false, 'Denver Broncos'),
        sb(2016, 'LI', false, 'New England Patriots'),
      ],
      badSeasons: [
        s(2025, 8, 9), s(2023, 7, 10), s(2022, 7, 10), s(2021, 7, 10),
        s(2020, 4, 12), s(2013, 4, 12), s(2007, 4, 12), s(1996, 3, 13),
        s(1989, 3, 13), s(1967, 1, 12, 1),
      ],
      deepRun: '2016 Super Bowl LI',
    },
    BAL: {
      name: 'Baltimore Ravens',
      superBowls: [
        sb(2000, 'XXXV', true, 'New York Giants'),
        sb(2012, 'XLVII', true, 'San Francisco 49ers'),
      ],
      badSeasons: [
        s(2025, 8, 9), s(2021, 8, 9), s(2015, 5, 11), s(2007, 5, 11),
        s(1997, 6, 9, 1), s(1996, 4, 12),
      ],
      deepRun: '2023 AFC Championship Game',
    },
    BUF: {
      name: 'Buffalo Bills',
      superBowls: [
        sb(1990, 'XXV', false, 'New York Giants'),
        sb(1991, 'XXVI', false, 'Washington Redskins'),
        sb(1992, 'XXVII', false, 'Dallas Cowboys'),
        sb(1993, 'XXVIII', false, 'Dallas Cowboys'),
      ],
      badSeasons: [
        s(2018, 6, 10), s(2013, 6, 10), s(2010, 4, 12), s(2001, 3, 13),
        s(1985, 2, 14), s(1984, 2, 14), s(1971, 1, 13),
      ],
      deepRun: '2024 AFC Championship Game',
    },
    CAR: {
      name: 'Carolina Panthers',
      superBowls: [
        sb(2003, 'XXXVIII', false, 'New England Patriots'),
        sb(2015, '50', false, 'Denver Broncos'),
      ],
      badSeasons: [
        s(2025, 8, 9), s(2024, 5, 12), s(2023, 2, 15), s(2021, 5, 12),
        s(2020, 5, 11), s(2019, 5, 11), s(2010, 2, 14), s(2001, 1, 15),
      ],
      deepRun: '2015 Super Bowl 50',
    },
    CHI: {
      name: 'Chicago Bears',
      superBowls: [
        sb(1985, 'XX', true, 'New England Patriots'),
        sb(2006, 'XLI', false, 'Indianapolis Colts'),
      ],
      badSeasons: [
        s(2024, 5, 12), s(2023, 7, 10), s(2022, 3, 14), s(2021, 6, 11),
        s(2016, 3, 13), s(2004, 5, 11), s(2002, 4, 12), s(1997, 4, 12),
        s(1982, 3, 6), s(1969, 1, 13),
      ],
      deepRun: '2010 NFC Championship Game',
    },
    CIN: {
      name: 'Cincinnati Bengals',
      superBowls: [
        sb(1981, 'XVI', false, 'San Francisco 49ers'),
        sb(1988, 'XXIII', false, 'San Francisco 49ers'),
        sb(2021, 'LVI', false, 'Los Angeles Rams'),
      ],
      badSeasons: [
        s(2025, 6, 11), s(2020, 4, 11, 1), s(2019, 2, 14), s(2018, 6, 10),
        s(2010, 4, 12), s(2002, 2, 14), s(1987, 4, 11), s(1979, 4, 12),
      ],
      deepRun: '2022 AFC Championship Game',
    },
    CLE: {
      name: 'Cleveland Browns',
      superBowls: [],
      badSeasons: [
        s(2025, 5, 12), s(2024, 3, 14), s(2022, 7, 10), s(2019, 6, 10),
        s(2017, 0, 16), s(2016, 1, 15), s(2015, 3, 13), s(1999, 2, 14),
      ],
      deepRun: '2020 AFC Divisional Round (first playoff win since 1994)',
    },
    DAL: {
      name: 'Dallas Cowboys',
      superBowls: [
        sb(1970, 'V', false, 'Baltimore Colts'),
        sb(1971, 'VI', true, 'Miami Dolphins'),
        sb(1975, 'X', false, 'Pittsburgh Steelers'),
        sb(1977, 'XII', true, 'Denver Broncos'),
        sb(1978, 'XIII', false, 'Pittsburgh Steelers'),
        sb(1992, 'XXVII', true, 'Buffalo Bills'),
        sb(1993, 'XXVIII', true, 'Buffalo Bills'),
        sb(1995, 'XXX', true, 'Pittsburgh Steelers'),
      ],
      badSeasons: [
        s(2025, 7, 9, 1), s(2024, 7, 10), s(2020, 6, 10), s(2015, 4, 12),
        s(2010, 6, 10), s(2004, 6, 10), s(2002, 5, 11), s(1989, 1, 15),
        s(1988, 3, 13), s(1960, 0, 11, 1),
      ],
      deepRun: '1995 Super Bowl XXX title (no NFC Championship appearance since)',
    },
    DEN: {
      name: 'Denver Broncos',
      superBowls: [
        sb(1977, 'XII', false, 'Dallas Cowboys'),
        sb(1986, 'XXI', false, 'New York Giants'),
        sb(1987, 'XXII', false, 'Washington Redskins'),
        sb(1989, 'XXIV', false, 'San Francisco 49ers'),
        sb(1997, 'XXXII', true, 'Green Bay Packers'),
        sb(1998, 'XXXIII', true, 'Atlanta Falcons'),
        sb(2013, 'XLVIII', false, 'Seattle Seahawks'),
        sb(2015, '50', true, 'Carolina Panthers'),
      ],
      badSeasons: [
        s(2023, 8, 9), s(2022, 5, 12), s(2021, 7, 10), s(2020, 5, 11),
        s(2017, 5, 11), s(2010, 4, 12), s(1990, 5, 11), s(1964, 2, 11, 1),
      ],
      deepRun: '2015 Super Bowl 50 championship',
    },
    DET: {
      name: 'Detroit Lions',
      superBowls: [],
      badSeasons: [
        s(2021, 3, 13, 1), s(2020, 5, 11), s(2019, 3, 12, 1), s(2018, 6, 10),
        s(2012, 4, 12), s(2009, 2, 14), s(2008, 0, 16),
      ],
      deepRun: '2023 NFC Championship Game',
    },
    GB: {
      name: 'Green Bay Packers',
      superBowls: [
        sb(1966, 'I', true, 'Kansas City Chiefs'),
        sb(1967, 'II', true, 'Oakland Raiders'),
        sb(1996, 'XXXI', true, 'New England Patriots'),
        sb(1997, 'XXXII', false, 'Denver Broncos'),
        sb(2010, 'XLV', true, 'Pittsburgh Steelers'),
      ],
      badSeasons: [
        s(2022, 8, 9), s(2018, 6, 9, 1), s(2017, 7, 9), s(2008, 6, 10),
        s(2005, 4, 12), s(1991, 4, 12), s(1988, 4, 12), s(1986, 4, 12),
        s(1958, 1, 10, 1),
      ],
      deepRun: '2020 NFC Championship Game',
    },
    HOU: {
      name: 'Houston Texans',
      superBowls: [],
      badSeasons: [
        s(2022, 3, 13, 1), s(2021, 4, 13), s(2020, 4, 12), s(2017, 4, 12),
        s(2013, 2, 14), s(2005, 2, 14),
      ],
      deepRun: 'AFC Divisional Round (including 2023 & 2024)',
    },
    IND: {
      name: 'Indianapolis Colts',
      superBowls: [
        sb(1968, 'III', false, 'New York Jets'),
        sb(1970, 'V', true, 'Dallas Cowboys'),
        sb(2006, 'XLI', true, 'Chicago Bears'),
        sb(2009, 'XLIV', false, 'New Orleans Saints'),
      ],
      badSeasons: [
        s(2025, 8, 9), s(2024, 8, 9), s(2022, 4, 12, 1), s(2019, 7, 9),
        s(2017, 4, 12), s(2011, 2, 14), s(2001, 6, 10), s(1998, 3, 13),
        s(1991, 1, 15),
      ],
      deepRun: '2014 AFC Championship Game',
    },
    JAX: {
      name: 'Jacksonville Jaguars',
      superBowls: [],
      badSeasons: [
        s(2024, 4, 13), s(2021, 3, 14), s(2020, 1, 15), s(2019, 6, 10),
        s(2018, 5, 11), s(2016, 3, 13), s(2012, 2, 14),
      ],
      deepRun: '2017 AFC Championship Game',
    },
    KC: {
      name: 'Kansas City Chiefs',
      superBowls: [
        sb(1966, 'I', false, 'Green Bay Packers'),
        sb(1969, 'IV', true, 'Minnesota Vikings'),
        sb(2019, 'LIV', true, 'San Francisco 49ers'),
        sb(2020, 'LV', false, 'Tampa Bay Buccaneers'),
        sb(2022, 'LVII', true, 'Philadelphia Eagles'),
        sb(2023, 'LVIII', true, 'San Francisco 49ers'),
        sb(2024, 'LIX', false, 'Philadelphia Eagles'),
      ],
      badSeasons: [
        s(2025, 6, 11), s(2012, 2, 14), s(2011, 7, 9), s(2009, 4, 12),
        s(2008, 2, 14), s(2007, 4, 12), s(1977, 2, 12),
      ],
      deepRun: '2024 Super Bowl LIX',
    },
    LV: {
      name: 'Las Vegas Raiders',
      superBowls: [
        sb(1967, 'II', false, 'Green Bay Packers'),
        sb(1976, 'XI', true, 'Minnesota Vikings'),
        sb(1980, 'XV', true, 'Philadelphia Eagles'),
        sb(1983, 'XVIII', true, 'Washington Redskins'),
        sb(2002, 'XXXVII', false, 'Tampa Bay Buccaneers'),
      ],
      badSeasons: [
        s(2025, 3, 14), s(2024, 4, 13), s(2023, 8, 9), s(2022, 6, 11),
        s(2018, 4, 12), s(2014, 3, 13), s(2006, 2, 14), s(1997, 4, 12),
        s(1962, 1, 13),
      ],
      deepRun: '2002 Super Bowl XXXVII',
    },
    LAC: {
      name: 'Los Angeles Chargers',
      superBowls: [sb(1994, 'XXIX', false, 'San Francisco 49ers')],
      badSeasons: [
        s(2023, 5, 12), s(2020, 7, 9), s(2019, 5, 11), s(2016, 5, 11),
        s(2015, 4, 12), s(2003, 4, 12), s(2000, 1, 15), s(1991, 4, 12),
        s(1986, 4, 12),
      ],
      deepRun: '2007 AFC Championship Game',
    },
    LAR: {
      name: 'Los Angeles Rams',
      superBowls: [
        sb(1979, 'XIV', false, 'Pittsburgh Steelers'),
        sb(1999, 'XXXIV', true, 'Tennessee Titans'),
        sb(2001, 'XXXVI', false, 'New England Patriots'),
        sb(2018, 'LIII', false, 'New England Patriots'),
        sb(2021, 'LVI', true, 'Cincinnati Bengals'),
      ],
      badSeasons: [
        s(2022, 5, 12), s(2016, 4, 12), s(2011, 2, 14), s(2009, 1, 15),
        s(1998, 4, 12), s(1997, 5, 11),
      ],
      deepRun: '2021 Super Bowl LVI championship',
    },
    MIA: {
      name: 'Miami Dolphins',
      superBowls: [
        sb(1971, 'VI', false, 'Dallas Cowboys'),
        sb(1972, 'VII', true, 'Washington Redskins'),
        sb(1973, 'VIII', true, 'Minnesota Vikings'),
        sb(1982, 'XVII', false, 'Washington Redskins'),
        sb(1984, 'XIX', false, 'San Francisco 49ers'),
      ],
      badSeasons: [
        s(2025, 7, 10), s(2024, 8, 9), s(2019, 5, 11), s(2017, 6, 10),
        s(2015, 6, 10), s(2007, 1, 15), s(2004, 4, 12), s(1969, 3, 10, 1),
      ],
      deepRun: '1992 AFC Championship Game',
    },
    MIN: {
      name: 'Minnesota Vikings',
      superBowls: [
        sb(1969, 'IV', false, 'Kansas City Chiefs'),
        sb(1973, 'VIII', false, 'Miami Dolphins'),
        sb(1974, 'IX', false, 'Pittsburgh Steelers'),
        sb(1976, 'XI', false, 'Oakland Raiders'),
      ],
      badSeasons: [
        s(2023, 7, 10), s(2021, 8, 9), s(2020, 7, 9), s(2013, 5, 10, 1),
        s(2011, 3, 13), s(2001, 5, 11), s(1984, 3, 13), s(1962, 2, 11, 1),
      ],
      deepRun: '2017 NFC Championship Game',
    },
    NE: {
      name: 'New England Patriots',
      superBowls: [
        sb(1985, 'XX', false, 'Chicago Bears'),
        sb(1996, 'XXXI', false, 'Green Bay Packers'),
        sb(2001, 'XXXVI', true, 'St. Louis Rams'),
        sb(2003, 'XXXVIII', true, 'Carolina Panthers'),
        sb(2004, 'XXXIX', true, 'Philadelphia Eagles'),
        sb(2007, 'XLII', false, 'New York Giants'),
        sb(2011, 'XLVI', false, 'New York Giants'),
        sb(2014, 'XLIX', true, 'Seattle Seahawks'),
        sb(2016, 'LI', true, 'Atlanta Falcons'),
        sb(2017, 'LII', false, 'Philadelphia Eagles'),
        sb(2018, 'LIII', true, 'Los Angeles Rams'),
        sb(2025, 'LX', false, 'Seattle Seahawks'),
      ],
      badSeasons: [
        s(2024, 4, 13), s(2023, 4, 13), s(2022, 8, 9), s(2020, 7, 9),
        s(2000, 5, 11), s(1993, 5, 11), s(1992, 2, 14), s(1990, 1, 15),
      ],
      deepRun: '2025 Super Bowl LX',
    },
    NO: {
      name: 'New Orleans Saints',
      superBowls: [sb(2009, 'XLIV', true, 'Indianapolis Colts')],
      badSeasons: [
        s(2025, 6, 11), s(2024, 5, 12), s(2022, 7, 10), s(2016, 7, 9),
        s(2007, 7, 9), s(2005, 3, 13), s(1999, 3, 13), s(1980, 1, 15),
      ],
      deepRun: '2018 NFC Championship Game',
    },
    NYG: {
      name: 'New York Giants',
      superBowls: [
        sb(1986, 'XXI', true, 'Denver Broncos'),
        sb(1990, 'XXV', true, 'Buffalo Bills'),
        sb(2000, 'XXXV', false, 'Baltimore Ravens'),
        sb(2007, 'XLII', true, 'New England Patriots'),
        sb(2011, 'XLVI', true, 'New England Patriots'),
      ],
      badSeasons: [
        s(2025, 4, 13), s(2024, 3, 14), s(2023, 6, 11), s(2021, 4, 13),
        s(2019, 4, 12), s(2017, 3, 13), s(2003, 4, 12), s(1983, 3, 12, 1),
        s(1974, 2, 12),
      ],
      deepRun: '2011 Super Bowl XLVI championship',
    },
    NYJ: {
      name: 'New York Jets',
      superBowls: [sb(1968, 'III', true, 'Baltimore Colts')],
      badSeasons: [
        s(2025, 3, 14), s(2024, 5, 12), s(2023, 7, 10), s(2021, 4, 13),
        s(2020, 2, 14), s(2018, 4, 12), s(2014, 4, 12), s(1996, 1, 15),
      ],
      deepRun: '2010 AFC Championship Game',
    },
    PHI: {
      name: 'Philadelphia Eagles',
      superBowls: [
        sb(1980, 'XV', false, 'Oakland Raiders'),
        sb(2004, 'XXXIX', false, 'New England Patriots'),
        sb(2017, 'LII', true, 'New England Patriots'),
        sb(2022, 'LVII', false, 'Kansas City Chiefs'),
        sb(2024, 'LIX', true, 'Kansas City Chiefs'),
      ],
      badSeasons: [
        s(2020, 4, 11, 1), s(2016, 7, 9), s(2012, 4, 12), s(1999, 5, 11),
        s(1998, 3, 13), s(1972, 2, 11, 1),
      ],
      deepRun: '2024 Super Bowl LIX championship',
    },
    PIT: {
      name: 'Pittsburgh Steelers',
      superBowls: [
        sb(1974, 'IX', true, 'Minnesota Vikings'),
        sb(1975, 'X', true, 'Dallas Cowboys'),
        sb(1978, 'XIII', true, 'Dallas Cowboys'),
        sb(1979, 'XIV', true, 'Los Angeles Rams'),
        sb(1995, 'XXX', false, 'Dallas Cowboys'),
        sb(2005, 'XL', true, 'Seattle Seahawks'),
        sb(2008, 'XLIII', true, 'Arizona Cardinals'),
        sb(2010, 'XLV', false, 'Green Bay Packers'),
      ],
      badSeasons: [
        s(2003, 6, 10), s(1999, 6, 10), s(1988, 5, 11), s(1985, 7, 9),
        s(1969, 1, 13),
      ],
      deepRun: '2016 AFC Championship Game',
    },
    SF: {
      name: 'San Francisco 49ers',
      superBowls: [
        sb(1981, 'XVI', true, 'Cincinnati Bengals'),
        sb(1984, 'XIX', true, 'Miami Dolphins'),
        sb(1988, 'XXIII', true, 'Cincinnati Bengals'),
        sb(1989, 'XXIV', true, 'Denver Broncos'),
        sb(1994, 'XXIX', true, 'San Diego Chargers'),
        sb(2012, 'XLVII', false, 'Baltimore Ravens'),
        sb(2019, 'LIV', false, 'Kansas City Chiefs'),
        sb(2023, 'LVIII', false, 'Kansas City Chiefs'),
      ],
      badSeasons: [
        s(2024, 6, 11), s(2020, 6, 10), s(2018, 4, 12), s(2016, 2, 14),
        s(2015, 5, 11), s(2010, 6, 10), s(2004, 2, 14), s(1979, 2, 14),
        s(1978, 2, 14),
      ],
      deepRun: '2023 Super Bowl LVIII',
    },
    SEA: {
      name: 'Seattle Seahawks',
      superBowls: [
        sb(2005, 'XL', false, 'Pittsburgh Steelers'),
        sb(2013, 'XLVIII', true, 'Denver Broncos'),
        sb(2014, 'XLIX', false, 'New England Patriots'),
        sb(2025, 'LX', true, 'New England Patriots'),
      ],
      badSeasons: [
        s(2021, 7, 10), s(2011, 7, 9), s(2009, 5, 11), s(2008, 4, 12),
        s(1992, 2, 14), s(1976, 2, 12),
      ],
      deepRun: '2025 Super Bowl LX championship',
    },
    TB: {
      name: 'Tampa Bay Buccaneers',
      superBowls: [
        sb(2002, 'XXXVII', true, 'Oakland Raiders'),
        sb(2020, 'LV', true, 'Kansas City Chiefs'),
      ],
      badSeasons: [
        s(2025, 8, 9), s(2022, 8, 9), s(2019, 7, 9), s(2018, 5, 11),
        s(2017, 5, 11), s(2014, 2, 14), s(2009, 3, 13), s(1996, 6, 10),
        s(1991, 3, 13), s(1976, 0, 14),
      ],
      deepRun: '2020 Super Bowl LV championship',
    },
    TEN: {
      name: 'Tennessee Titans',
      superBowls: [sb(1999, 'XXXIV', false, 'St. Louis Rams')],
      badSeasons: [
        s(2025, 3, 14), s(2024, 3, 14), s(2023, 6, 11), s(2022, 7, 10),
        s(2015, 3, 13), s(2014, 2, 14), s(1994, 2, 14), s(1983, 2, 14),
        s(1973, 1, 13),
      ],
      deepRun: '2019 AFC Championship Game',
    },
    WSH: {
      name: 'Washington Commanders',
      superBowls: [
        sb(1972, 'VII', false, 'Miami Dolphins'),
        sb(1982, 'XVII', true, 'Miami Dolphins'),
        sb(1983, 'XVIII', false, 'Los Angeles Raiders'),
        sb(1987, 'XXII', true, 'Denver Broncos'),
        sb(1991, 'XXVI', true, 'Buffalo Bills'),
      ],
      badSeasons: [
        s(2025, 5, 12), s(2023, 4, 13), s(2019, 3, 13), s(2014, 4, 12),
        s(2013, 3, 13), s(2009, 4, 12), s(1994, 3, 13), s(1980, 6, 10),
        s(1961, 1, 12, 1),
      ],
      deepRun: '2024 NFC Championship Game',
    },
  };

  // =========================================================================
  // 2. HELPERS, NORMALIZATION & MATH UTILITIES
  // =========================================================================
  const DIVISION_LABELS = {
    AFCE: 'AFC East',
    AFCN: 'AFC North',
    AFCS: 'AFC South',
    AFCW: 'AFC West',
    NFCE: 'NFC East',
    NFCN: 'NFC North',
    NFCS: 'NFC South',
    NFCW: 'NFC West',
  };

  const NAME_TO_ABBR = {};
  Object.keys(FRANCHISE_HISTORY).forEach(function (code) {
    const entry = FRANCHISE_HISTORY[code];
    if (entry && entry.name) {
      NAME_TO_ABBR[entry.name.toLowerCase()] = code;
    }
  });

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeAbbr(abbr) {
    const key = String(abbr || '').trim().toUpperCase();
    return ABBR_ALIASES[key] || key;
  }

  function resolveTeamAbbr(t) {
    if (!t) return '';
    if (t.abbr && String(t.abbr).trim()) {
      return normalizeAbbr(t.abbr);
    }
    const nameKey = String(t.name || '').trim().toLowerCase();
    if (NAME_TO_ABBR[nameKey]) {
      return NAME_TO_ABBR[nameKey];
    }
    // Partial match fallback (e.g., mascot name)
    const keys = Object.keys(NAME_TO_ABBR);
    for (let i = 0; i < keys.length; i++) {
      if (nameKey && (keys[i].indexOf(nameKey) !== -1 || nameKey.indexOf(keys[i]) !== -1)) {
        return NAME_TO_ABBR[keys[i]];
      }
    }
    return '';
  }

  function resolveDivisionKey(t) {
    if (!t) return '';
    const raw = String(t.divisionId || t.division || '').trim();
    if (!raw) return '';
    const upper = raw.toUpperCase();
    if (DIVISION_LABELS[upper]) return upper;
    // Reverse lookup if caller passed "AFC East"
    const codes = Object.keys(DIVISION_LABELS);
    for (let i = 0; i < codes.length; i++) {
      if (DIVISION_LABELS[codes[i]].toLowerCase() === raw.toLowerCase()) {
        return codes[i];
      }
    }
    return upper;
  }

  function formatDivisionName(divKeyOrName) {
    if (!divKeyOrName) return '';
    const upper = String(divKeyOrName).trim().toUpperCase();
    return DIVISION_LABELS[upper] || String(divKeyOrName);
  }

  function resolveCategoryKey(t) {
    if (!t) return 'ON_THE_BUBBLE';
    const rawKey = String(t.categoryKey || '').trim().toUpperCase();
    if (rawKey === 'CLINCHED' || rawKey === 'IN_THE_HUNT' || rawKey === 'ON_THE_BUBBLE' || rawKey === 'ELIMINATED') {
      return rawKey;
    }
    if (t.clinchedPlayoffs || t.clinchedDivision || t.clinchedTopSeed || t.clinchedBye) {
      return 'CLINCHED';
    }
    if (t.eliminated) {
      return 'ELIMINATED';
    }
    const rawCat = String(t.category || '').trim().toUpperCase();
    if (rawCat.indexOf('CLINCH') !== -1) return 'CLINCHED';
    if (rawCat.indexOf('ELIMINAT') !== -1) return 'ELIMINATED';
    if (rawCat.indexOf('HUNT') !== -1) return 'IN_THE_HUNT';
    if (rawCat.indexOf('BUBBLE') !== -1) return 'ON_THE_BUBBLE';
    return (Number(t.seed) || 99) <= 7 ? 'IN_THE_HUNT' : 'ON_THE_BUBBLE';
  }

  function normalizeTeam(t, fallbackConf) {
    if (!t) return null;
    const divKey = resolveDivisionKey(t);
    const abbr = resolveTeamAbbr(t);
    const conf = t.conference || t.leagueId || fallbackConf || (divKey.indexOf('NFC') === 0 ? 'NFC' : (divKey.indexOf('AFC') === 0 ? 'AFC' : ''));
    const catKey = resolveCategoryKey(t);
    return Object.assign({}, t, {
      id: t.id,
      name: t.name || abbr || 'Team',
      abbr: abbr || t.name || 'Team',
      conference: conf,
      divisionId: divKey,
      division: divKey,
      divisionLabel: formatDivisionName(divKey),
      categoryKey: catKey,
      clinchedBye: Boolean(t.clinchedBye || t.clinchedTopSeed),
      clinchedTopSeed: Boolean(t.clinchedTopSeed || t.clinchedBye),
      clinchedDivision: Boolean(t.clinchedDivision),
      clinchedPlayoffs: Boolean(t.clinchedPlayoffs || catKey === 'CLINCHED'),
      eliminated: Boolean(t.eliminated || catKey === 'ELIMINATED'),
    });
  }

  function shortLabel(t) {
    if (!t) return 'Team';
    return t.abbr || t.name || 'Team';
  }

  function effWins(t) {
    return (Number(t.wins) || 0) + 0.5 * (Number(t.ties) || 0);
  }

  function maxEffWins(t) {
    return effWins(t) + (Number(t.gamesRemaining) || 0);
  }

  function formatCeilingRecord(t) {
    const w = (Number(t.wins) || 0) + (Number(t.gamesRemaining) || 0);
    const l = Number(t.losses) || 0;
    const ties = Number(t.ties) || 0;
    return ties > 0 ? w + '-' + l + '-' + ties : w + '-' + l;
  }

  function formatRecord(t) {
    if (t.recordStr) return t.recordStr;
    const w = Number(t.wins) || 0;
    const l = Number(t.losses) || 0;
    const ties = Number(t.ties) || 0;
    return ties > 0 ? w + '-' + l + '-' + ties : w + '-' + l;
  }

  function plural(n, singular, pluralWord) {
    return n === 1 ? singular : (pluralWord || singular + 's');
  }

  function getTeamGames(team, remainingGames, allRemainingGames) {
    if (Array.isArray(remainingGames) && remainingGames.length > 0) {
      return remainingGames.slice().sort(function (a, b) {
        return (a.week || 0) - (b.week || 0);
      });
    }
    if (!Array.isArray(allRemainingGames)) return [];
    const tid = String(team.id);
    const tabbr = resolveTeamAbbr(team);
    const out = [];
    for (let i = 0; i < allRemainingGames.length; i++) {
      const g = allRemainingGames[i];
      const isHome = String(g.homeId) === tid || (tabbr && normalizeAbbr(g.homeAbbr) === tabbr);
      const isAway = String(g.awayId) === tid || (tabbr && normalizeAbbr(g.awayAbbr) === tabbr);
      if (isHome) {
        out.push({
          week: g.week,
          opponentId: g.awayId,
          opponentAbbr: g.awayAbbr || g.awayName,
          opponentName: g.awayName || g.awayAbbr || 'Opponent',
          isHome: true,
        });
      } else if (isAway) {
        out.push({
          week: g.week,
          opponentId: g.homeId,
          opponentAbbr: g.homeAbbr || g.homeName,
          opponentName: g.homeName || g.homeAbbr || 'Opponent',
          isHome: false,
        });
      }
    }
    return out.sort(function (a, b) {
      return (a.week || 0) - (b.week || 0);
    });
  }

  function renderScheduleChips(games) {
    if (!games || games.length === 0) {
      return '<span class="npp-muted">Regular season complete</span>';
    }
    return games
      .map(function (g) {
        const prefix = g.isHome ? 'vs' : '@';
        const wk = g.week ? 'Wk ' + esc(g.week) + ' ' : '';
        return (
          '<span class="npp-game-chip">' +
          '<span class="npp-game-wk">' + wk + '</span>' +
          '<strong>' + prefix + ' ' + esc(g.opponentAbbr || g.opponentName || 'TBD') + '</strong>' +
          '</span>'
        );
      })
      .join('');
  }

  function formatInlineSchedule(games) {
    if (!games || games.length === 0) return 'Regular season complete';
    return 'Left: ' + games
      .map(function (g) {
        return (g.isHome ? 'vs ' : '@ ') + (g.opponentAbbr || g.opponentName || 'TBD');
      })
      .join(', ');
  }

  function findHeadToHead(teamGames, rival) {
    if (!teamGames || !rival) return null;
    const rid = String(rival.id);
    const rabbr = resolveTeamAbbr(rival);
    for (let i = 0; i < teamGames.length; i++) {
      const g = teamGames[i];
      if (String(g.opponentId) === rid || (rabbr && normalizeAbbr(g.opponentAbbr) === rabbr)) {
        return g;
      }
    }
    return null;
  }

  function getDivisionContext(team, seeds) {
    const divKey = team.division;
    const divTeams = seeds
      .filter(function (t) { return divKey && t.division === divKey; })
      .sort(function (a, b) { return (a.seed || 99) - (b.seed || 99); });

    let divLeader = divTeams.find(function (t) { return t.isDivisionLeader; }) || divTeams[0] || team;
    const leadsDivision = divTeams.length > 0 && String(divLeader.id) === String(team.id);
    const canWinDivision =
      team.clinchedDivision ||
      leadsDivision ||
      (!divLeader.clinchedDivision && maxEffWins(team) >= effWins(divLeader));

    return {
      divKey: divKey,
      divLabel: team.divisionLabel || formatDivisionName(divKey),
      divTeams: divTeams,
      divLeader: divLeader,
      leadsDivision: leadsDivision,
      canWinDivision: canWinDivision,
    };
  }

  // =========================================================================
  // 3. SCENARIO ENGINES
  // =========================================================================

  /**
   * Scenario builder for CLINCHED teams
   */
  function buildClinchedContent(team, seeds, teamGames, allRemainingGames) {
    const others = seeds.filter(function (t) { return String(t.id) !== String(team.id); });
    const seed1 = seeds[0] || team;
    const myEff = effWins(team);
    const myMax = maxEffWins(team);
    const rem = Number(team.gamesRemaining) || 0;
    const label = shortLabel(team);

    const divCtx = getDivisionContext(team, seeds);
    const divLeader = divCtx.divLeader;
    const leadsDivision = divCtx.leadsDivision;
    const canWinDiv = divCtx.canWinDivision;

    // A rival can only threaten #1 if they can win their own division AND reach myEff
    const rivalsCanWinSeed1OverMe = others.filter(function (o) {
      if (maxEffWins(o) < myEff) return false;
      const oDiv = getDivisionContext(o, seeds);
      return oDiv.canWinDivision;
    });

    const isByeLocked =
      Boolean(team.clinchedBye) ||
      (team.seed === 1 && rivalsCanWinSeed1OverMe.length === 0);

    // Can this team still realistically earn the #1 seed? Must be alive for division title AND able to catch seed1
    const aliveForSeed1 =
      !isByeLocked &&
      !seed1.clinchedBye &&
      canWinDiv &&
      myMax >= effWins(seed1) &&
      (team.seed === 1 || rem > 0);

    let html = '';

    // --- CASE A: #1 SEED LOCKED ---
    if (isByeLocked) {
      html +=
        '<div class="npp-callout npp-callout--gold">' +
          '<div class="npp-callout-title">🏆 #1 Seed Locked — First-Round Bye Clinched</div>' +
          '<p class="npp-callout-body">' +
            'The <strong>' + esc(team.name) + '</strong> (' + esc(formatRecord(team)) + ') have mathematically locked down the ' +
            esc(team.conference) + ' #1 seed, a First-Round Bye, and home-field advantage throughout the ' +
            esc(team.conference) + ' playoffs.' +
            (rem > 0
              ? ' With ' + rem + ' ' + plural(rem, 'game') + ' remaining, they can rest key starters or stay sharp for the Divisional Round.'
              : ' Ready for the Divisional Round!') +
          '</p>' +
        '</div>';
    } else if (aliveForSeed1) {
      // --- CASE B: STILL ALIVE FOR #1 SEED ---
      if (team.seed === 1) {
        const threats = rivalsCanWinSeed1OverMe;
        const maxThreatMax = threats.length > 0 ? Math.max.apply(null, threats.map(maxEffWins)) : 0;
        const magicToLock = Math.max(1, Math.floor(maxThreatMax - myEff) + 1);
        const controlsDestiny = rem >= magicToLock || myMax > maxThreatMax;

        html +=
          '<div class="npp-callout npp-callout--emerald">' +
            '<div class="npp-callout-title">🎯 Controlling the #1 Seed Race (Not Locked Yet)</div>' +
            '<p class="npp-callout-body">' +
              (rem === 0
                ? 'The <strong>' + esc(team.name) + '</strong> (' + esc(formatRecord(team)) + ') have finished the regular season and await remaining results to lock down the #1 seed.'
                : controlsDestiny
                  ? 'The <strong>' + esc(team.name) + '</strong> control their own destiny for the First-Round Bye. ' +
                    (magicToLock <= rem
                      ? 'Any combination of <strong>' + magicToLock + '</strong> ' + esc(label) + ' ' + plural(magicToLock, 'win') + ' or top-rival ' + plural(magicToLock, 'loss', 'losses') + ' locks down #1 outright.'
                      : 'Win out (' + rem + '-0) to finish <strong>' + esc(formatCeilingRecord(team)) + '</strong> and clinch the bye.')
                  : 'The <strong>' + esc(team.name) + '</strong> can still be caught if challengers win out — they need to finish strong and hold tiebreakers or get help below.') +
            '</p>' +
          '</div>';

        if (threats.length > 0) {
          html += '<div class="npp-section-label">Rivals Still Chasing the #1 Seed</div><ul class="npp-rival-list">';
          threats.slice(0, 4).forEach(function (r) {
            const rGames = getTeamGames(r, null, allRemainingGames);
            const h2h = findHeadToHead(teamGames, r);
            const rMagic = Math.max(1, Math.floor(maxEffWins(r) - myEff) + 1);
            html +=
              '<li class="npp-rival-item">' +
                '<div class="npp-rival-top">' +
                  '<span class="npp-seed-pill">#' + esc(r.seed) + '</span> ' +
                  '<strong>' + esc(r.name) + '</strong> <span class="npp-mono">(' + esc(formatRecord(r)) + ')</span>' +
                  (h2h ? ' <span class="npp-h2h-badge">H2H Wk ' + esc(h2h.week) + '</span>' : '') +
                '</div>' +
                '<div class="npp-rival-sub">' +
                  'Ceiling: <strong>' + esc(formatCeilingRecord(r)) + '</strong> · Magic #: <strong>' + rMagic + '</strong> · ' + esc(formatInlineSchedule(rGames)) +
                '</div>' +
              '</li>';
          });
          html += '</ul>';
        }
      } else {
        // Currently #2+ (and still alive for their division crown) chasing #1
        const directBlockers = others.filter(function (o) {
          if (o.seed >= team.seed) return false;
          const oDiv = getDivisionContext(o, seeds);
          return oDiv.canWinDivision && maxEffWins(o) >= myMax;
        });

        html +=
          '<div class="npp-callout npp-callout--cyan">' +
            '<div class="npp-callout-title">⚡ Alive for the #1 Seed &amp; First-Round Bye</div>' +
            '<p class="npp-callout-body">' +
              'The <strong>' + esc(team.name) + '</strong> can reach <strong>' + esc(formatCeilingRecord(team)) + '</strong> by winning out (' + rem + '-0).' +
              (!leadsDivision
                ? ' Because they trail the <strong>' + esc(divLeader.name) + '</strong> in the ' + esc(divCtx.divLabel) + ', they must also claim the division title to earn the #1 seed.'
                : '') +
              (directBlockers.length === 0
                ? ' Winning out puts them in prime position to take #1!'
                : ' To leapfrog to #1, they need help from the ' + plural(directBlockers.length, 'contender') + ' listed below:') +
            '</p>' +
          '</div>';

        const listToShow = directBlockers.length > 0 ? directBlockers : [seed1];
        html += '<div class="npp-section-label">What Needs to Happen for #1</div><ul class="npp-rival-list">';
        listToShow.slice(0, 4).forEach(function (r) {
          const rGames = getTeamGames(r, null, allRemainingGames);
          const h2h = findHeadToHead(teamGames, r);
          const rMax = maxEffWins(r);
          const lossesToPass = Math.max(0, Math.floor(rMax - myMax) + 1);
          const lossesToTie = Math.max(0, Math.ceil(rMax - myMax));
          let needStr;
          if (rMax === myMax) {
            needStr = 'Needs <strong>1 loss</strong> (or tiebreaker at ' + esc(formatCeilingRecord(team)) + ')';
          } else if (lossesToTie > 0 && lossesToPass <= (Number(r.gamesRemaining) || 0)) {
            needStr = 'Needs <strong>' + lossesToTie + ' ' + plural(lossesToTie, 'loss', 'losses') + '</strong> (tiebreaker) or <strong>' + lossesToPass + '</strong> (outright)';
          } else {
            needStr = 'Needs <strong>' + lossesToTie + ' ' + plural(lossesToTie, 'loss', 'losses') + '</strong> + tiebreaker';
          }
          html +=
            '<li class="npp-rival-item">' +
              '<div class="npp-rival-top">' +
                '<span class="npp-seed-pill">#' + esc(r.seed) + '</span> ' +
                '<strong>' + esc(r.name) + '</strong> <span class="npp-mono">(' + esc(formatRecord(r)) + ')</span>' +
                (h2h ? ' <span class="npp-h2h-badge">H2H Wk ' + esc(h2h.week) + '</span>' : '') +
              '</div>' +
              '<div class="npp-rival-sub">' +
                needStr + ' · ' + esc(formatInlineSchedule(rGames)) +
              '</div>' +
            '</li>';
        });
        html += '</ul>';
      }
    } else {
      // --- CASE C: CLINCHED BERTH, OUT OF #1 SEED CONTENTION ---
      const unreachableAhead = others.filter(function (o) {
        return effWins(o) > myMax;
      }).length;
      const highestSeed = canWinDiv
        ? Math.max(2, Math.min(team.seed, unreachableAhead + 1))
        : Math.max(5, Math.min(team.seed, unreachableAhead + 1));

      let reasonStr;
      if (seed1.clinchedBye) {
        reasonStr = 'The #1 <strong>' + esc(seed1.name) + '</strong> (' + esc(formatRecord(seed1)) + ') have already clinched the ' + esc(team.conference) + ' First-Round Bye.';
      } else if (!canWinDiv) {
        reasonStr = 'The <strong>' + esc(divLeader.name) + '</strong> (' + esc(formatRecord(divLeader)) + ') have locked up the ' + esc(divCtx.divLabel) + ', capping <strong>' + esc(label) + '</strong> to a Wild Card berth (#5–#7).';
      } else {
        reasonStr = 'The <strong>' + esc(team.name) + '</strong> cannot catch the #1 <strong>' + esc(seed1.name) + '</strong> (' + esc(formatRecord(seed1)) + '), putting the First-Round Bye out of reach.';
      }

      html +=
        '<div class="npp-callout npp-callout--muted">' +
          '<div class="npp-callout-title">🔒 Playoff Spot Clinched — Out of #1 Seed Race</div>' +
          '<p class="npp-callout-body">' +
            reasonStr + ' Highest attainable seed: <strong>#' + highestSeed + '</strong>.' +
          '</p>' +
        '</div>';

      if (team.clinchedDivision) {
        html +=
          '<div class="npp-subcard npp-subcard--gold">' +
            '<strong>👑 ' + esc(divCtx.divLabel) + ' Champions:</strong> Guaranteed at least one home playoff game — playing for optimal #2–#4 seeding.' +
          '</div>';
      } else if (canWinDiv && !leadsDivision && rem > 0) {
        const divTie = Math.max(0, Math.ceil(maxEffWins(divLeader) - myMax));
        const divOutright = Math.max(0, Math.floor(maxEffWins(divLeader) - myMax) + 1);
        html +=
          '<div class="npp-subcard npp-subcard--gold">' +
            '<strong>👑 ' + esc(divCtx.divLabel) + ' Title Still in Play:</strong> ' +
            'Win out to <strong>' + esc(formatCeilingRecord(team)) + '</strong> and get ' +
            (maxEffWins(divLeader) === myMax
              ? '<strong>1 loss</strong> by the ' + esc(divLeader.name) + ' (' + esc(formatRecord(divLeader)) + ') or the tiebreaker'
              : '<strong>' + divTie + ' ' + plural(divTie, 'loss', 'losses') + '</strong> (tiebreaker) or <strong>' + divOutright + '</strong> (outright) by the ' + esc(divLeader.name) + ' (' + esc(formatRecord(divLeader)) + ')') +
            ' to host a Wild Card game.' +
          '</div>';
      } else if (leadsDivision) {
        html +=
          '<div class="npp-subcard npp-subcard--gold">' +
            '<strong>👑 Leading the ' + esc(divCtx.divLabel) + ':</strong> Currently in line for a home Wild Card game (seed #' + esc(team.seed) + ').' +
          '</div>';
      } else {
        html +=
          '<div class="npp-subcard">' +
            '<strong>🎟️ Wild Card Seed Battle:</strong> The ' + esc(divCtx.divLabel) + ' crown belongs to the <strong>' + esc(divLeader.name) + '</strong> (' + esc(formatRecord(divLeader)) + '). Playing for the highest #5–#7 Wild Card seed.' +
          '</div>';
      }
    }

    // Remaining schedule footer block
    html +=
      '<div class="npp-schedule-block">' +
        '<div class="npp-section-label">Remaining Schedule (' + rem + ' left)</div>' +
        '<div class="npp-game-chips">' + renderScheduleChips(teamGames) + '</div>' +
      '</div>';

    return html;
  }

  /**
   * Scenario builder for IN_THE_HUNT and ON_THE_BUBBLE teams
   */
  function buildContenderContent(team, seeds, teamGames, allRemainingGames) {
    const myEff = effWins(team);
    const myMax = maxEffWins(team);
    const rem = Number(team.gamesRemaining) || 0;
    const ceilingStr = formatCeilingRecord(team);
    const label = shortLabel(team);

    const divCtx = getDivisionContext(team, seeds);
    const divTeams = divCtx.divTeams;
    const divLeader = divCtx.divLeader;
    const leadsDivision = divCtx.leadsDivision;
    const aliveForDiv = divCtx.canWinDivision;

    let html = '';

    // 1. Best-Case Win-Out Banner
    html +=
      '<div class="npp-callout ' + (team.categoryKey === 'IN_THE_HUNT' ? 'npp-callout--cyan' : 'npp-callout--amber') + '">' +
        '<div class="npp-callout-title">' +
          (team.categoryKey === 'IN_THE_HUNT' ? '🔥 Best-Case Path to the Playoffs' : '⚠️ On the Bubble — Win-Out Scenario') +
        '</div>' +
        '<p class="npp-callout-body">' +
          (rem > 0
            ? 'Win-out ceiling: <strong>' + esc(ceilingStr) + '</strong> (' + rem + ' ' + plural(rem, 'game') + ' left). '
            : 'Regular season finished at <strong>' + esc(formatRecord(team)) + '</strong>. ') +
          (team.seed <= 7
            ? 'Currently holding the <strong>#' + esc(team.seed) + ' seed</strong> inside the ' + esc(team.conference) + ' playoff bracket.'
            : 'Currently <strong>#' + esc(team.seed) + '</strong> in the ' + esc(team.conference) + ' — chasing a top-7 postseason spot.') +
        '</p>' +
      '</div>';

    // 2. Division Title Scenario (ONLY accurate leader vs challenger vs locked out)
    if (divCtx.divLabel && divTeams.length > 1) {
      if (leadsDivision) {
        const divChasers = divTeams.filter(function (t) {
          return String(t.id) !== String(team.id) && maxEffWins(t) >= myEff;
        });
        const topDivChaser = divChasers[0];
        const divMagic = topDivChaser ? Math.max(1, Math.floor(maxEffWins(topDivChaser) - myEff) + 1) : 0;
        html +=
          '<div class="npp-subcard npp-subcard--gold">' +
            '<strong>👑 ' + esc(divCtx.divLabel) + ' Leader:</strong> ' +
            (topDivChaser
              ? 'Any combination of <strong>' + divMagic + '</strong> ' + esc(label) + ' ' + plural(divMagic, 'win') + ' or <strong>' + esc(shortLabel(topDivChaser)) + '</strong> (' + esc(formatRecord(topDivChaser)) + ') ' + plural(divMagic, 'loss', 'losses') + ' clinches the ' + esc(divCtx.divLabel) + ' and a top-4 seed.'
              : 'In the driver\'s seat for the ' + esc(divCtx.divLabel) + ' title.') +
          '</div>';
      } else if (aliveForDiv && rem > 0) {
        const leaderGames = getTeamGames(divLeader, null, allRemainingGames);
        const h2hDiv = findHeadToHead(teamGames, divLeader);
        const lossesTie = Math.max(0, Math.ceil(maxEffWins(divLeader) - myMax));
        const lossesOutright = Math.max(0, Math.floor(maxEffWins(divLeader) - myMax) + 1);
        const divLeaderRem = Number(divLeader.gamesRemaining) || 0;
        let divNeedClause;
        if (maxEffWins(divLeader) === myMax) {
          divNeedClause = '<strong>1 loss</strong> by the ' + esc(divLeader.name) + ' (' + esc(formatRecord(divLeader)) + ') or the tiebreaker';
        } else if (lossesOutright <= divLeaderRem) {
          divNeedClause = '<strong>' + lossesTie + ' ' + plural(lossesTie, 'loss', 'losses') + '</strong> (for tiebreaker) or <strong>' + lossesOutright + '</strong> (outright) by the ' + esc(divLeader.name) + ' (' + esc(formatRecord(divLeader)) + ')';
        } else {
          divNeedClause = '<strong>' + lossesTie + ' ' + plural(lossesTie, 'loss', 'losses') + '</strong> by the ' + esc(divLeader.name) + ' (' + esc(formatRecord(divLeader)) + ') plus the tiebreaker';
        }
        html +=
          '<div class="npp-subcard npp-subcard--gold">' +
            '<strong>👑 ' + esc(divCtx.divLabel) + ' Crown Still Alive:</strong> ' +
            'Win out to <strong>' + esc(ceilingStr) + '</strong> and get ' + divNeedClause +
            (h2hDiv ? ' — featuring a decisive <strong>Wk ' + esc(h2hDiv.week) + ' head-to-head</strong>!' : ' (' + esc(formatInlineSchedule(leaderGames)) + ').') +
          '</div>';
      } else {
        html +=
          '<div class="npp-subcard">' +
            '<strong>🎟️ Wild Card Path Only:</strong> Trailing the <strong>' + esc(divLeader.name) + '</strong> (' + esc(formatRecord(divLeader)) + ') in the ' + esc(divCtx.divLabel) + ' — must qualify via a #5–#7 Wild Card berth.' +
          '</div>';
      }
    }

    // 3. Playoff Berth / Wild Card Picture
    if (team.seed <= 7) {
      const chasers = seeds.filter(function (t) {
        return t.seed > 7 && maxEffWins(t) >= myEff;
      });
      const topChaser = chasers[0];
      if (topChaser) {
        const clinchMagic = Math.max(1, Math.floor(maxEffWins(topChaser) - myEff) + 1);
        const controls = rem >= clinchMagic || myMax > maxEffWins(topChaser);
        html +=
          '<div class="npp-section-label">Clinching Path &amp; Closest Chasers</div>' +
          '<p class="npp-inline-note">' +
            (rem === 0
              ? 'Awaiting final outcomes from the chasers below to secure their spot.'
              : controls
                ? '<strong>Controls own destiny:</strong> ' + (clinchMagic <= rem ? 'Win ' + clinchMagic + ' of ' + rem + ' (magic # ' + clinchMagic + ' over #' + topChaser.seed + ' ' + esc(shortLabel(topChaser)) + ')' : 'Win out to ' + esc(ceilingStr)) + ' to lock in a playoff berth.'
                : 'Needs to finish strong and stay ahead of the chasers listed below.') +
          '</p>' +
          '<ul class="npp-rival-list">';
        chasers.slice(0, 3).forEach(function (c) {
          const cGames = getTeamGames(c, null, allRemainingGames);
          const h2h = findHeadToHead(teamGames, c);
          html +=
            '<li class="npp-rival-item">' +
              '<div class="npp-rival-top">' +
                '<span class="npp-seed-pill">#' + esc(c.seed) + '</span> ' +
                '<strong>' + esc(c.name) + '</strong> <span class="npp-mono">(' + esc(formatRecord(c)) + ')</span>' +
                (h2h ? ' <span class="npp-h2h-badge">H2H Wk ' + esc(h2h.week) + '</span>' : '') +
              '</div>' +
              '<div class="npp-rival-sub">Ceiling: <strong>' + esc(formatCeilingRecord(c)) + '</strong> · ' + esc(formatInlineSchedule(cGames)) + '</div>' +
            '</li>';
        });
        html += '</ul>';
      }
    } else {
      // Currently OUTSIDE (#8+) — show Wild Card targets (#5, #6, #7)
      const wildCards = seeds.slice(4, 7);
      const catchableWC = wildCards.filter(function (wc) {
        return effWins(wc) <= myMax;
      });
      const targetList = catchableWC.length > 0 ? catchableWC : wildCards;

      const summaryParts = targetList.map(function (wc) {
        const wcMax = maxEffWins(wc);
        const wcLabel = shortLabel(wc);
        const lossesNeeded = Math.max(0, Math.floor(wcMax - myMax) + 1);
        if (effWins(wc) > myMax) {
          return esc(wcLabel) + ' (out of reach)';
        }
        if (wcMax < myMax) {
          return esc(wcLabel) + ' (passed outright with win-out)';
        }
        if (wcMax === myMax) {
          return '1 loss by ' + esc(wcLabel) + ' (or tiebreaker)';
        }
        return lossesNeeded + ' ' + plural(lossesNeeded, 'loss', 'losses') + ' by ' + esc(wcLabel);
      });

      html +=
        '<div class="npp-section-label">Wild Card Targets (#5–#7 Ahead)</div>' +
        '<p class="npp-inline-note">' +
          (rem > 0
            ? 'If <strong>' + esc(label) + '</strong> wins out to <strong>' + esc(ceilingStr) + '</strong>, look for: ' + summaryParts.join(' · ') + '.'
            : 'Standing at <strong>' + esc(formatRecord(team)) + '</strong> against the #5–#7 Wild Card field:') +
        '</p>' +
        '<ul class="npp-rival-list">';

      targetList.forEach(function (wc) {
        const wcGames = getTeamGames(wc, null, allRemainingGames);
        const h2h = findHeadToHead(teamGames, wc);
        const wcMax = maxEffWins(wc);
        const lossesNeeded = Math.max(0, Math.floor(wcMax - myMax) + 1);
        let needBadge;
        if (effWins(wc) > myMax) {
          needBadge = 'Out of reach';
        } else if (wcMax < myMax) {
          needBadge = 'Passed by winning out';
        } else if (wcMax === myMax) {
          needBadge = 'Needs <strong>1 loss</strong> (or tiebreaker)';
        } else {
          needBadge = 'Needs <strong>' + lossesNeeded + ' ' + plural(lossesNeeded, 'loss', 'losses') + '</strong>';
        }

        html +=
          '<li class="npp-rival-item">' +
            '<div class="npp-rival-top">' +
              '<span class="npp-seed-pill">#' + esc(wc.seed) + '</span> ' +
              '<strong>' + esc(wc.name) + '</strong> <span class="npp-mono">(' + esc(formatRecord(wc)) + ')</span>' +
              (h2h ? ' <span class="npp-h2h-badge">H2H Wk ' + esc(h2h.week) + '</span>' : '') +
            '</div>' +
            '<div class="npp-rival-sub">' + needBadge + ' · ' + esc(formatInlineSchedule(wcGames)) + '</div>' +
          '</li>';
      });
      html += '</ul>';

      const aheadOutside = seeds.filter(function (t) {
        return t.seed > 7 && t.seed < team.seed;
      });
      if (aheadOutside.length > 0) {
        html +=
          '<div class="npp-tiny-note">Also must jump ahead of: ' +
          aheadOutside
            .slice(0, 3)
            .map(function (t) {
              return '#' + t.seed + ' ' + esc(shortLabel(t)) + ' (' + esc(formatRecord(t)) + ')';
            })
            .join(', ') +
          '.</div>';
      }
    }

    // 4. Remaining schedule chips
    html +=
      '<div class="npp-schedule-block">' +
        '<div class="npp-section-label">Remaining Schedule (' + rem + ' left)</div>' +
        '<div class="npp-game-chips">' + renderScheduleChips(teamGames) + '</div>' +
      '</div>';

    return html;
  }

  /**
   * Scenario builder for ELIMINATED teams (Historical Bounce-Back Fun Fact)
   */
  function buildEliminatedContent(team, payload, teamGames) {
    const abbr = resolveTeamAbbr(team);
    const hist = FRANCHISE_HISTORY[abbr];
    const gp = Number(team.gp) || ((Number(team.wins) || 0) + (Number(team.losses) || 0) + (Number(team.ties) || 0));
    const curPct = typeof team.winPct === 'number'
      ? team.winPct
      : (gp > 0 ? effWins(team) / gp : 0);
    const activeSeason = payload && payload.season ? Number(payload.season) : null;

    if (!hist) {
      return (
        '<div class="npp-callout npp-callout--muted">' +
          '<div class="npp-callout-title">📉 Eliminated from Playoff Contention</div>' +
          '<p class="npp-callout-body">' +
            'The <strong>' + esc(team.name) + '</strong> (' + esc(formatRecord(team)) + ') have been mathematically eliminated from the postseason.' +
          '</p>' +
        '</div>'
      );
    }

    // Filter out the exact same season if viewing historical data
    const pastBad = hist.badSeasons.filter(function (entry) {
      return !activeSeason || entry.year < activeSeason;
    });

    // Find most recent completed season as bad or worse (pct <= curPct + epsilon)
    let matchedSeason = null;
    let isHistoricLow = false;
    for (let i = 0; i < pastBad.length; i++) {
      if (pastBad[i].pct <= curPct + 0.005) {
        matchedSeason = pastBad[i];
        break;
      }
    }
    if (!matchedSeason && pastBad.length > 0) {
      isHistoricLow = true;
      matchedSeason = pastBad.reduce(function (worst, cur) {
        return cur.pct < worst.pct ? cur : worst;
      }, pastBad[0]);
    }

    // Find next Super Bowl AFTER matchedSeason
    const sbs = hist.superBowls || [];
    let nextSB = null;
    if (matchedSeason && sbs.length > 0) {
      for (let j = 0; j < sbs.length; j++) {
        if (sbs[j].seasonYear > matchedSeason.year) {
          nextSB = sbs[j];
          break;
        }
      }
    }

    // Find classic bounce-back if matchedSeason is more recent than their last SB
    let classicBounce = null;
    if (!nextSB && sbs.length > 0) {
      const latestSB = sbs[sbs.length - 1];
      for (let k = 0; k < pastBad.length; k++) {
        if (pastBad[k].year < latestSB.seasonYear) {
          for (let m = 0; m < sbs.length; m++) {
            if (sbs[m].seasonYear > pastBad[k].year) {
              classicBounce = { bad: pastBad[k], sb: sbs[m] };
              break;
            }
          }
          if (classicBounce) break;
        }
      }
    }

    let html = '';

    // 1. Last Time This Bad
    html +=
      '<div class="npp-callout npp-callout--muted">' +
        '<div class="npp-callout-title">📜 Franchise Perspective — Eliminated</div>' +
        '<p class="npp-callout-body">';

    if (matchedSeason) {
      if (isHistoricLow) {
        html +=
          'At <strong>' + esc(formatRecord(team)) + '</strong> (' + (curPct * 100).toFixed(1) + '%), ' +
          'the <strong>' + esc(team.name) + '</strong> are pacing near or below their lowest modern mark — ' +
          'their rock-bottom benchmark was <strong>' + matchedSeason.year + ' (' + esc(matchedSeason.rec) + ')</strong>.';
      } else {
        html +=
          'The last time the <strong>' + esc(team.name) + '</strong> finished with a record this bad or worse was ' +
          '<strong>' + matchedSeason.year + ' (' + esc(matchedSeason.rec) + ')</strong>.';
      }
    } else {
      html += 'The <strong>' + esc(team.name) + '</strong> (' + esc(formatRecord(team)) + ') are mathematically eliminated from the playoffs.';
    }
    html += '</p></div>';

    // 2. Super Bowl Bounce-Back Fun Fact
    html += '<div class="npp-subcard npp-subcard--bounce">';
    if (nextSB) {
      const yrs = nextSB.seasonYear - matchedSeason.year;
      html +=
        '<div class="npp-bounce-headline">' +
          (nextSB.won ? '🏆 Super Bowl Bounce-Back — AND THEY WON IT!' : '🏟️ Super Bowl Bounce-Back') +
        '</div>' +
        '<p class="npp-bounce-text">' +
          'Just <strong>' + yrs + ' ' + plural(yrs, 'year') + ' later</strong> (' + nextSB.seasonYear + ' season), ' +
          'the franchise reached <strong>Super Bowl ' + esc(nextSB.sbNum) + '</strong> — ' +
          (nextSB.won
            ? 'and <strong>WON the Lombardi Trophy</strong> over the ' + esc(nextSB.opponent) + '!'
            : 'falling to the ' + esc(nextSB.opponent) + '.') +
        '</p>';
    } else if (sbs.length === 0) {
      html +=
        '<div class="npp-bounce-headline">🧭 Chasing Super Bowl History</div>' +
        '<p class="npp-bounce-text">' +
          'The <strong>' + esc(hist.name) + '</strong> are one of four NFL franchises still seeking their first Super Bowl appearance. ' +
          'Most recent deep playoff run: <strong>' + esc(hist.deepRun) + '</strong>.' +
        '</p>';
    } else {
      const lastSB = sbs[sbs.length - 1];
      html +=
        '<div class="npp-bounce-headline">⏳ Super Bowl Drought & Bounce-Back Precedent</div>' +
        '<p class="npp-bounce-text">' +
          'They haven\'t returned to the Super Bowl since that ' + matchedSeason.year + ' season ' +
          '(last appearance: <strong>' + lastSB.seasonYear + ' Super Bowl ' + esc(lastSB.sbNum) + '</strong>' +
          (lastSB.won ? ' — <strong>Won</strong>' : ' — Loss') + '; recent deep run: ' + esc(hist.deepRun) + ').';
      if (classicBounce) {
        const cbYrs = classicBounce.sb.seasonYear - classicBounce.bad.year;
        html +=
          '<br><span class="npp-bounce-precedent"><strong>Historical precedent:</strong> After going <strong>' +
          esc(classicBounce.bad.rec) + '</strong> in ' + classicBounce.bad.year + ', they reached <strong>Super Bowl ' +
          esc(classicBounce.sb.sbNum) + '</strong> ' + cbYrs + ' ' + plural(cbYrs, 'year') + ' later (' +
          classicBounce.sb.seasonYear + ')' +
          (classicBounce.sb.won ? ' — and <strong>WON it</strong>!' : '.') +
          '</span>';
      }
      html += '</p>';
    }
    html += '</div>';

    // 3. Remaining spoiler games
    const rem = Number(team.gamesRemaining) || 0;
    if (rem > 0) {
      html +=
        '<div class="npp-schedule-block">' +
          '<div class="npp-section-label">Spoiler Games Left (' + rem + ')</div>' +
          '<div class="npp-game-chips">' + renderScheduleChips(teamGames) + '</div>' +
        '</div>';
    }

    return html;
  }

  // =========================================================================
  // 4. SCOPED CSS INJECTION
  // =========================================================================
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '#' + BACKDROP_ID + ' {',
      '  display: none;',
      '  position: fixed;',
      '  inset: 0;',
      '  background: rgba(15, 17, 21, 0.48);',
      '  backdrop-filter: blur(2px);',
      '  z-index: 9998;',
      '  opacity: 0;',
      '  transition: opacity 0.16s ease;',
      '}',
      '#' + BACKDROP_ID + '.is-open {',
      '  display: block;',
      '  opacity: 1;',
      '}',
      '#' + POPOVER_ID + ' {',
      '  position: fixed;',
      '  z-index: 9999;',
      '  width: 390px;',
      '  max-width: calc(100vw - 24px);',
      '  max-height: calc(100vh - 28px);',
      '  display: flex;',
      '  flex-direction: column;',
      '  background: var(--bg-card, #FAF8F3);',
      '  color: var(--text-main, #292621);',
      '  border: 1px solid var(--border-color, #DCD4C4);',
      '  border-radius: 10px;',
      '  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.22), 0 2px 8px rgba(0, 0, 0, 0.1);',
      '  font-family: var(--font-sans, system-ui, -apple-system, sans-serif);',
      '  font-size: 0.875rem;',
      '  line-height: 1.48;',
      '  overflow: hidden;',
      '  opacity: 0;',
      '  transform: translateY(6px) scale(0.985);',
      '  transition: opacity 0.16s ease, transform 0.16s ease;',
      '}',
      '#' + POPOVER_ID + '.is-open {',
      '  opacity: 1;',
      '  transform: translateY(0) scale(1);',
      '}',
      '.npp-header {',
      '  display: flex;',
      '  align-items: flex-start;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  padding: 13px 15px 11px;',
      '  background: var(--bg-main, #F5F1E8);',
      '  border-bottom: 1px solid var(--border-color, #DCD4C4);',
      '  border-top: 4px solid var(--npp-team-color, var(--accent-cyan, #A63A0E));',
      '}',
      '.npp-title-wrap {',
      '  min-width: 0;',
      '  flex: 1;',
      '}',
      '.npp-title-row {',
      '  display: flex;',
      '  align-items: center;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '}',
      '.npp-team-name {',
      '  margin: 0;',
      '  font-size: 1rem;',
      '  font-weight: 700;',
      '  color: var(--text-bright, #181613);',
      '  line-height: 1.25;',
      '}',
      '.npp-seed-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  padding: 1px 7px;',
      '  border-radius: 999px;',
      '  font-size: 0.72rem;',
      '  font-weight: 700;',
      '  font-family: var(--font-mono, monospace);',
      '  background: var(--npp-team-color, var(--accent-cyan, #A63A0E));',
      '  color: #ffffff;',
      '}',
      '.npp-meta-line {',
      '  margin-top: 3px;',
      '  font-size: 0.76rem;',
      '  color: var(--text-muted, #4E4940);',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '}',
      '.npp-close-btn {',
      '  appearance: none;',
      '  border: 1px solid var(--border-color, #DCD4C4);',
      '  background: var(--bg-card, #FAF8F3);',
      '  color: var(--text-muted, #4E4940);',
      '  width: 28px;',
      '  height: 28px;',
      '  border-radius: 6px;',
      '  font-size: 1.15rem;',
      '  line-height: 1;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  flex-shrink: 0;',
      '  transition: background 0.14s ease, color 0.14s ease;',
      '}',
      '.npp-close-btn:hover, .npp-close-btn:focus-visible {',
      '  background: var(--accent-cyan, #A63A0E);',
      '  color: #ffffff;',
      '  border-color: var(--accent-cyan, #A63A0E);',
      '  outline: none;',
      '}',
      '.npp-body {',
      '  padding: 13px 15px;',
      '  overflow-y: auto;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '}',
      '.npp-callout {',
      '  padding: 10px 12px;',
      '  border-radius: 7px;',
      '  border: 1px solid var(--border-color, #DCD4C4);',
      '  background: var(--bg-main, #F5F1E8);',
      '}',
      '.npp-callout--gold {',
      '  border-left: 4px solid #d97706;',
      '}',
      '.npp-callout--emerald {',
      '  border-left: 4px solid #10b981;',
      '}',
      '.npp-callout--cyan {',
      '  border-left: 4px solid var(--accent-cyan, #A63A0E);',
      '}',
      '.npp-callout--amber {',
      '  border-left: 4px solid #f59e0b;',
      '}',
      '.npp-callout--muted {',
      '  border-left: 4px solid var(--text-muted, #6b7280);',
      '}',
      '.npp-callout-title {',
      '  font-weight: 700;',
      '  font-size: 0.86rem;',
      '  color: var(--text-bright, #181613);',
      '  margin-bottom: 4px;',
      '}',
      '.npp-callout-body {',
      '  margin: 0;',
      '  font-size: 0.82rem;',
      '  color: var(--text-main, #292621);',
      '}',
      '.npp-subcard {',
      '  padding: 9px 11px;',
      '  border-radius: 7px;',
      '  border: 1px solid var(--border-color, #DCD4C4);',
      '  background: var(--bg-main, #F5F1E8);',
      '  font-size: 0.81rem;',
      '}',
      '.npp-subcard--gold {',
      '  border-left: 3px solid #d97706;',
      '}',
      '.npp-subcard--bounce {',
      '  border-left: 3px solid var(--accent-cyan, #A63A0E);',
      '}',
      '.npp-bounce-headline {',
      '  font-weight: 700;',
      '  color: var(--text-bright, #181613);',
      '  margin-bottom: 4px;',
      '  font-size: 0.83rem;',
      '}',
      '.npp-bounce-text {',
      '  margin: 0;',
      '  color: var(--text-main, #292621);',
      '}',
      '.npp-bounce-precedent {',
      '  display: inline-block;',
      '  margin-top: 5px;',
      '  font-size: 0.78rem;',
      '  color: var(--text-muted, #4E4940);',
      '}',
      '.npp-section-label {',
      '  font-size: 0.71rem;',
      '  font-weight: 700;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.05em;',
      '  color: var(--text-muted, #4E4940);',
      '  margin-top: 2px;',
      '}',
      '.npp-inline-note {',
      '  margin: 0;',
      '  font-size: 0.8rem;',
      '  color: var(--text-main, #292621);',
      '}',
      '.npp-tiny-note {',
      '  font-size: 0.76rem;',
      '  color: var(--text-muted, #4E4940);',
      '}',
      '.npp-rival-list {',
      '  list-style: none;',
      '  margin: 0;',
      '  padding: 0;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '}',
      '.npp-rival-item {',
      '  padding: 7px 9px;',
      '  border-radius: 6px;',
      '  border: 1px solid var(--border-color, #DCD4C4);',
      '  background: var(--bg-main, #F5F1E8);',
      '}',
      '.npp-rival-top {',
      '  display: flex;',
      '  align-items: center;',
      '  flex-wrap: wrap;',
      '  gap: 5px;',
      '  font-size: 0.81rem;',
      '  color: var(--text-bright, #181613);',
      '}',
      '.npp-rival-sub {',
      '  margin-top: 2px;',
      '  font-size: 0.75rem;',
      '  color: var(--text-muted, #4E4940);',
      '}',
      '.npp-seed-pill {',
      '  display: inline-block;',
      '  padding: 0 5px;',
      '  border-radius: 4px;',
      '  font-size: 0.7rem;',
      '  font-weight: 700;',
      '  font-family: var(--font-mono, monospace);',
      '  background: var(--bg-card, #FAF8F3);',
      '  border: 1px solid var(--border-color, #DCD4C4);',
      '  color: var(--text-bright, #181613);',
      '}',
      '.npp-h2h-badge {',
      '  display: inline-block;',
      '  padding: 0 6px;',
      '  border-radius: 999px;',
      '  font-size: 0.68rem;',
      '  font-weight: 700;',
      '  background: var(--accent-cyan, #A63A0E);',
      '  color: #ffffff;',
      '}',
      '.npp-mono {',
      '  font-family: var(--font-mono, monospace);',
      '  font-size: 0.78rem;',
      '}',
      '.npp-muted {',
      '  color: var(--text-muted, #4E4940);',
      '  font-size: 0.78rem;',
      '}',
      '.npp-schedule-block {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 5px;',
      '}',
      '.npp-game-chips {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 5px;',
      '}',
      '.npp-game-chip {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  padding: 3px 8px;',
      '  border-radius: 5px;',
      '  border: 1px solid var(--border-color, #DCD4C4);',
      '  background: var(--bg-main, #F5F1E8);',
      '  font-size: 0.75rem;',
      '  color: var(--text-bright, #181613);',
      '}',
      '.npp-game-wk {',
      '  font-family: var(--font-mono, monospace);',
      '  font-size: 0.69rem;',
      '  color: var(--text-muted, #4E4940);',
      '}',
      '.npp-footer {',
      '  padding: 10px 15px 12px;',
      '  border-top: 1px solid var(--border-color, #DCD4C4);',
      '  background: var(--bg-main, #F5F1E8);',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '}',
      '.npp-chart-btn {',
      '  appearance: none;',
      '  width: 100%;',
      '  padding: 8px 12px;',
      '  border-radius: 6px;',
      '  border: 1px solid var(--accent-cyan, #A63A0E);',
      '  background: var(--accent-cyan, #A63A0E);',
      '  color: #ffffff;',
      '  font-family: inherit;',
      '  font-size: 0.82rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  transition: filter 0.14s ease, transform 0.12s ease;',
      '}',
      '.npp-chart-btn:hover, .npp-chart-btn:focus-visible {',
      '  filter: brightness(1.08);',
      '  outline: none;',
      '}',
      '.npp-chart-btn:active {',
      '  transform: translateY(1px);',
      '}',
      '@media (max-width: 640px) {',
      '  #' + POPOVER_ID + ' {',
      '    left: 8px !important;',
      '    right: 8px !important;',
      '    bottom: 8px !important;',
      '    top: auto !important;',
      '    width: auto !important;',
      '    max-width: none !important;',
      '    max-height: 82vh;',
      '    border-radius: 14px;',
      '  }',
      '}',
    ].join('\n');
    document.head.appendChild(style);
  }

  // =========================================================================
  // 5. POPOVER LIFECYCLE, POSITIONING & ACCESSIBILITY
  // =========================================================================
  let popoverEl = null;
  let backdropEl = null;
  let activeAnchor = null;
  let activeTeamId = null;
  let openTimestamp = 0;

  function isMobileViewport() {
    return window.innerWidth <= 640;
  }

  function positionPopover(el, anchorEl) {
    if (!el) return;
    if (isMobileViewport() || !anchorEl || typeof anchorEl.getBoundingClientRect !== 'function') {
      if (!isMobileViewport()) {
        // Fallback center on desktop if no anchorEl
        const rect = el.getBoundingClientRect();
        el.style.left = Math.max(12, Math.round((window.innerWidth - rect.width) / 2)) + 'px';
        el.style.top = Math.max(12, Math.round((window.innerHeight - rect.height) / 2)) + 'px';
      }
      return;
    }

    const margin = 12;
    const gap = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const anchor = anchorEl.getBoundingClientRect();
    const popRect = el.getBoundingClientRect();
    const popW = popRect.width || 390;
    const popH = popRect.height || 320;

    // Prefer below anchor; if not enough space, try above; else clamp vertically
    let top;
    if (anchor.bottom + gap + popH <= vh - margin) {
      top = anchor.bottom + gap;
    } else if (anchor.top - gap - popH >= margin) {
      top = anchor.top - gap - popH;
    } else {
      top = Math.max(margin, Math.min(vh - popH - margin, anchor.top));
    }

    // Prefer left-aligned with anchor, clamped within viewport
    let left = anchor.left;
    if (left + popW > vw - margin) {
      left = anchor.right - popW;
    }
    left = Math.max(margin, Math.min(vw - popW - margin, left));

    el.style.left = Math.round(left) + 'px';
    el.style.top = Math.round(top) + 'px';
  }

  function handleOutsideClick(e) {
    if (!popoverEl) return;
    // Ignore the opening click event that bubbled up on the same tick
    if (Date.now() - openTimestamp < 80) return;
    if (popoverEl.contains(e.target)) return;
    if (activeAnchor && activeAnchor.contains && activeAnchor.contains(e.target)) return;
    close();
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape' && popoverEl) {
      e.preventDefault();
      const prevAnchor = activeAnchor;
      close();
      if (prevAnchor && typeof prevAnchor.focus === 'function') {
        try { prevAnchor.focus(); } catch (_) { /* ignore */ }
      }
    }
  }

  function handleViewportChange() {
    if (!popoverEl) return;
    if (backdropEl) {
      backdropEl.classList.toggle('is-open', isMobileViewport());
    }
    positionPopover(popoverEl, activeAnchor);
  }

  function close() {
    if (popoverEl && popoverEl.parentNode) {
      popoverEl.parentNode.removeChild(popoverEl);
    }
    if (backdropEl && backdropEl.parentNode) {
      backdropEl.parentNode.removeChild(backdropEl);
    }
    popoverEl = null;
    backdropEl = null;
    activeAnchor = null;
    activeTeamId = null;
    document.removeEventListener('click', handleOutsideClick, true);
    document.removeEventListener('keydown', handleKeyDown, true);
    window.removeEventListener('resize', handleViewportChange);
    window.removeEventListener('scroll', handleViewportChange, true);
  }

  function open(payload, anchorEl) {
    if (!payload || !payload.teamEntry) return;
    injectStyles();

    const confFallback = (payload.confData && payload.confData.conference) || payload.teamEntry.conference || payload.teamEntry.leagueId || '';
    const team = normalizeTeam(payload.teamEntry, confFallback);
    const teamIdStr = String(team.id);

    // Clicking the same anchor while already open toggles it closed
    if (popoverEl && activeTeamId === teamIdStr && activeAnchor && anchorEl && activeAnchor === anchorEl) {
      close();
      return;
    }

    close();

    activeAnchor = anchorEl || null;
    activeTeamId = teamIdStr;
    openTimestamp = Date.now();

    const rawSeeds = (payload.confData && Array.isArray(payload.confData.seeds)) ? payload.confData.seeds : [payload.teamEntry];
    const normalizedSeeds = rawSeeds.map(function (s) {
      return normalizeTeam(s, confFallback);
    });

    const teamGames = getTeamGames(team, payload.remainingGames, payload.allRemainingGames);
    const catKey = team.categoryKey;

    let bodyHtml = '';
    if (catKey === 'CLINCHED') {
      bodyHtml = buildClinchedContent(team, normalizedSeeds, teamGames, payload.allRemainingGames);
    } else if (catKey === 'ELIMINATED') {
      bodyHtml = buildEliminatedContent(team, payload, teamGames);
    } else {
      // IN_THE_HUNT or ON_THE_BUBBLE
      bodyHtml = buildContenderContent(team, normalizedSeeds, teamGames, payload.allRemainingGames);
    }

    const metaParts = [];
    metaParts.push('<strong>' + esc(formatRecord(team)) + '</strong>');
    if (team.divisionLabel) metaParts.push(esc(team.divisionLabel));
    if (team.confRecordStr) metaParts.push('Conf ' + esc(team.confRecordStr));
    if (team.divRecordStr) metaParts.push('Div ' + esc(team.divRecordStr));
    if (typeof team.netPoints === 'number') {
      const sign = team.netPoints > 0 ? '+' : '';
      metaParts.push('PD ' + sign + team.netPoints);
    }

    // Backdrop for mobile bottom-sheet
    backdropEl = document.createElement('div');
    backdropEl.id = BACKDROP_ID;
    if (isMobileViewport()) {
      backdropEl.classList.add('is-open');
    }
    backdropEl.addEventListener('click', close);
    document.body.appendChild(backdropEl);

    // Popover container
    popoverEl = document.createElement('div');
    popoverEl.id = POPOVER_ID;
    popoverEl.setAttribute('role', 'dialog');
    popoverEl.setAttribute('aria-modal', isMobileViewport() ? 'true' : 'false');
    popoverEl.setAttribute('aria-labelledby', 'npp-dialog-title');
    if (team.color) {
      popoverEl.style.setProperty('--npp-team-color', team.color);
    }

    const hasHighlightFn = typeof payload.onHighlightOnChart === 'function';

    popoverEl.innerHTML =
      '<div class="npp-header">' +
        '<div class="npp-title-wrap">' +
          '<div class="npp-title-row">' +
            '<span class="npp-seed-badge">#' + esc(team.seed || '—') + ' ' + esc(team.conference || '') + '</span>' +
            '<h3 class="npp-team-name" id="npp-dialog-title">' + esc(team.name) + '</h3>' +
          '</div>' +
          '<div class="npp-meta-line">' + metaParts.join(' <span>·</span> ') + '</div>' +
        '</div>' +
        '<button type="button" class="npp-close-btn" aria-label="Close playoff scenario details">&times;</button>' +
      '</div>' +
      '<div class="npp-body">' + bodyHtml + '</div>' +
      (hasHighlightFn
        ? '<div class="npp-footer">' +
            '<button type="button" class="npp-chart-btn">📈 Highlight on Trend Chart</button>' +
          '</div>'
        : '');

    document.body.appendChild(popoverEl);

    // Wire internal buttons
    const closeBtn = popoverEl.querySelector('.npp-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', close);
    }
    const chartBtn = popoverEl.querySelector('.npp-chart-btn');
    if (chartBtn && hasHighlightFn) {
      chartBtn.addEventListener('click', function () {
        const fn = payload.onHighlightOnChart;
        const tid = team.id;
        close();
        try {
          fn(tid);
        } catch (err) {
          if (global.console && console.error) console.error(err);
        }
      });
    }

    // Position and animate open
    positionPopover(popoverEl, anchorEl);
    requestAnimationFrame(function () {
      if (popoverEl) {
        popoverEl.classList.add('is-open');
        positionPopover(popoverEl, anchorEl);
      }
    });

    // Global dismissal & reposition listeners
    document.addEventListener('click', handleOutsideClick, true);
    document.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);
  }

  global.NFLPlayoffPopover = {
    open: open,
    close: close,
  };
})(window);

// Volledige Discogs-dataset (1995–2025): 70 releases, 239 tracks
const TRACKLIST_DATA = [
  {"y":1995,"a":"Doi-Oing","t":"Hotel","s":1743,"tr":[["A1","Hotel (Crowded Looby Mix)","7:05",425],["A2","Hotel (Krasnapolsky A-Dam Mix)","6:57",417],["B1","Hotel (Complimentary Soap Mix)","8:20",500],["B2","Hotel (Family Towers Of Dub Mix)","6:41",401]]},
  {"y":1995,"a":"Dreadzone","t":"Zion Youth","s":1762,"tr":[["A1","Zion Youth (Dreadzone Mix)","4:08",248],["A2","Zion Youth (Digidub Mix)","6:10",370],["B1","Zion Youth (Underworld Mix)","9:56",596],["B2","Zion Youth (Dan Donovan Mix)","9:08",548]]},
  {"y":1995,"a":"G 104","t":"Foolda Gap / Camp King","s":1730,"tr":[["A1","I Wish I Was","7:02",422],["A2","De Beat","4:36",276],["A3","No More Music...","2:50",170],["B1","Somewhere","5:58",358],["B2","Ill And Dangerous","4:18",258],["B3","Dead Soldiers","4:06",246]]},
  {"y":1995,"a":"Maurizio","t":"M4","s":972,"tr":[["A","Untitled","6:34",394],["B","Untitled","9:38",578]]},
  {"y":1995,"a":"Maurizio","t":"M4.5","s":801,"tr":[["A","Untitled","12:52",772],["B","Untitled","0:29",29]]},
  {"y":1995,"a":"Maurizio","t":"M5","s":922,"tr":[["A","Untitled","9:33",573],["B","Untitled","5:49",349]]},
  {"y":1995,"a":"Model 500","t":"Starlight","s":805,"tr":[["A","Starlight","6:24",384],["B","Starlight (Moritz Mix)","7:01",421]]},
  {"y":1995,"a":"Mono Junk","t":"A...","s":1577,"tr":[["A1","A...","7:22",442],["A2","Input 3","5:58",358],["B1","Channel B","8:57",537],["B2","Input 0","4:00",240]]},
  {"y":1995,"a":"Round Three","t":"Acting Crazy","s":1172,"tr":[["A","Acting Crazy (Club Vocal)","9:15",555],["B1","Acting Crazy (Instrumental)","6:22",382],["B2","Acting Crazy (Edit)","3:55",235]]},
  {"y":1995,"a":"Round Two","t":"New Day","s":1396,"tr":[["A1","New Day (Club Vocal Mix)","7:41",461],["A2","New Day (Edit)","4:52",292],["B","New Day (Dub)","10:43",643]]},
  {"y":2000,"a":"Convextion","t":"Venus In Spurs","s":1159,"tr":[["A","Venus In Spurs","8:11",491],["B","Crawling And Hungry","11:08",668]]},
  {"y":2000,"a":"D.Diggler","t":"Microcrystal","s":1240,"tr":[["A","Microcrystal","8:09",489],["B1","Arms Controlled","6:08",368],["B2","Pumpstation","6:23",383]]},
  {"y":2000,"a":"G-Man","t":"Knight Trax Volume Two","s":1133,"tr":[["A","K.4","6:51",411],["B1","K.5","6:18",378],["B2","K.6","5:44",344]]},
  {"y":2000,"a":"Jonas Bering","t":"Emballages","s":1607,"tr":[["A1","Emballages 1","5:42",342],["A2","Emballages 2","4:56",296],["A3","Emballages 3","5:35",335],["B1","Emballages 4","5:20",320],["B2","Emballages 5","5:14",314]]},
  {"y":2000,"a":"Maus & Stolle","t":"For Your Ears Only","s":1362,"tr":[["A1","Remind Me","5:43",343],["A2","2nd Rate People","6:49",409],["B","For Your Ears Only","10:10",610]]},
  {"y":2000,"a":"Pan•American","t":"East Coast Bugs","s":1440,"tr":[["A","East Coast Bugs","14:14",854],["B","Esso","9:46",586]]},
  {"y":2000,"a":"Question","t":"6th Question","s":1454,"tr":[["A1","Untitled","6:00",360],["A2","Untitled","6:20",380],["B1","Untitled","5:35",335],["B2","Untitled","6:19",379]]},
  {"y":2000,"a":"Vladislav Delay","t":"Ranta","s":2153,"tr":[["A1","Ranta","4:29",269],["A2","Karha","11:48",708],["B1","Pietola","16:24",984],["B2","Nesso","3:12",192]]},
  {"y":2000,"a":"Zeta Reticula","t":"EP 1","s":1358,"tr":[["A1","Untitled","5:28",328],["A2","Untitled","5:01",301],["B1","Untitled","6:36",396],["B2","Untitled","5:33",333]]},
  {"y":2000,"a":"Zeta Reticula","t":"EP 2","s":1177,"tr":[["A1","Untitled","4:33",273],["A2","Untitled","4:37",277],["B1","Untitled","4:57",297],["B2","Untitled","5:30",330]]},
  {"y":2005,"a":"2000 & One","t":"Finite State EP","s":1260,"tr":[["A","Remote Control","8:34",514],["B1","Edge Of No Return","3:52",232],["B2","Finite Shape","8:34",514]]},
  {"y":2005,"a":"Adam Beyer","t":"Snuff & Noise","s":726,"tr":[["A","Untitled","6:14",374],["B","Untitled","5:52",352]]},
  {"y":2005,"a":"Dominik Eulberg","t":"Gasthof \"Zum Satten Bass\"","s":915,"tr":[["A","Gasthof \"Zum Satten Bass\" (Frühshopper Mix)","8:47",527],["B","Gasthof \"Zum Satten Bass\" ('89 Mix)","6:28",388]]},
  {"y":2005,"a":"G-Man","t":"Graphite","s":1213,"tr":[["A_01","Graphite","7:04",424],["A_02","Fuchsia","7:02",422],["B_01","Tinge","6:07",367]]},
  {"y":2005,"a":"Jichael Mackson","t":"Breitling Orbiter 8","s":2377,"tr":[["A","Tee Trinken In Braunen Salon","20:12",1212],["B1","O.T.","8:30",510],["B2","Used","10:55",655]]},
  {"y":2005,"a":"L'usine","t":"Inside/Out EP","s":1285,"tr":[["A1","Inside/Out","5:06",306],["A2","Sunset","5:19",319],["B1","These Things","5:43",343],["B2","Keep Me Fading","5:17",317]]},
  {"y":2005,"a":"Luciano","t":"Bombero's / Octogonal","s":1519,"tr":[["A","Bombero's","12:45",765],["B","Octogonal","12:34",754]]},
  {"y":2005,"a":"Tokyo Black Star","t":"Beyond The Future EP","s":853,"tr":[["A","Black Star","7:19",439],["B","Deep Sea","6:54",414]]},
  {"y":2005,"a":"U-Roy","t":"Rootsman","s":883,"tr":[["A","Rootsman","6:45",405],["B","Roots Dub","7:58",478]]},
  {"y":2005,"a":"Âme","t":"Rej EP","s":945,"tr":[["A1","Rej","8:00",480],["B1","Basic Track","7:45",465]]},
  {"y":2010,"a":"Christopher Rau","t":"The Blessing","s":933,"tr":[["A","The Blessing","8:33",513],["B","Herbstens","7:00",420]]},
  {"y":2010,"a":"cv313","t":"Infinit-1","s":1406,"tr":[["A1","Infinit-1 (Original)","6:04",364],["A2","Infinit-1 (Remodel)","6:14",374],["B","Infinit-1 (STL Remix)","11:08",668]]},
  {"y":2010,"a":"DeepChord","t":"Vibrational Studies (In Echospace)","s":826,"tr":[["A","Vibrational Studies (In Echospace)","6:54",414],["B","Symbolism In Transition","6:52",412]]},
  {"y":2010,"a":"Demdike Stare","t":"Forest Of Evil","s":1489,"tr":[["A","Forest Of Evil (Dusk)","14:30",870],["B","Forest Of Evil (Dawn)","10:19",619]]},
  {"y":2010,"a":"Moritz Von Oswald Trio","t":"Restructure 2","s":1060,"tr":[["A","Restructure 2","12:30",750],["B","Restructure 2 Rebuild","5:10",310]]},
  {"y":2010,"a":"Prince Of Denmark","t":"Soulfood","s":1491,"tr":[["A1","Are You Ready Ralph","5:59",359],["A2","187666","5:27",327],["B1","Untitled Tool","6:08",368],["B2","Soulfood","7:17",437]]},
  {"y":2010,"a":"Psykofuk","t":"Psykofuk","s":1345,"tr":[["A1","Psykofuk","11:34",694],["B1","Psykofuk Mix 2","10:51",651]]},
  {"y":2010,"a":"SCB (2)","t":"20_4","s":824,"tr":[["A","20_4","6:47",407],["B","3_5","6:57",417]]},
  {"y":2010,"a":"STL","t":"Things From The Basement","s":2315,"tr":[["A1","Vintage Hunter","9:04",544],["A2","Wasabi Flavoured","7:00",420],["A3","Too Slow","3:26",206],["B1","In My Dreams","11:38",698],["B2","In My Dreams [ Intrusions Dub ]","7:27",447]]},
  {"y":2010,"a":"Vainqueur","t":"Ranges","s":1145,"tr":[["A","Ranges - Expanded","9:22",562],["B","Ranges - Theme","9:43",583]]},
  {"y":2015,"a":"Exos","t":"Q-Box","s":1635,"tr":[["A1","Haus Í Krukku","6:34",394],["A2","Áttfalt","6:42",402],["B1","Gegnum Skráargat","10:03",603],["B2","Spællt","3:56",236]]},
  {"y":2015,"a":"Gunnar Haslam","t":"Margareten EP","s":1461,"tr":[["A1","Poshlost","6:17",377],["A2","Margareten","7:13",433],["B","Replacement","10:51",651]]},
  {"y":2015,"a":"Karma (54)","t":"Heal","s":925,"tr":[["A","Heal","6:05",365],["B1","Rumblefish","4:46",286],["B2","Flee In The Fog","4:34",274]]},
  {"y":2015,"a":"Mono Junk","t":"FP-008","s":1628,"tr":[["A1","Prince Of The Night","6:10",370],["A2","Suomen Moroderit Theme","7:15",435],["B1","Channel B Rmx (co-written By Roberto Bosco)","7:24",444],["B2","Maaliskuu","6:19",379]]},
  {"y":2015,"a":"Nthng","t":"1996","s":1165,"tr":[["A","1996","7:01",421],["B1","Vision Us","5:58",358],["B2","Moving On","6:26",386]]},
  {"y":2015,"a":"Patricia (50)","t":"Bem Inventory","s":2213,"tr":[["A1","Mercury in Retrograde","4:46",286],["A2","Just Visiting (with Cloudface)","7:51",471],["A3","Life is a Hideous Thing","5:45",345],["B1","Bed of Nails","4:24",264],["B2","Needs a Nap","5:11",311],["B3","Hadal Zone","8:56",536]]},
  {"y":2015,"a":"S. Moreira","t":"From A Cosmic Perspective","s":1657,"tr":[["A1","Shuttle Transmissions","6:29",389],["A2","Shuttle Transmissions (Refracted Acid Shuttle Remix)","6:44",404],["B1","Swelling Senses","7:28",448],["B2","Swelling Senses (S. Moreira Meteor Shower Mix)","6:56",416]]},
  {"y":2015,"a":"Shinichi Atobe","t":"Ship-Scope","s":1144,"tr":[["A1","Ship-Scope","3:25",205],["A2","Plug And Delay","4:48",288],["A3","Rainstick","1:35",95],["B","The Red Line","9:16",556]]},
  {"y":2015,"a":"Various","t":"Fortyfive Ways","s":1645,"tr":[["A1","Leaving Peaceful","7:51",471],["A2","A Man Under The Influence","5:16",316],["B1","Dawn 808","8:42",522],["B2","RG En El Casa","5:36",336]]},
  {"y":2015,"a":"Vril (2)","t":"1-4","s":1144,"tr":[["A1","V1","2:36",156],["A2","V2","5:21",321],["B1","V3","5:32",332],["B2","V4","5:35",335]]},
  {"y":2020,"a":"Another Channel","t":"(Dub) Excursion(s)","s":2578,"tr":[["A1","Run Dub","6:11",371],["A2","Amir Dub","4:19",259],["A3","(Yes!) Badness","6:19",379],["A4","Ael Na Dub","4:19",259],["B1","Solid","5:11",311],["B2","Ethiopian Dub","6:01",361],["B3","Uranus","4:40",280],["B4","Run (Babe Roots Remix)","5:58",358]]},
  {"y":2020,"a":"Cyan85","t":"Bay Of Sampieri","s":1432,"tr":[["A1","Chase Your Mind","3:46",226],["A2","Computor Punk","3:56",236],["A3","Orbital Romance","4:39",279],["B1","Astral Stream","6:03",363],["B2","Bay Of Sampieri","5:28",328]]},
  {"y":2020,"a":"Dengue Dengue Dengue!","t":"Continentes Perdidos","s":1212,"tr":[["A1","Lemuria","6:10",370],["A2","Hiperbórea","5:12",312],["B1","Atlántida","5:36",336],["B2","Mu","3:14",194]]},
  {"y":2020,"a":"Harrison BDP","t":"Cathedrals EP","s":2105,"tr":[["A1","The Devil In Disguise","9:37",577],["A2","Dark Water","7:55",475],["B1","Cathedrals","10:21",621],["B2","Reflections","7:12",432]]},
  {"y":2020,"a":"Milton Jackson","t":"Sunset In A Frame","s":1451,"tr":[["A1","Bumped","5:06",306],["A2","This World Will Never Be Right","5:59",359],["B1","Sunset In A Frame","6:08",368],["B2","16 Levels","6:58",418]]},
  {"y":2020,"a":"Muslimgauze","t":"Sadaam'sChildren","s":3711,"tr":[["A1","Tikrit Brotherhood Quartet","16:51",1011],["A2","Effendi","14:25",865],["B1","Believers Of The Blind Sheikh","19:59",1199],["B2","Gulf Between Us","10:36",636]]},
  {"y":2020,"a":"Om Unit","t":"Submerged","s":1662,"tr":[["A1","Patterning","4:30",270],["A2","A Groove","4:31",271],["A3","Vertigo","4:42",282],["B1","Runes","5:14",314],["B2","Long Summer","3:59",239],["B3","Peninsula","4:46",286]]},
  {"y":2020,"a":"Paradise 3001","t":"Low Sun Archives","s":1738,"tr":[["A1","Several Huge Yellow Snaplike Somethings","5:49",349],["A2","Low Sun In Dub","6:05",365],["B1","Inner Rhythm (Bio Sensitive Mix)","6:10",370],["B2","Beautification Bang Bang (Daktari Mix)","4:57",297],["B3","Gates Of Eden","5:57",357]]},
  {"y":2020,"a":"Pub","t":"Summer","s":1683,"tr":[["A1","Summer","16:16",976],["B1","Fragile Root","11:47",707]]},
  {"y":2020,"a":"VersA (2)","t":"Temple Song / Breakthrough / Biosphere","s":863,"tr":[["A","Temple Song","5:58",358],["B1","Breakthrough","3:52",232],["B2","Biosphere","4:33",273]]},
  {"y":2025,"a":"Basic Channel","t":"Octagon / Octaedre","s":1558,"tr":[["A","Octagon","12:53",773],["B","Octaedre","13:05",785]]},
  {"y":2025,"a":"Basic Channel","t":"Q 1.1","s":1175,"tr":[["A1","Q1.1/I","7:53",473],["A2","Q1.1/II","4:17",257],["B1","Q1.1/III","6:19",379],["B2","Q1.1/IIII","1:06",66]]},
  {"y":2025,"a":"Basic Channel","t":"Quadrant Dub","s":2192,"tr":[["A","Quadrant Dub I","20:56",1256],["B","Quadrant Dub II","15:36",936]]},
  {"y":2025,"a":"Basic Channel","t":"Radiance","s":1853,"tr":[["A","Radiance I","13:28",808],["B1","Radiance II","3:58",238],["B2","Radiance III","13:27",807]]},
  {"y":2025,"a":"Cousin","t":"Fly In Amber","s":1856,"tr":[["A1","Slip Logic","5:50",350],["A2","Softening","6:33",393],["A3","Fly In Amber","6:40",400],["B1","Rummage","5:48",348],["B2","Stepping Stoned","6:05",365]]},
  {"y":2025,"a":"Ghost Dubs","t":"Extended Damaged Versions","s":1695,"tr":[["A1","Dub Regulator","4:47",287],["A2","Wired Version","4:13",253],["A3","Thin Dub","5:48",348],["B1","Chemical Version","5:54",354],["B2","Dub Craft","2:23",143],["B3","Lobotomy Version","5:10",310]]},
  {"y":2025,"a":"Gombeen & Doygen","t":"Prada / The Sequel","s":1207,"tr":[["A","Prada","10:12",612],["B","The Sequel","9:55",595]]},
  {"y":2025,"a":"Purelink","t":"Faith","s":2301,"tr":[["A1","Looked Me Right In The Eye","6:37",397],["A2","Rookie","6:40",400],["A3","Kite Scene","6:06",366],["B1","Yoke","5:44",344],["B2","First Iota","5:42",342],["B3","Circle of Dust","7:32",452]]},
  {"y":2025,"a":"Substance & Vainqueur","t":"Libration / Resonance","s":1106,"tr":[["A","Libration","9:15",555],["B","Resonance","9:11",551]]},
  {"y":2025,"a":"Vril (2)","t":"Crystal Cell Energy","s":1830,"tr":[["A1","Crystal Cell Energy","5:10",310],["A2","Bruch Im Nullpunkt","5:24",324],["A3","Secondary Devices","3:42",222],["B1","Tasche Voller Regen","4:20",260],["B2","Bruch Im Nullpunkt (Parallel 9 Remix)","7:06",426],["B3","Shifting","4:48",288]]}
];

(function initTracklist() {
  const root = document.getElementById("tracklist-doc");
  if (!root) return;

  const YEARS = [1995, 2000, 2005, 2010, 2015, 2020, 2025];
  const state = {
    year: "ALL",
    sort: "YEAR" // YEAR | ARTIST
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDuration(totalSec) {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
  }

  function getFiltered() {
    let list = TRACKLIST_DATA.filter((rel) => {
      return state.year === "ALL" || rel.y === state.year;
    });

    list = [...list];
    if (state.sort === "YEAR") {
      list.sort((a, b) => a.y - b.y || a.a.localeCompare(b.a) || a.t.localeCompare(b.t));
    } else if (state.sort === "ARTIST") {
      list.sort((a, b) => a.a.localeCompare(b.a) || a.y - b.y || a.t.localeCompare(b.t));
    }
    return list;
  }

  root.innerHTML = `
    <div class="txt-controls">
      <div class="txt-control-row" id="txt-years">
        <span class="txt-key">YEAR</span>
        <div class="txt-options">
          <button type="button" class="txt-opt is-active" data-year="ALL">[ALL]</button>
          ${YEARS.map((y) => `<button type="button" class="txt-opt" data-year="${y}">[${y}]</button>`).join("")}
        </div>
      </div>

      <div class="txt-control-row" id="txt-sorts">
        <span class="txt-key">SORT</span>
        <div class="txt-options">
          <button type="button" class="txt-opt is-active" data-sort="YEAR">[YEAR]</button>
          <button type="button" class="txt-opt" data-sort="ARTIST">[ARTIST A–Z]</button>
        </div>
      </div>
    </div>

    <div class="txt-output" id="txt-output"></div>
  `;

  const outputEl = document.getElementById("txt-output");

  function renderRelease(rel, num, showYearCol) {
    const idxStr = String(num).padStart(2, "0");
    const yearPrefix = showYearCol ? `<span class="txt-year-tag">${rel.y}</span>` : "";

    const tracksHtml = `<div class="txt-tracks">${rel.tr
      .map(
        ([pos, title, len]) => `
        <div class="txt-track">
          <span class="txt-pos">${escapeHtml(pos)}</span>
          <span class="txt-track-title">${escapeHtml(title)}</span>
          <span class="txt-len">${escapeHtml(len)}</span>
        </div>`
      )
      .join("")}</div>`;

    return `
      <div class="txt-release">
        <div class="txt-release-head">
          <span class="txt-idx">${idxStr}</span>
          ${yearPrefix}
          <span class="txt-release-name">
            <span class="txt-artist">${escapeHtml(rel.a)}</span>
            <span class="txt-dash"> — </span>
            <span class="txt-title">${escapeHtml(rel.t)}</span>
          </span>
          <span class="txt-total">${formatDuration(rel.s)}</span>
        </div>
        ${tracksHtml}
      </div>
    `;
  }

  function render() {
    const list = getFiltered();
    const totalTracks = list.reduce((sum, r) => sum + r.tr.length, 0);

    if (state.sort === "YEAR") {
      const grouped = new Map();
      list.forEach((rel) => {
        if (!grouped.has(rel.y)) grouped.set(rel.y, []);
        grouped.get(rel.y).push(rel);
      });

      let html = "";
      grouped.forEach((items, year) => {
        const yTracks = items.reduce((sum, r) => sum + r.tr.length, 0);
        const ySec = items.reduce((sum, r) => sum + r.s, 0);
        const yAvg = formatDuration(Math.round(ySec / yTracks));

        html += `
          <section class="txt-group">
            <div class="txt-group-bar">
              <span class="txt-group-year">${year}</span>
              <span class="txt-group-stats">${items.length} releases · ${yTracks} tracks · avg ${yAvg}</span>
            </div>
            ${items.map((rel, i) => renderRelease(rel, i + 1, false)).join("")}
          </section>
        `;
      });
      outputEl.innerHTML = html;
    } else {
      outputEl.innerHTML = `
        <section class="txt-group">
          <div class="txt-group-bar">
            <span class="txt-group-year">A — Z</span>
            <span class="txt-group-stats">${list.length} releases · ${totalTracks} tracks</span>
          </div>
          ${list.map((rel, i) => renderRelease(rel, i + 1, true)).join("")}
        </section>
      `;
    }
  }

  document.getElementById("txt-years").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-year]");
    if (!btn) return;
    state.year = btn.dataset.year === "ALL" ? "ALL" : Number(btn.dataset.year);
    root.querySelectorAll("[data-year]").forEach((b) => b.classList.toggle("is-active", b === btn));
    render();
  });

  document.getElementById("txt-sorts").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sort]");
    if (!btn) return;
    state.sort = btn.dataset.sort;
    root.querySelectorAll("[data-sort]").forEach((b) => b.classList.toggle("is-active", b === btn));
    render();
  });

  render();
})();
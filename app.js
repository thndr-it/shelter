(() => {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const STORAGE_KEY = "shelter_map_draft_v1";

  // Точна геометрія приміщень на плані 2000x2000 px
  const ROOM_LAYOUT = {
    // Зона 1
    "1.1": { zone: "1", x: 1344, y: 1324, w: 336, h: 72,  mode: "horizontal", badgeX: 1356, badgeY: 1346 },
    "1.2": { zone: "1", x: 458,  y: 1404, w: 733, h: 128, mode: "wide",       badgeX: 470,  badgeY: 1414 },
    "1.3": { zone: "1", x: 734,  y: 1328, w: 604, h: 63,  mode: "horizontal", badgeX: 746,  badgeY: 1346 },
    "1.4": { zone: "1", x: 358,  y: 1328, w: 372, h: 68,  mode: "horizontal", badgeX: 370,  badgeY: 1348 },
    "1.5": { zone: "1", x: 168,  y: 1285, w: 124, h: 207, mode: "vertical",   badgeX: 178,  badgeY: 1295 },
    "1.6": { zone: "1", x: 358,  y: 1545, w: 210, h: 163, mode: "box",        badgeX: 368,  badgeY: 1555 },
    "1.7": { zone: "1", x: 660,  y: 1544, w: 716, h: 60,  mode: "horizontal", badgeX: 672,  badgeY: 1560 },

    // Зона 2
    "2.1": { zone: "2", x: 1066, y: 441,  w: 154, h: 151, mode: "box",        badgeX: 1076, badgeY: 451 },
    "2.2": { zone: "2", x: 1154, y: 597,  w: 156, h: 142, mode: "box-tr",     badgeX: 1248, badgeY: 607 },
    "2.3": { zone: "2", x: 1007, y: 597,  w: 143, h: 142, mode: "box",        badgeX: 1017, badgeY: 607 },
    "2.4": { zone: "2", x: 1323, y: 503,  w: 162, h: 154, mode: "box-bottom", badgeX: 1333, badgeY: 513, textY: 620 },
    "2.5": { zone: "2", x: 1323, y: 355,  w: 211, h: 141, mode: "box-bottom", badgeX: 1333, badgeY: 365, textY: 464 },
    "2.6": { zone: "2", x: 1545, y: 355,  w: 158, h: 210, mode: "box-bottom", badgeX: 1555, badgeY: 365, textY: 516 },
    "2.7": { zone: "2", x: 1545, y: 577,  w: 158, h: 209, mode: "box-bottom", badgeX: 1555, badgeY: 587, textY: 738 },

    // Зона 3
    "3.1": { zone: "3", x: 660,  y: 1028, w: 90,  h: 162, mode: "vertical",   badgeX: 668,  badgeY: 1038 },
    "3.2": { zone: "3", x: 660,  y: 880,  w: 90,  h: 143, mode: "vertical",   badgeX: 668,  badgeY: 890 },
    "3.3": { zone: "3", x: 800,  y: 749,  w: 137, h: 119, mode: "box",        badgeX: 810,  badgeY: 759 },
    "3.4": { zone: "3", x: 800,  y: 874,  w: 137, h: 117, mode: "box",        badgeX: 810,  badgeY: 884 },
    "3.5": { zone: "3", x: 800,  y: 997,  w: 98,  h: 253, mode: "vertical",   badgeX: 810,  badgeY: 1007 }
  };

  const BADGE_W = 52;
  const BADGE_H = 28;
  const BADGE_R = 7;

  // Входи в укриття
  const ENTRANCES = {
    road: {
      id: "road",
      label: "Вхід від дороги",
      shortLabel: "Від дороги (через 1.1)",
      pinX: 1485,
      pinY: 1255,
      node: "ent_road",
      color: "#1D4ED8"
    },
    parking: {
      id: "parking",
      label: "Вхід з парковки",
      shortLabel: "З парковки (через 1.4)",
      pinX: 545,
      pinY: 1225,
      node: "ent_parking",
      color: "#C2410C"
    },
    lyceum: {
      id: "lyceum",
      label: "Вхід зсередини ліцею",
      shortLabel: "Зсередини ліцею (через 2.1)",
      pinX: 1185,
      pinY: 365,
      node: "ent_lyceum",
      color: "#0F766E"
    },
    road2: {
      id: "road2",
      label: "Вхід від дороги",
      shortLabel: "Від дороги (через коридор)",
      pinX: 1412,
      pinY: 816,
      node: "ent_road2",
      color: "#0F766E"
    }
  };

  // Граф реальних коридорів та дверних прорізів для прокладання маршрутів
  const NAV_NODES = {
    // Група 1 + вхід від дороги
    ent_road:    { x: 1485, y: 1295 },
    n_road_top:  { x: 1425, y: 1295 },
    n_11_in:     { x: 1425, y: 1360 },
    n_11_w:      { x: 1396, y: 1360 },
    n_12_vest:   { x: 1396, y: 1470 },
    n_12_door:   { x: 1191, y: 1470 },
    n_11_13:     { x: 1341, y: 1360 },
    n_13_14:     { x: 732,  y: 1360 },
    n_14_park:   { x: 685,  y: 1360 },
    n_14_west:   { x: 325,  y: 1360 },
    n_16_hall:   { x: 325,  y: 1574 },
    n_16_17:     { x: 612,  y: 1574 },

    "room_1.1":  { x: 1510, y: 1360 },
    "room_1.2":  { x: 880,  y: 1470 },
    "room_1.3":  { x: 1050, y: 1360 },
    "room_1.4":  { x: 550,  y: 1360 },
    "room_1.5":  { x: 230,  y: 1360 },
    "room_1.6":  { x: 463,  y: 1574 },
    "room_1.7":  { x: 880,  y: 1574 },

    // Вхід з парковки + Група 3
    ent_parking: { x: 622,  y: 1225 },
    n_park_vest: { x: 685,  y: 1282 },
    n_g3_door:   { x: 685,  y: 1230 },
    n_g3_bot:    { x: 775,  y: 1230 },
    n_g3_31:     { x: 775,  y: 1135 },
    n_g3_35:     { x: 775,  y: 1055 },
    n_g3_34:     { x: 775,  y: 965  },
    n_g3_32:     { x: 775,  y: 938  },
    n_g3_33:     { x: 775,  y: 825  },

    "room_3.1":  { x: 735,  y: 1135 },
    "room_3.2":  { x: 735,  y: 938  },
    "room_3.3":  { x: 825,  y: 825  },
    "room_3.4":  { x: 825,  y: 965  },
    "room_3.5":  { x: 822,  y: 1055 },

    // Входи у Групу 2 (зсередини ліцею через 2.1 та від дороги через коридор)
    ent_lyceum:  { x: 1268, y: 455  },
    n_lyc_land:  { x: 1268, y: 560  },
    n_21_door:   { x: 1198, y: 560  },
    ent_road2:   { x: 1412, y: 768  },
    n_g2_hub:    { x: 1412, y: 688  },
    n_24_door:   { x: 1450, y: 688  },
    n_g2_cor_b:  { x: 1510, y: 688  },
    n_27_door:   { x: 1510, y: 718  },
    n_26_door:   { x: 1510, y: 526  },
    n_25_door:   { x: 1510, y: 486  },
    n_22_23:     { x: 1198, y: 622  },
    n_22_mid:    { x: 1198, y: 688  },

    "room_2.1":  { x: 1198, y: 510  },
    "room_2.2":  { x: 1275, y: 688  },
    "room_2.3":  { x: 1125, y: 622  },
    "room_2.4":  { x: 1450, y: 642  },
    "room_2.5":  { x: 1510, y: 428  },
    "room_2.6":  { x: 1572, y: 526  },
    "room_2.7":  { x: 1572, y: 718  }
  };

  const NAV_EDGES = [
    // Група 1
    ["ent_road", "n_road_top"],
    ["n_road_top", "n_11_in"],
    ["n_11_in", "room_1.1"],
    ["n_11_in", "n_11_w"],
    ["n_11_w", "n_12_vest"],
    ["n_12_vest", "n_12_door"],
    ["n_12_door", "room_1.2"],
    ["n_11_w", "n_11_13"],
    ["n_11_13", "room_1.3"],
    ["room_1.3", "n_13_14"],
    ["n_13_14", "n_14_park"],
    ["n_14_park", "room_1.4"],
    ["room_1.4", "n_14_west"],
    ["n_14_west", "room_1.5"],
    ["n_14_west", "n_16_hall"],
    ["n_16_hall", "room_1.6"],
    ["room_1.6", "n_16_17"],
    ["n_16_17", "room_1.7"],

    // Парковка -> 1.4 та Група 3
    ["ent_parking", "n_park_vest"],
    ["n_park_vest", "n_14_park"],
    ["n_park_vest", "n_g3_door"],
    ["n_g3_door", "n_g3_bot"],
    ["n_g3_bot", "n_g3_31"],
    ["n_g3_31", "room_3.1"],
    ["n_g3_31", "n_g3_35"],
    ["n_g3_35", "room_3.5"],
    ["n_g3_35", "n_g3_34"],
    ["n_g3_34", "room_3.4"],
    ["n_g3_34", "n_g3_32"],
    ["n_g3_32", "room_3.2"],
    ["n_g3_32", "n_g3_33"],
    ["n_g3_33", "room_3.3"],

    // Група 2 (зсередини ліцею через 2.1 + від дороги через коридор)
    ["ent_lyceum", "n_lyc_land"],
    ["n_lyc_land", "n_21_door"],
    ["n_21_door", "room_2.1"],
    ["n_21_door", "n_22_23"],
    ["n_22_23", "room_2.3"],
    ["n_22_23", "n_22_mid"],
    ["n_22_mid", "room_2.2"],
    ["room_2.2", "n_g2_hub"],
    ["ent_road2", "n_g2_hub"],
    ["n_g2_hub", "n_24_door"],
    ["n_24_door", "room_2.4"],
    ["n_24_door", "n_g2_cor_b"],
    ["n_g2_cor_b", "n_27_door"],
    ["n_27_door", "room_2.7"],
    ["n_g2_cor_b", "n_26_door"],
    ["n_26_door", "room_2.6"],
    ["n_26_door", "n_25_door"],
    ["n_25_door", "room_2.5"]
  ];

  // Побудова списку суміжності для алгоритму Дейкстри
  const NAV_ADJ = {};
  for (const [a, b] of NAV_EDGES) {
    const na = NAV_NODES[a];
    const nb = NAV_NODES[b];
    const dist = Math.hypot(na.x - nb.x, na.y - nb.y);
    if (!NAV_ADJ[a]) NAV_ADJ[a] = [];
    if (!NAV_ADJ[b]) NAV_ADJ[b] = [];
    NAV_ADJ[a].push({ to: b, dist });
    NAV_ADJ[b].push({ to: a, dist });
  }

  function findShortestPath(startNode, endNode) {
    const dist = { [startNode]: 0 };
    const prev = {};
    const visited = new Set();
    const queue = [startNode];

    while (queue.length > 0) {
      queue.sort((a, b) => (dist[a] ?? Infinity) - (dist[b] ?? Infinity));
      const curr = queue.shift();
      if (visited.has(curr)) continue;
      visited.add(curr);
      if (curr === endNode) break;

      for (const edge of NAV_ADJ[curr] || []) {
        if (visited.has(edge.to)) continue;
        const alt = dist[curr] + edge.dist;
        if (alt < (dist[edge.to] ?? Infinity)) {
          dist[edge.to] = alt;
          prev[edge.to] = curr;
          queue.push(edge.to);
        }
      }
    }

    if (dist[endNode] === undefined) return null;
    const path = [];
    let cur = endNode;
    while (cur) {
      path.unshift(NAV_NODES[cur]);
      cur = prev[cur];
    }
    return { points: path, length: dist[endNode] };
  }

  function getAllowedEntrancesForRoom(roomId) {
    const zone = ROOM_LAYOUT[roomId]?.zone;
    if (zone === "1") return ["road", "parking"];
    if (zone === "2") return ["lyceum", "road2"];
    if (zone === "3") return ["parking"];
    return [];
  }

  function getDefaultEntranceForRoom(roomId) {
    const allowed = getAllowedEntrancesForRoom(roomId);
    if (allowed.length <= 1) return allowed[0] || null;
    // Для групи 1 автоматично вибираємо найкоротший вхід (від дороги або з парковки)
    let bestId = allowed[0];
    let bestLen = Infinity;
    for (const entId of allowed) {
      const res = findShortestPath(ENTRANCES[entId].node, `room_${roomId}`);
      if (res && res.length < bestLen) {
        bestLen = res.length;
        bestId = entId;
      }
    }
    return bestId;
  }

  // Режим редагування активується лише за спеціальним посиланням (?edit або #edit)
  const isEditUrl =
    new URLSearchParams(window.location.search).has("edit") ||
    window.location.hash === "#edit";

  // Deep clone data from data.js
  const originalData = JSON.parse(JSON.stringify(window.SHELTER_DATA));
  if (!Array.isArray(originalData.annotations)) originalData.annotations = [];
  if (!Array.isArray(originalData.schedule)) originalData.schedule = [];
  let data = isEditUrl ? loadInitialData() : JSON.parse(JSON.stringify(originalData));
  if (!Array.isArray(data.annotations)) data.annotations = [];
  if (!Array.isArray(data.schedule)) data.schedule = JSON.parse(JSON.stringify(originalData.schedule));

  // App state
  let activeZone = "all";
  let activeWeekId = "all";
  let detectedWeekId = null;
  let searchQuery = "";
  let selectedRoomId = null;
  let selectedClassName = null;
  let activeEntranceId = null;
  let editMode = isEditUrl;
  let editingRoomId = null;
  let placingLabelMode = false;
  let editingLabelId = null;
  let pendingLabelPos = null;
  let hasUnsavedDraft = isEditUrl && checkHasDraft();

  // Pan & Zoom state
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let minScale = 0.2;
  const maxScale = 3.2;

  // DOM elements
  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const updatedLabel = document.getElementById("updatedLabel");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const searchStatus = document.getElementById("searchStatus");
  const zoneFilters = document.getElementById("zoneFilters");
  const toggleClassPickerBtn = document.getElementById("toggleClassPickerBtn");
  const classPickerBtnLabel = document.getElementById("classPickerBtnLabel");
  const classPickerTitle = document.getElementById("classPickerTitle");
  const weekSelect = document.getElementById("weekSelect");
  const classPickerPanel = document.getElementById("classPickerPanel");
  const closeClassPickerBtn = document.getElementById("closeClassPickerBtn");
  const classPickerGrid = document.getElementById("classPickerGrid");
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const toggleSidebarBtn = document.getElementById("toggleSidebarBtn");
  const closeSidebarBtn = document.getElementById("closeSidebarBtn");
  const roomListEl = document.getElementById("roomList");
  const mapViewport = document.getElementById("mapViewport");
  const mapStage = document.getElementById("mapStage");
  const roomsLayer = document.getElementById("roomsLayer");
  const routeLayer = document.getElementById("routeLayer");
  const entrancesLayer = document.getElementById("entrancesLayer");
  const annotationsLayer = document.getElementById("annotationsLayer");

  const zoomInBtn = document.getElementById("zoomInBtn");
  const zoomOutBtn = document.getElementById("zoomOutBtn");
  const zoomResetBtn = document.getElementById("zoomResetBtn");

  const roomCard = document.getElementById("roomCard");
  const cardBadge = document.getElementById("cardBadge");
  const cardZone = document.getElementById("cardZone");
  const cardClasses = document.getElementById("cardClasses");
  const cardNote = document.getElementById("cardNote");
  const cardScheduleBox = document.getElementById("cardScheduleBox");
  const cardScheduleTitle = document.getElementById("cardScheduleTitle");
  const cardScheduleCount = document.getElementById("cardScheduleCount");
  const cardScheduleWeeks = document.getElementById("cardScheduleWeeks");
  const cardRouteBox = document.getElementById("cardRouteBox");
  const cardRouteBtns = document.getElementById("cardRouteBtns");
  const closeCardBtn = document.getElementById("closeCardBtn");
  const cardFitRouteBtn = document.getElementById("cardFitRouteBtn");
  const cardZoomBtn = document.getElementById("cardZoomBtn");
  const cardEditBtn = document.getElementById("cardEditBtn");

  const editBanner = document.getElementById("editBanner");
  const editHintText = document.getElementById("editHintText");
  const unsavedBadge = document.getElementById("unsavedBadge");
  const addLabelBtn = document.getElementById("addLabelBtn");
  const copyDataBtn = document.getElementById("copyDataBtn");
  const downloadDataBtn = document.getElementById("downloadDataBtn");
  const resetDraftBtn = document.getElementById("resetDraftBtn");
  const exitEditBtn = document.getElementById("exitEditBtn");
  const printBtn = document.getElementById("printBtn");

  const editModal = document.getElementById("editModal");
  const editModalTitle = document.getElementById("editModalTitle");
  const editForm = document.getElementById("editForm");
  const editClassesInput = document.getElementById("editClassesInput");
  const editNoteInput = document.getElementById("editNoteInput");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const cancelModalBtn = document.getElementById("cancelModalBtn");

  const labelModal = document.getElementById("labelModal");
  const labelModalTitle = document.getElementById("labelModalTitle");
  const labelForm = document.getElementById("labelForm");
  const labelTextInput = document.getElementById("labelTextInput");
  const labelSizeInput = document.getElementById("labelSizeInput");
  const labelSizeVal = document.getElementById("labelSizeVal");
  const labelRotateInput = document.getElementById("labelRotateInput");
  const labelRotateVal = document.getElementById("labelRotateVal");
  const labelOpacityInput = document.getElementById("labelOpacityInput");
  const labelOpacityVal = document.getElementById("labelOpacityVal");
  const labelColorSwatches = document.getElementById("labelColorSwatches");
  const labelBgSwatches = document.getElementById("labelBgSwatches");
  const deleteLabelBtn = document.getElementById("deleteLabelBtn");
  const closeLabelModalBtn = document.getElementById("closeLabelModalBtn");
  const cancelLabelModalBtn = document.getElementById("cancelLabelModalBtn");
  const toastEl = document.getElementById("toast");

  const TEXT_COLORS = ["#0F172A", "#64748B", "#DC2626", "#1D4ED8", "#0F766E", "#C2410C", "#7C3AED", "#FFFFFF"];
  const BG_COLORS = ["none", "#FFFFFF", "#FEF08A", "#FEE2E2", "#DCFCE7", "#DBEAFE", "#1D4ED8", "#DC2626", "#0F766E"];
  let selectedLabelColor = "#0F172A";
  let selectedLabelBg = "#FFFFFF";

  function loadInitialData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.rooms) return parsed;
      }
    } catch (_) {}
    return JSON.parse(JSON.stringify(window.SHELTER_DATA));
  }

  function checkHasDraft() {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch (_) {
      return false;
    }
  }

  function saveDraft() {
    data.updatedAt = new Date().toISOString().slice(0, 10);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      hasUnsavedDraft = true;
      if (isEditUrl) {
    setEditMode(true);
  }
  updateDraftIndicator();
    } catch (_) {}
  }

  function updateDraftIndicator() {
    unsavedBadge.classList.toggle("hidden", !hasUnsavedDraft);
    updatedLabel.textContent = data.updatedAt ? `Оновлено: ${data.updatedAt}` : "";
  }

  function normalizeText(str) {
    return (str || "")
      .toLowerCase()
      .replace(/[–—]/g, "-")
      .replace(/\s+/g, " ")
      .trim();
  }

  function parseClassesList(classesStr) {
    if (!classesStr) return [];
    return classesStr
      .split(/[,/]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function getMatchedRoomIds() {
    const q = normalizeText(searchQuery);
    if (!q) return new Set();

    const matched = new Set();
    for (const id of Object.keys(ROOM_LAYOUT)) {
      const room = data.rooms[id] || { classes: "", note: "" };
      const haystack = normalizeText(`${id} ${room.classes} ${room.note}`);
      // Match either full substring or without hyphens (e.g., "7б" matches "7-б")
      const compactQ = q.replace(/[-\s]/g, "");
      const compactHay = haystack.replace(/[-\s]/g, "");
      if (haystack.includes(q) || (compactQ.length >= 2 && compactHay.includes(compactQ))) {
        matched.add(id);
      }
    }
    return matched;
  }

  // Smart line wrapping & font fitting for each room geometry
  function computeRoomTextLayout(id, layout, classesStr) {
    const raw = (classesStr || "").trim();
    if (!raw) return { lines: [], fontSize: 22, cx: layout.x + layout.w / 2, cy: layout.y + layout.h / 2 };

    let lines = [];
    let fontSize = 24;
    let cx = layout.x + layout.w / 2;
    let cy = layout.y + layout.h / 2;
    let maxW = layout.w - 16;

    if (layout.mode === "horizontal") {
      // Text sits to the right of the left-aligned badge
      const leftEdge = layout.badgeX + BADGE_W + 10;
      const availW = layout.x + layout.w - leftEdge - 8;
      cx = leftEdge + availW / 2;
      cy = layout.y + layout.h / 2;
      maxW = availW;
      lines = [raw.replace(/\s*\/\s*/g, "  /  ")];
      fontSize = 24;
    } else if (layout.mode === "wide") {
      cx = layout.x + layout.w / 2 + 20;
      cy = layout.y + layout.h / 2;
      maxW = layout.w - 90;
      lines = [raw.replace(/\s*\/\s*/g, "  /  ")];
      fontSize = 28;
    } else if (layout.mode === "vertical") {
      const topEdge = layout.badgeY + BADGE_H + 8;
      const availH = layout.y + layout.h - topEdge - 6;
      cy = topEdge + availH / 2;
      maxW = layout.w - 12;
      const items = parseClassesList(raw);
      lines = items.length <= 4 ? items : chunkPairs(items);
      fontSize = layout.w <= 95 ? 23 : 24;
    } else if (layout.mode === "box-bottom") {
      // Rooms 2.4–2.7: sit below the existing architectural area label
      cy = layout.textY;
      maxW = layout.w - 14;
      const items = parseClassesList(raw);
      if (layout.w >= 195 && items.length <= 3) {
        lines = [items.join(", ")];
        fontSize = 23;
      } else if (items.length <= 2) {
        lines = [items.join(", ")];
        fontSize = 23;
      } else {
        lines = chunkPairs(items);
        fontSize = 22;
      }
    } else if (layout.mode === "box-tr") {
      // Room 2.2: badge is top-right, dark gray corner is bottom-right
      cx = layout.x + layout.w / 2 - 10;
      cy = layout.y + layout.h / 2 + 8;
      maxW = layout.w - 26;
      const items = parseClassesList(raw);
      lines = items.length <= 2 ? [items.join(", ")] : chunkPairs(items);
      fontSize = 23;
    } else {
      // Standard box rooms (1.6, 2.1, 2.3, 3.3, 3.4)
      const topEdge = layout.badgeY + BADGE_H + 6;
      const availH = layout.y + layout.h - topEdge - 6;
      cy = topEdge + availH / 2;
      maxW = layout.w - 16;
      const items = parseClassesList(raw);
      if (items.length === 1) {
        lines = items;
        fontSize = 26;
      } else if (items.length === 2 && layout.w >= 160) {
        lines = [items.join(", ")];
        fontSize = 25;
      } else {
        lines = chunkPairs(items);
        fontSize = 22;
      }
    }

    // Auto-scale font down if any line would exceed maxW (approx 0.62 * fontSize per char)
    const longest = Math.max(...lines.map((l) => l.length), 1);
    const estWidth = longest * fontSize * 0.62;
    if (estWidth > maxW) {
      fontSize = Math.max(13, Math.floor((maxW / (longest * 0.62))));
    }

    return { lines, fontSize, cx, cy };
  }

  function chunkPairs(items) {
    const out = [];
    for (let i = 0; i < items.length; i += 2) {
      out.push(items.slice(i, i + 2).join(", "));
    }
    return out;
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function getGroups() {
    return data.groups || data.zones || {
      "1": { name: "1.1–1.7", color: "#1D4ED8" },
      "2": { name: "2.1–2.7", color: "#0F766E" },
      "3": { name: "3.1–3.5", color: "#C2410C" }
    };
  }

  function getTodayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function detectCurrentWeekId() {
    const schedule = Array.isArray(data.schedule) ? data.schedule : [];
    if (schedule.length === 0) return null;
    const today = getTodayIso();
    for (const w of schedule) {
      if (today >= w.start && today <= w.end) return w.id;
    }
    // На вихідних (субота/неділя) перед навчальним тижнем автоматично обираємо найближчий тиждень
    const todayDate = new Date(`${today}T00:00:00`);
    for (const w of schedule) {
      const startDate = new Date(`${w.start}T00:00:00`);
      const diffDays = Math.round((startDate - todayDate) / 86400000);
      if (diffDays >= 1 && diffDays <= 2) return w.id;
    }
    return null;
  }

  function getActiveWeek() {
    if (activeWeekId === "all") return null;
    const schedule = Array.isArray(data.schedule) ? data.schedule : [];
    return schedule.find((w) => w.id === activeWeekId) || null;
  }

  function getActiveWeekClassSet() {
    const week = getActiveWeek();
    if (!week || !Array.isArray(week.classes)) return null;
    return new Set(week.classes.map((c) => normalizeText(c)));
  }

  function roomHasActiveWeekClass(roomId, weekSet) {
    if (!weekSet) return true;
    const room = data.rooms[roomId] || { classes: "" };
    return parseClassesList(room.classes).some((c) => weekSet.has(normalizeText(c)));
  }

  function syncWeekUi() {
    const week = getActiveWeek();
    weekSelect.value = activeWeekId;
    weekSelect.classList.toggle("active", Boolean(week));
    classPickerBtnLabel.textContent = week ? "Очні класи" : "Класи 1–11";
    classPickerTitle.textContent = week
      ? `Очні класи (${week.label})`
      : "Оберіть клас (1–11)";
  }

  function populateWeekSelector() {
    const schedule = Array.isArray(data.schedule) ? data.schedule : [];
    weekSelect.innerHTML = "";

    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = "📅 Усі тижні";
    weekSelect.appendChild(allOpt);

    schedule.forEach((w, idx) => {
      const opt = document.createElement("option");
      opt.value = w.id;
      const nowTag = w.id === detectedWeekId ? " • зараз" : "";
      opt.textContent = `Тиж. ${idx + 1}: ${w.label}${nowTag}`;
      weekSelect.appendChild(opt);
    });

    weekSelect.closest(".week-picker-wrap").classList.toggle("hidden", schedule.length === 0);
    syncWeekUi();
  }

  function renderMap() {
    roomsLayer.innerHTML = "";
    const matched = getMatchedRoomIds();
    const hasSearch = Boolean(normalizeText(searchQuery));
    const weekSet = getActiveWeekClassSet();
    const groups = getGroups();

    for (const [id, layout] of Object.entries(ROOM_LAYOUT)) {
      const room = data.rooms[id] || { classes: "", note: "" };
      const zoneInfo = groups[layout.zone] || { name: "", color: "#1D4ED8" };

      const g = createSvgEl("g", {
        class: "room-group",
        "data-room-id": id,
        tabindex: "0",
        role: "button",
        "aria-label": `Приміщення ${id}: ${room.classes || "вільно"}`
      });

      const isZoneHidden = activeZone !== "all" && layout.zone !== activeZone;
      const isMatch = matched.has(id);
      const isSelected = selectedRoomId === id;
      const hasWeekMatch = roomHasActiveWeekClass(id, weekSet);

      if (isZoneHidden || (hasSearch && !isMatch) || (!hasSearch && weekSet && !hasWeekMatch)) {
        g.classList.add("dimmed");
      }
      if (weekSet && hasWeekMatch && !isMatch && !isSelected) {
        g.classList.add("week-active");
      }
      if (isMatch) g.classList.add("matched");
      if (isSelected) g.classList.add("selected");

      // Interactive hitbox over the room
      const hit = createSvgEl("rect", {
        class: "room-hit",
        x: layout.x,
        y: layout.y,
        width: layout.w,
        height: layout.h,
        rx: 4
      });
      g.appendChild(hit);

      // Room number pill badge (draggable in edit mode)
      const badgeOff = room.badgeOffset || { x: 0, y: 0 };
      const badgeGroup = createSvgEl("g", {
        class: editMode ? "room-badge-group editable" : "room-badge-group",
        transform: `translate(${badgeOff.x}, ${badgeOff.y})`
      });

      const badgeRect = createSvgEl("rect", {
        class: "room-badge-rect",
        x: layout.badgeX,
        y: layout.badgeY,
        width: BADGE_W,
        height: BADGE_H,
        rx: BADGE_R,
        fill: zoneInfo.color
      });
      badgeGroup.appendChild(badgeRect);

      const badgeText = createSvgEl("text", {
        class: "room-badge-text",
        x: layout.badgeX + BADGE_W / 2,
        y: layout.badgeY + BADGE_H / 2
      });
      badgeText.textContent = id;
      badgeGroup.appendChild(badgeText);

      if (editMode) {
        attachOffsetDrag(badgeGroup, () => {
          if (!data.rooms[id]) data.rooms[id] = { classes: "", note: "" };
          if (!data.rooms[id].badgeOffset) data.rooms[id].badgeOffset = { x: 0, y: 0 };
          return data.rooms[id].badgeOffset;
        }, () => openEditModal(id));
      }
      g.appendChild(badgeGroup);

      // Class labels inside the room (draggable in edit mode)
      const textLayout = computeRoomTextLayout(id, layout, room.classes);
      const textOff = room.textOffset || { x: 0, y: 0 };
      const textGroup = createSvgEl("g", {
        class: editMode ? "room-text-group editable" : "room-text-group",
        transform: `translate(${textOff.x}, ${textOff.y})`
      });

      const lineStep = textLayout.fontSize * 1.24;
      const totalH = lineStep * Math.max(0, textLayout.lines.length - 1);
      const startY = textLayout.cy - totalH / 2;

      if (editMode && textLayout.lines.length > 0) {
        const maxChars = Math.max(...textLayout.lines.map((l) => l.length), 1);
        const hitW = Math.max(46, maxChars * textLayout.fontSize * 0.62 + 16);
        const hitH = textLayout.lines.length * lineStep + 10;
        const hitRect = createSvgEl("rect", {
          class: "room-text-hit",
          x: textLayout.cx - hitW / 2,
          y: textLayout.cy - hitH / 2,
          width: hitW,
          height: hitH,
          rx: 6
        });
        textGroup.appendChild(hitRect);
      }

      textLayout.lines.forEach((line, idx) => {
        const t = createSvgEl("text", {
          class: "room-class-text",
          x: textLayout.cx,
          y: startY + idx * lineStep,
          "font-size": textLayout.fontSize
        });
        if (weekSet) {
          const parts = line.split(/(\s*,\s*|\s*\/\s*)/);
          for (const part of parts) {
            if (!part) continue;
            const isSep = /^(\s*,\s*|\s*\/\s*)$/.test(part);
            const tspan = createSvgEl("tspan", {
              class: isSep
                ? "class-sep-week"
                : weekSet.has(normalizeText(part))
                  ? "class-on-week"
                  : "class-off-week"
            });
            tspan.textContent = part;
            t.appendChild(tspan);
          }
        } else {
          t.textContent = line;
        }
        textGroup.appendChild(t);
      });

      if (editMode && textLayout.lines.length > 0) {
        attachOffsetDrag(textGroup, () => {
          if (!data.rooms[id]) data.rooms[id] = { classes: "", note: "" };
          if (!data.rooms[id].textOffset) data.rooms[id].textOffset = { x: 0, y: 0 };
          return data.rooms[id].textOffset;
        }, () => openEditModal(id));
      }
      g.appendChild(textGroup);

      g.addEventListener("click", (e) => {
        if (placingLabelMode) return; // let mapViewport handle placing label anywhere
        e.stopPropagation();
        if (wasDragging) return;
        selectRoom(id, false);
        if (editMode) {
          openEditModal(id);
        }
      });

      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectRoom(id, true);
          if (editMode) openEditModal(id);
        }
      });

      roomsLayer.appendChild(g);
    }

    renderRoute();
    renderEntrances();
    renderAnnotations();
  }

  function getEntrancePos(ent) {
    const custom = data.entrances && data.entrances[ent.id];
    return {
      x: custom && typeof custom.pinX === "number" ? custom.pinX : ent.pinX,
      y: custom && typeof custom.pinY === "number" ? custom.pinY : ent.pinY
    };
  }

  function renderEntrances() {
    entrancesLayer.innerHTML = "";
    for (const ent of Object.values(ENTRANCES)) {
      const isActive = Boolean(selectedRoomId && activeEntranceId === ent.id);
      const pos = getEntrancePos(ent);
      const g = createSvgEl("g", {
        class: "entrance-marker" + (isActive ? " active" : "") + (editMode ? " editable" : ""),
        transform: `translate(${pos.x}, ${pos.y})`,
        role: "button",
        "aria-label": ent.label
      });

      const pillW = Math.max(150, ent.label.length * 10.5 + 26);
      const pillH = 32;
      const rect = createSvgEl("rect", {
        class: "entrance-pill",
        x: -pillW / 2,
        y: -pillH / 2,
        width: pillW,
        height: pillH,
        rx: 16
      });
      g.appendChild(rect);

      const text = createSvgEl("text", {
        class: "entrance-label",
        x: 0,
        y: 0
      });
      text.textContent = `🚪 ${ent.label}`;
      g.appendChild(text);

      if (editMode) {
        g.addEventListener("pointerdown", (e) => {
          if (placingLabelMode) return;
          e.stopPropagation();
          e.preventDefault();
          const cur = getEntrancePos(ent);
          draggingItem = {
            kind: "entrance",
            entId: ent.id,
            el: g,
            pointerId: e.pointerId,
            startClientX: e.clientX,
            startClientY: e.clientY,
            origX: cur.x,
            origY: cur.y,
            moved: false
          };
        });
      }

      g.addEventListener("click", (e) => {
        if (placingLabelMode) return;
        e.stopPropagation();
        if (wasDragging) return;
        if (selectedRoomId && getAllowedEntrancesForRoom(selectedRoomId).includes(ent.id)) {
          activeEntranceId = ent.id;
          renderRoute();
          renderEntrances();
          renderRoomCard();
          fitRouteToViewport();
        } else {
          showToast(`${ent.label} — оберіть приміщення на карті для маршруту`);
        }
      });

      entrancesLayer.appendChild(g);
    }
  }

  function renderRoute() {
    routeLayer.innerHTML = "";
    if (!selectedRoomId || !activeEntranceId || !ENTRANCES[activeEntranceId]) return;

    const ent = ENTRANCES[activeEntranceId];
    const res = findShortestPath(ent.node, `room_${selectedRoomId}`);
    if (!res || res.points.length < 2) return;

    const d = res.points
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ");

    const casing = createSvgEl("path", { class: "route-casing", d });
    const line = createSvgEl("path", { class: "route-line", d });
    routeLayer.appendChild(casing);
    routeLayer.appendChild(line);

    const start = res.points[0];
    const end = res.points[res.points.length - 1];

    routeLayer.appendChild(createSvgEl("circle", { class: "route-start-pulse", cx: start.x, cy: start.y, r: 12 }));
    routeLayer.appendChild(createSvgEl("circle", { class: "route-start-dot", cx: start.x, cy: start.y, r: 9 }));
    routeLayer.appendChild(createSvgEl("circle", { class: "route-end-dot", cx: end.x, cy: end.y, r: 9 }));
  }

  function getCardBottomObstruction() {
    if (window.innerWidth > 900 || roomCard.classList.contains("hidden")) return 0;
    return roomCard.getBoundingClientRect().height + 16;
  }

  function fitRouteToViewport() {
    if (!selectedRoomId || !activeEntranceId) return;
    const res = findShortestPath(ENTRANCES[activeEntranceId].node, `room_${selectedRoomId}`);
    if (!res || res.points.length === 0) return;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of res.points) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
    const pad = 160;
    const boxW = Math.max(360, (maxX - minX) + pad * 2);
    const boxH = Math.max(280, (maxY - minY) + pad * 2);
    const rect = mapViewport.getBoundingClientRect();
    const bottomObs = getCardBottomObstruction();
    const usableH = Math.max(180, rect.height - bottomObs);

    scale = Math.min(maxScale, Math.max(minScale, Math.min(rect.width / boxW, usableH / boxH) * 0.9));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    tx = rect.width / 2 - cx * scale;
    ty = usableH / 2 - cy * scale;
    applyTransform(true);
  }

  let draggingItem = null;

  function attachOffsetDrag(el, getTargetObj, onShortClick) {
    el.addEventListener("pointerdown", (e) => {
      if (placingLabelMode) return;
      e.stopPropagation();
      e.preventDefault();
      const target = getTargetObj();
      draggingItem = {
        kind: "offset",
        target,
        el,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: target.x || 0,
        origY: target.y || 0,
        moved: false,
        onShortClick
      };
    });

    el.addEventListener("click", (e) => {
      if (placingLabelMode) return;
      e.stopPropagation();
    });
  }

  // Глобальні обробники перетягування будь-яких написів, бейджів і маркерів входів
  window.addEventListener("pointermove", (e) => {
    if (!draggingItem || draggingItem.pointerId !== e.pointerId) return;
    e.preventDefault();
    const dx = e.clientX - draggingItem.startClientX;
    const dy = e.clientY - draggingItem.startClientY;
    if (Math.hypot(dx, dy) > 4) {
      draggingItem.moved = true;
    }
    if (!draggingItem.moved) return;

    const nx = Math.round(draggingItem.origX + dx / scale);
    const ny = Math.round(draggingItem.origY + dy / scale);

    if (draggingItem.kind === "annotation") {
      draggingItem.ann.x = nx;
      draggingItem.ann.y = ny;
      draggingItem.el.setAttribute(
        "transform",
        `translate(${nx}, ${ny}) rotate(${draggingItem.ann.rotate || 0})`
      );
    } else if (draggingItem.kind === "offset") {
      draggingItem.target.x = nx;
      draggingItem.target.y = ny;
      draggingItem.el.setAttribute("transform", `translate(${nx}, ${ny})`);
    } else if (draggingItem.kind === "entrance") {
      if (!data.entrances) data.entrances = {};
      data.entrances[draggingItem.entId] = { pinX: nx, pinY: ny };
      draggingItem.el.setAttribute("transform", `translate(${nx}, ${ny})`);
    }
  });

  function finishGlobalItemDrag(e) {
    if (!draggingItem || draggingItem.pointerId !== e.pointerId) return;
    const finished = draggingItem;
    draggingItem = null;
    if (finished.moved) {
      saveDraft();
      wasDragging = true;
      setTimeout(() => { wasDragging = false; }, 50);
    } else if (finished.kind === "annotation") {
      openLabelModal(finished.ann.id);
    } else if (finished.onShortClick) {
      finished.onShortClick();
    }
  }

  window.addEventListener("pointerup", finishGlobalItemDrag);
  window.addEventListener("pointercancel", finishGlobalItemDrag);

  function renderAnnotations() {
    annotationsLayer.innerHTML = "";
    const list = Array.isArray(data.annotations) ? data.annotations : [];

    for (const ann of list) {
      const size = Number(ann.size) || 22;
      const rotate = Number(ann.rotate) || 0;
      const color = ann.color || "#0F172A";
      const bg = ann.bg || "none";
      const opacity = typeof ann.opacity === "number" && !Number.isNaN(ann.opacity)
        ? Math.min(1, Math.max(0.1, ann.opacity))
        : 1;
      const lines = String(ann.text || "").split("\n");
      const lineStep = size * 1.22;
      const maxChars = Math.max(...lines.map((l) => l.length), 1);
      const boxW = Math.max(44, maxChars * size * 0.64 + 22);
      const boxH = lines.length * lineStep + 14;

      const g = createSvgEl("g", {
        class: editMode ? "annotation-group editable" : "annotation-group",
        "data-ann-id": ann.id,
        transform: `translate(${ann.x}, ${ann.y}) rotate(${rotate})`
      });

      // Background pill or invisible hit rect (in edit mode)
      if (bg !== "none" || editMode) {
        const rect = createSvgEl("rect", {
          class: "annotation-box",
          x: -boxW / 2,
          y: -boxH / 2,
          width: boxW,
          height: boxH,
          rx: 8,
          fill: bg === "none" ? "rgba(255,255,255,0.01)" : bg
        });
        if (bg !== "none" && !editMode) {
          rect.setAttribute("stroke", "rgba(15, 23, 42, 0.16)");
          rect.setAttribute("stroke-width", "1.5");
        }
        g.appendChild(rect);
      }

      const startY = -((lines.length - 1) * lineStep) / 2;
      lines.forEach((line, idx) => {
        const t = createSvgEl("text", {
          class: bg === "none" ? "annotation-text halo" : "annotation-text",
          x: 0,
          y: startY + idx * lineStep,
          "font-size": size,
          fill: color,
          opacity
        });
        t.textContent = line;
        g.appendChild(t);
      });

      if (editMode) {
        g.addEventListener("pointerdown", (e) => {
          if (placingLabelMode) return;
          e.stopPropagation();
          e.preventDefault();
          draggingItem = {
            kind: "annotation",
            ann,
            el: g,
            pointerId: e.pointerId,
            startClientX: e.clientX,
            startClientY: e.clientY,
            origX: ann.x,
            origY: ann.y,
            moved: false
          };
        });

        g.addEventListener("click", (e) => {
          if (placingLabelMode) return;
          e.stopPropagation();
        });
      }

      annotationsLayer.appendChild(g);
    }
  }

  function renderSidebar() {
    roomListEl.innerHTML = "";
    const matched = getMatchedRoomIds();
    const hasSearch = Boolean(normalizeText(searchQuery));
    const weekSet = getActiveWeekClassSet();

    const zonesOrder = ["1", "2", "3"];
    let visibleCount = 0;

    for (const z of zonesOrder) {
      if (activeZone !== "all" && activeZone !== z) continue;

      const roomIds = Object.keys(ROOM_LAYOUT).filter((id) => {
        if (ROOM_LAYOUT[id].zone !== z) return false;
        if (hasSearch && !matched.has(id)) return false;
        if (!hasSearch && weekSet && !roomHasActiveWeekClass(id, weekSet)) return false;
        return true;
      });

      if (roomIds.length === 0) continue;

      const zoneInfo = getGroups()[z] || { name: "", color: "#1D4ED8" };
      const groupTitle = document.createElement("div");
      groupTitle.className = "zone-group-title";
      groupTitle.textContent = `Приміщення ${zoneInfo.name}`;
      roomListEl.appendChild(groupTitle);

      for (const id of roomIds) {
        visibleCount++;
        const room = data.rooms[id] || { classes: "", note: "" };
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "room-item";
        if (selectedRoomId === id) btn.classList.add("selected");
        if (hasSearch && matched.has(id)) btn.classList.add("matched");

        const badge = document.createElement("span");
        badge.className = "badge";
        badge.style.background = zoneInfo.color;
        badge.textContent = id;

        const body = document.createElement("div");
        body.className = "room-item-body";

        const cls = document.createElement("div");
        cls.className = "room-item-classes";
        if (weekSet && room.classes) {
          const parts = room.classes.split(/(\s*,\s*|\s*\/\s*)/);
          for (const part of parts) {
            if (!part) continue;
            if (/^(\s*,\s*|\s*\/\s*)$/.test(part)) {
              cls.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement("span");
              span.className = weekSet.has(normalizeText(part))
                ? "room-item-class-on"
                : "room-item-class-off";
              span.textContent = part;
              cls.appendChild(span);
            }
          }
        } else {
          cls.textContent = room.classes || "—";
        }
        body.appendChild(cls);

        if (room.note) {
          const note = document.createElement("div");
          note.className = "room-item-note";
          note.textContent = room.note;
          body.appendChild(note);
        }

        btn.appendChild(badge);
        btn.appendChild(body);

        btn.addEventListener("click", () => {
          selectRoom(id, true);
          if (window.innerWidth <= 900) {
            setSidebarOpen(false);
          }
          if (editMode) {
            openEditModal(id);
          }
        });

        roomListEl.appendChild(btn);
      }
    }

    if (visibleCount === 0) {
      const empty = document.createElement("div");
      empty.style.padding = "20px 10px";
      empty.style.color = "#64748b";
      empty.style.fontSize = "13.5px";
      empty.textContent = "Нічого не знайдено. Спробуйте інший запит.";
      roomListEl.appendChild(empty);
    }

    if (hasSearch) {
      searchStatus.textContent =
        matched.size > 0
          ? `Знайдено приміщень: ${matched.size}`
          : "Нічого не знайдено";
    } else if (weekSet) {
      const activeWeek = getActiveWeek();
      const activeRoomsCount = Object.keys(ROOM_LAYOUT).filter((id) =>
        roomHasActiveWeekClass(id, weekSet)
      ).length;
      searchStatus.textContent = `Очно (${activeWeek.label}): ${activeWeek.classes.length} класів • ${activeRoomsCount} прим.`;
    } else {
      searchStatus.textContent = "";
    }
  }

  function getWeeksForClass(className) {
    const schedule = Array.isArray(data.schedule) ? data.schedule : [];
    const norm = normalizeText(className);
    if (!norm) return [];
    return schedule.filter(
      (w) => Array.isArray(w.classes) && w.classes.some((c) => normalizeText(c) === norm)
    );
  }

  function renderClassScheduleBox(items) {
    const schedule = Array.isArray(data.schedule) ? data.schedule : [];
    if (schedule.length === 0 || items.length === 0) {
      cardScheduleBox.classList.add("hidden");
      return;
    }

    // Якщо вибраний клас є серед класів цього приміщення — показуємо його індивідуальний розклад
    const activeCls =
      selectedClassName && items.some((i) => normalizeText(i) === normalizeText(selectedClassName))
        ? items.find((i) => normalizeText(i) === normalizeText(selectedClassName))
        : null;

    cardScheduleWeeks.innerHTML = "";

    if (!activeCls) {
      cardScheduleTitle.textContent = "Індивідуальний графік класу";
      cardScheduleCount.textContent = "";
      cardScheduleCount.classList.add("hidden");
      const hint = document.createElement("span");
      hint.className = "card-schedule-hint";
      hint.textContent = "Натисніть на клас вище, щоб побачити його очні тижні";
      cardScheduleWeeks.appendChild(hint);
      cardScheduleBox.classList.remove("hidden");
      return;
    }

    const weeks = getWeeksForClass(activeCls);
    cardScheduleTitle.textContent = `📅 Очний графік ${activeCls}`;
    cardScheduleCount.classList.remove("hidden");

    if (weeks.length === 0) {
      cardScheduleCount.textContent = "немає в графіку";
      const hint = document.createElement("span");
      hint.className = "card-schedule-hint";
      hint.textContent = "Для цього запису немає окремих дат у графіку III чверті.";
      cardScheduleWeeks.appendChild(hint);
      cardScheduleBox.classList.remove("hidden");
      return;
    }

    cardScheduleCount.textContent =
      weeks.length === schedule.length
        ? `щотижня (${weeks.length}/${schedule.length})`
        : `${weeks.length} з ${schedule.length} тиж.`;

    for (const w of weeks) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "schedule-week-chip";
      if (activeWeekId === w.id) btn.classList.add("active");
      if (detectedWeekId === w.id) btn.classList.add("current-week");
      btn.textContent = detectedWeekId === w.id ? `${w.label} • зараз` : w.label;
      btn.title = "Переглянути карту на цей тиждень";
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        activeWeekId = activeWeekId === w.id ? "all" : w.id;
        syncWeekUi();
        renderMap();
        renderSidebar();
        renderRoomCard();
        if (!classPickerPanel.classList.contains("hidden")) {
          renderClassPicker();
        }
      });
      cardScheduleWeeks.appendChild(btn);
    }

    cardScheduleBox.classList.remove("hidden");
  }

  function renderRoomCard() {
    if (!selectedRoomId || !ROOM_LAYOUT[selectedRoomId]) {
      roomCard.classList.add("hidden");
      return;
    }

    const layout = ROOM_LAYOUT[selectedRoomId];
    const room = data.rooms[selectedRoomId] || { classes: "", note: "" };
    const zoneInfo = getGroups()[layout.zone] || { name: "", color: "#1D4ED8" };

    cardBadge.textContent = selectedRoomId;
    cardBadge.style.background = zoneInfo.color;
    cardZone.textContent = `Приміщення ${selectedRoomId}`;

    cardClasses.innerHTML = "";
    const items = parseClassesList(room.classes);
    const q = normalizeText(searchQuery).replace(/[-\s]/g, "");
    const weekSet = getActiveWeekClassSet();

    // Автоматично обираємо клас для індивідуального графіка, якщо він один або точно збігається з пошуком
    if (items.length > 0 && (!selectedClassName || !items.some((i) => normalizeText(i) === normalizeText(selectedClassName)))) {
      if (q) {
        const matchedItem = items.find((i) => normalizeText(i).replace(/[-\s]/g, "").includes(q));
        if (matchedItem) selectedClassName = matchedItem;
      } else if (items.length === 1) {
        selectedClassName = items[0];
      }
    }

    if (items.length === 0) {
      const span = document.createElement("span");
      span.style.color = "#64748b";
      span.style.fontSize = "13px";
      span.textContent = "Класи не вказано";
      cardClasses.appendChild(span);
    } else {
      for (const item of items) {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "class-pill";
        if (q && normalizeText(item).replace(/[-\s]/g, "").includes(q)) {
          pill.classList.add("highlight");
        } else if (weekSet) {
          pill.classList.add(weekSet.has(normalizeText(item)) ? "on-week" : "off-week");
        }
        if (selectedClassName && normalizeText(item) === normalizeText(selectedClassName)) {
          pill.classList.add("selected-class");
        }
        pill.textContent = item;
        pill.title = "Показати індивідуальний графік очного навчання";
        pill.addEventListener("click", (e) => {
          e.stopPropagation();
          selectedClassName =
            selectedClassName && normalizeText(selectedClassName) === normalizeText(item)
              ? null
              : item;
          renderRoomCard();
        });
        cardClasses.appendChild(pill);
      }
    }

    if (room.note) {
      cardNote.textContent = room.note;
      cardNote.classList.remove("hidden");
    } else {
      cardNote.classList.add("hidden");
    }

    renderClassScheduleBox(items);

    const allowed = getAllowedEntrancesForRoom(selectedRoomId);
    if (allowed.length > 0) {
      cardRouteBtns.innerHTML = "";
      for (const entId of allowed) {
        const ent = ENTRANCES[entId];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "route-choice-btn" + (activeEntranceId === entId ? " active" : "");
        btn.textContent = allowed.length > 1 ? ent.shortLabel : ent.label;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          activeEntranceId = entId;
          renderRoute();
          renderEntrances();
          renderRoomCard();
          fitRouteToViewport();
        });
        cardRouteBtns.appendChild(btn);
      }
      cardRouteBox.classList.remove("hidden");
      cardFitRouteBtn.classList.remove("hidden");
    } else {
      cardRouteBox.classList.add("hidden");
      cardFitRouteBtn.classList.add("hidden");
    }

    cardEditBtn.classList.toggle("hidden", !editMode);
    roomCard.classList.remove("hidden");
  }

  function selectRoom(id, shouldFocus, focusClass = null) {
    if (selectedRoomId !== id) {
      selectedClassName = focusClass;
    } else if (focusClass) {
      selectedClassName = focusClass;
    }
    selectedRoomId = id;
    activeEntranceId = getDefaultEntranceForRoom(id);
    renderMap();
    renderSidebar();
    renderRoomCard();
    if (shouldFocus) {
      fitRouteToViewport();
    }
  }

  // Pan & Zoom helpers
  function applyTransform(animate = false) {
    mapStage.style.transition = animate ? "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
    mapStage.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    zoomResetBtn.textContent = `${Math.round((scale / minScale) * 100)}%`;
  }

  function fitMapToViewport(animate = false) {
    const rect = mapViewport.getBoundingClientRect();
    // Content spans roughly x: 130..1910, y: 310..1760 on the 2000x2000 map
    const contentW = 1820;
    const contentH = 1520;
    const fitScale = Math.min(rect.width / contentW, rect.height / contentH) * 0.96;
    minScale = Math.max(0.15, fitScale);
    scale = minScale;
    tx = (rect.width - 2000 * scale) / 2;
    ty = (rect.height - 2000 * scale) / 2 - 15 * scale;
    applyTransform(animate);
  }

  function focusOnRoom(id) {
    const layout = ROOM_LAYOUT[id];
    if (!layout) return;
    const rect = mapViewport.getBoundingClientRect();
    const bottomObs = getCardBottomObstruction();
    const usableH = Math.max(180, rect.height - bottomObs);
    const fitW = (rect.width * 0.82) / Math.max(layout.w, 220);
    const fitH = (usableH * 0.65) / Math.max(layout.h, 160);
    const idealScale = Math.min(fitW, fitH, 1.45);
    const targetScale = Math.min(maxScale, Math.max(minScale * 1.4, idealScale));
    scale = targetScale;
    const roomCx = layout.x + layout.w / 2;
    const roomCy = layout.y + layout.h / 2;
    tx = rect.width / 2 - roomCx * scale;
    ty = usableH / 2 - roomCy * scale;
    applyTransform(true);
  }

  function zoomAroundPoint(factor, clientX, clientY, animate = false) {
    const rect = mapViewport.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const nextScale = Math.min(maxScale, Math.max(minScale * 0.8, scale * factor));
    const ratio = nextScale / scale;
    tx = px - (px - tx) * ratio;
    ty = py - (py - ty) * ratio;
    scale = nextScale;
    applyTransform(animate);
  }

  // Mouse drag & dedicated Touch pan/pinch (reliable in Telegram in-app WebView)
  let isPointerDown = false;
  let wasDragging = false;
  let startX = 0;
  let startY = 0;
  let startTx = 0;
  let startTy = 0;
  let touchMode = "none"; // "none" | "pan" | "pinch"
  let pinchStartDist = 0;
  let pinchStartScale = 1;
  let pinchWorldX = 0;
  let pinchWorldY = 0;
  let pinchRectLeft = 0;
  let pinchRectTop = 0;

  function isMapInteractionBlockedTarget(target) {
    return Boolean(
      target.closest(".zoom-controls") ||
      target.closest(".room-card") ||
      (editMode && (
        target.closest(".annotation-group") ||
        target.closest(".room-badge-group") ||
        target.closest(".room-text-group") ||
        target.closest(".entrance-marker")
      ))
    );
  }

  function beginTouchPinch(t0, t1) {
    const rect = mapViewport.getBoundingClientRect();
    pinchRectLeft = rect.left;
    pinchRectTop = rect.top;
    const midX = (t0.clientX + t1.clientX) / 2;
    const midY = (t0.clientY + t1.clientY) / 2;
    pinchStartDist = Math.max(10, Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY));
    pinchStartScale = scale;
    pinchWorldX = (midX - pinchRectLeft - tx) / scale;
    pinchWorldY = (midY - pinchRectTop - ty) / scale;
    touchMode = "pinch";
    wasDragging = true;
    mapViewport.classList.remove("dragging");
  }

  mapViewport.addEventListener("touchstart", (e) => {
    if (isMapInteractionBlockedTarget(e.target)) return;

    if (e.touches.length === 1) {
      const t = e.touches[0];
      touchMode = "pan";
      wasDragging = false;
      startX = t.clientX;
      startY = t.clientY;
      startTx = tx;
      startTy = ty;
    } else if (e.touches.length >= 2) {
      e.preventDefault();
      beginTouchPinch(e.touches[0], e.touches[1]);
    }
  }, { passive: false });

  mapViewport.addEventListener("touchmove", (e) => {
    if (touchMode === "none") return;
    e.preventDefault();

    if (e.touches.length >= 2) {
      if (touchMode !== "pinch") {
        beginTouchPinch(e.touches[0], e.touches[1]);
        return;
      }
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
      const midX = (t0.clientX + t1.clientX) / 2;
      const midY = (t0.clientY + t1.clientY) / 2;
      if (dist > 0 && pinchStartDist > 0) {
        scale = Math.min(
          maxScale,
          Math.max(minScale * 0.8, pinchStartScale * (dist / pinchStartDist))
        );
        tx = (midX - pinchRectLeft) - pinchWorldX * scale;
        ty = (midY - pinchRectTop) - pinchWorldY * scale;
        applyTransform(false);
        wasDragging = true;
      }
      return;
    }

    if (touchMode === "pan" && e.touches.length === 1) {
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (Math.hypot(dx, dy) > 5) {
        wasDragging = true;
        mapViewport.classList.add("dragging");
      }
      if (wasDragging) {
        tx = startTx + dx;
        ty = startTy + dy;
        applyTransform(false);
      }
    }
  }, { passive: false });

  function endTouch(e) {
    if (touchMode === "none") return;

    if (e.touches.length >= 2) {
      beginTouchPinch(e.touches[0], e.touches[1]);
    } else if (e.touches.length === 1) {
      const t = e.touches[0];
      touchMode = "pan";
      startX = t.clientX;
      startY = t.clientY;
      startTx = tx;
      startTy = ty;
      wasDragging = true;
    } else {
      touchMode = "none";
      mapViewport.classList.remove("dragging");
      setTimeout(() => { wasDragging = false; }, 80);
    }
  }

  mapViewport.addEventListener("touchend", endTouch, { passive: false });
  mapViewport.addEventListener("touchcancel", endTouch, { passive: false });

  // Mouse / pen drag on desktop (touch is handled exclusively by touch* above)
  mapViewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    if (isMapInteractionBlockedTarget(e.target)) return;
    try { mapViewport.setPointerCapture(e.pointerId); } catch (_) {}
    isPointerDown = true;
    wasDragging = false;
    startX = e.clientX;
    startY = e.clientY;
    startTx = tx;
    startTy = ty;
  });

  mapViewport.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !isPointerDown) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > 5) {
      wasDragging = true;
      mapViewport.classList.add("dragging");
    }
    if (wasDragging) {
      tx = startTx + dx;
      ty = startTy + dy;
      applyTransform(false);
    }
  });

  function endMousePointer(e) {
    if (e.pointerType === "touch" || !isPointerDown) return;
    isPointerDown = false;
    mapViewport.classList.remove("dragging");
    setTimeout(() => { wasDragging = false; }, 30);
  }

  mapViewport.addEventListener("pointerup", endMousePointer);
  mapViewport.addEventListener("pointercancel", endMousePointer);

  // Захист від конфлікту з нативним pinch-zoom у Safari / Telegram iOS
  mapViewport.addEventListener("gesturestart", (e) => e.preventDefault());
  mapViewport.addEventListener("gesturechange", (e) => e.preventDefault());

  mapViewport.addEventListener("wheel", (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    zoomAroundPoint(factor, e.clientX, e.clientY, false);
  }, { passive: false });

  mapViewport.addEventListener("click", (e) => {
    if (wasDragging) return;
    if (placingLabelMode && !e.target.closest(".zoom-controls") && !e.target.closest(".room-card")) {
      const rect = mapViewport.getBoundingClientRect();
      const svgX = Math.round((e.clientX - rect.left - tx) / scale);
      const svgY = Math.round((e.clientY - rect.top - ty) / scale);
      setPlacingLabelMode(false);
      openLabelModal(null, { x: svgX, y: svgY });
      return;
    }
    if (!e.target.closest(".room-group") && !e.target.closest(".annotation-group") && !e.target.closest(".entrance-marker") && !e.target.closest(".room-card") && !e.target.closest(".zoom-controls")) {
      selectedRoomId = null;
      activeEntranceId = null;
      renderMap();
      renderSidebar();
      renderRoomCard();
    }
  });

  // Zoom buttons
  zoomInBtn.addEventListener("click", () => {
    const rect = mapViewport.getBoundingClientRect();
    zoomAroundPoint(1.3, rect.left + rect.width / 2, rect.top + rect.height / 2, true);
  });

  zoomOutBtn.addEventListener("click", () => {
    const rect = mapViewport.getBoundingClientRect();
    zoomAroundPoint(1 / 1.3, rect.left + rect.width / 2, rect.top + rect.height / 2, true);
  });

  zoomResetBtn.addEventListener("click", () => fitMapToViewport(true));

  // Search
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    clearSearchBtn.classList.toggle("hidden", !searchQuery);
    const matched = getMatchedRoomIds();
    renderMap();
    renderSidebar();
    renderRoomCard();

    if (matched.size === 1) {
      const onlyId = Array.from(matched)[0];
      selectRoom(onlyId, true);
    }
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    selectedRoomId = null;
    activeEntranceId = null;
    clearSearchBtn.classList.add("hidden");
    renderMap();
    renderSidebar();
    renderRoomCard();
    fitMapToViewport(true);
    searchInput.focus();
  });

  function buildClassIndex() {
    const entries = [];
    const counts = {};
    const weekSet = getActiveWeekClassSet();

    for (const id of Object.keys(ROOM_LAYOUT)) {
      const room = data.rooms[id] || { classes: "" };
      for (const cls of parseClassesList(room.classes)) {
        if (weekSet && !weekSet.has(normalizeText(cls))) continue;
        counts[cls] = (counts[cls] || 0) + 1;
        entries.push({ label: cls, roomId: id, zone: ROOM_LAYOUT[id].zone });
      }
    }

    const gradeMap = new Map();
    const otherList = [];

    for (const entry of entries) {
      const m = entry.label.match(/^(\d+)\s*[-–—]?\s*(.*)$/);
      if (m) {
        const grade = Number(m[1]);
        const letter = (m[2] || "").trim();
        if (!gradeMap.has(grade)) gradeMap.set(grade, []);
        gradeMap.get(grade).push({ ...entry, grade, letter, multi: counts[entry.label] > 1 });
      } else {
        otherList.push({ ...entry, multi: counts[entry.label] > 1 });
      }
    }

    const grades = Array.from(gradeMap.keys()).sort((a, b) => a - b);
    const groups = grades.map((g) => ({
      title: `${g} клас`,
      items: gradeMap.get(g).sort((a, b) => a.letter.localeCompare(b.letter, "uk"))
    }));

    if (otherList.length > 0) {
      otherList.sort((a, b) => a.label.localeCompare(b.label, "uk") || a.roomId.localeCompare(b.roomId));
      groups.push({ title: "Інше", items: otherList });
    }

    return groups;
  }

  function renderClassPicker() {
    classPickerGrid.innerHTML = "";
    const groups = buildClassIndex();
    const activeQuery = normalizeText(searchQuery);

    for (const grp of groups) {
      const row = document.createElement("div");
      row.className = "grade-row";

      const lbl = document.createElement("div");
      lbl.className = "grade-label";
      lbl.textContent = grp.title;
      row.appendChild(lbl);

      const chips = document.createElement("div");
      chips.className = "grade-chips";

      for (const item of grp.items) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "grade-class-btn";
        const isCurrent = selectedRoomId === item.roomId && activeQuery === normalizeText(item.label);
        if (isCurrent) btn.classList.add("active");

        const nameSpan = document.createElement("span");
        nameSpan.textContent = item.label;
        btn.appendChild(nameSpan);

        const roomSpan = document.createElement("span");
        roomSpan.className = "grade-class-room";
        roomSpan.textContent = item.roomId;
        btn.appendChild(roomSpan);

        btn.addEventListener("click", () => {
          activeZone = "all";
          zoneFilters.querySelectorAll(".chip[data-zone]").forEach((c) => {
            c.classList.toggle("chip-active", c.dataset.zone === "all");
          });
          searchInput.value = item.label;
          searchQuery = item.label;
          clearSearchBtn.classList.remove("hidden");
          setClassPickerOpen(false);
          selectRoom(item.roomId, true, item.label);
        });

        chips.appendChild(btn);
      }

      row.appendChild(chips);
      classPickerGrid.appendChild(row);
    }
  }

  function setClassPickerOpen(open) {
    classPickerPanel.classList.toggle("hidden", !open);
    toggleClassPickerBtn.classList.toggle("open", open);
    toggleClassPickerBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      renderClassPicker();
    }
  }

  toggleClassPickerBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setClassPickerOpen(classPickerPanel.classList.contains("hidden"));
  });

  closeClassPickerBtn.addEventListener("click", () => setClassPickerOpen(false));

  // Week schedule selector
  weekSelect.addEventListener("change", () => {
    activeWeekId = weekSelect.value;
    syncWeekUi();
    const weekSet = getActiveWeekClassSet();
    if (selectedRoomId && !normalizeText(searchQuery) && weekSet && !roomHasActiveWeekClass(selectedRoomId, weekSet)) {
      selectedRoomId = null;
      activeEntranceId = null;
    }
    renderMap();
    renderSidebar();
    renderRoomCard();
    if (!classPickerPanel.classList.contains("hidden")) {
      renderClassPicker();
    }
  });

  // Zone filter chips
  zoneFilters.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip[data-zone]");
    if (!btn) return;
    setClassPickerOpen(false);
    activeZone = btn.dataset.zone;
    zoneFilters.querySelectorAll(".chip[data-zone]").forEach((c) => c.classList.toggle("chip-active", c === btn));
    renderMap();
    renderSidebar();
  });

  // Sidebar toggle (with mobile backdrop)
  function setSidebarOpen(open) {
    sidebar.classList.toggle("collapsed", !open);
    sidebarBackdrop.classList.toggle("hidden", !open || window.innerWidth > 900);
  }

  toggleSidebarBtn.addEventListener("click", () => {
    setSidebarOpen(sidebar.classList.contains("collapsed"));
  });

  closeSidebarBtn.addEventListener("click", () => setSidebarOpen(false));
  sidebarBackdrop.addEventListener("click", () => setSidebarOpen(false));

  // Room card buttons
  closeCardBtn.addEventListener("click", () => {
    selectedRoomId = null;
    selectedClassName = null;
    activeEntranceId = null;
    renderMap();
    renderSidebar();
    renderRoomCard();
  });

  cardFitRouteBtn.addEventListener("click", () => {
    fitRouteToViewport();
  });

  cardZoomBtn.addEventListener("click", () => {
    if (selectedRoomId) focusOnRoom(selectedRoomId);
  });

  cardEditBtn.addEventListener("click", () => {
    if (selectedRoomId) openEditModal(selectedRoomId);
  });

  // Edit Mode (only available via ?edit / #edit)
  function setPlacingLabelMode(enabled) {
    placingLabelMode = enabled;
    mapViewport.classList.toggle("placing-label", enabled);
    addLabelBtn.classList.toggle("active", enabled);
    addLabelBtn.textContent = enabled ? "Скасувати додавання" : "+ Додати напис";
    editHintText.textContent = enabled
      ? "клікніть у будь-якому місці на карті, щоб поставити новий напис."
      : "клікніть на приміщення для зміни класів або перетягуйте/додавайте власні написи.";
  }

  function setEditMode(enabled) {
    editMode = enabled;
    if (!enabled) setPlacingLabelMode(false);
    editBanner.classList.toggle("hidden", !enabled);
    renderMap();
    renderRoomCard();
  }

  addLabelBtn.addEventListener("click", () => {
    setPlacingLabelMode(!placingLabelMode);
  });

  exitEditBtn.addEventListener("click", () => {
    setEditMode(false);
    if (window.location.search.includes("edit") || window.location.hash === "#edit") {
      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, "", cleanUrl);
    }
  });

  // Custom Label Editor Modal
  function buildSwatches(container, colors, current, onSelect) {
    container.innerHTML = "";
    for (const c of colors) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch" + (c === "none" ? " swatch-none" : "") + (c === current ? " selected" : "");
      if (c !== "none") btn.style.background = c;
      btn.title = c === "none" ? "Без фону" : c;
      btn.addEventListener("click", () => {
        onSelect(c);
        container.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("selected", s === btn));
      });
      container.appendChild(btn);
    }
  }

  function openLabelModal(id, newPos = null) {
    editingLabelId = id;
    pendingLabelPos = newPos;
    const existing = id ? data.annotations.find((a) => a.id === id) : null;

    labelModalTitle.textContent = existing ? "Редагувати напис" : "Новий напис на карті";
    labelTextInput.value = existing ? existing.text : "";
    const size = existing ? existing.size : 22;
    const rotate = existing ? existing.rotate : 0;
    const opacityPct = existing && typeof existing.opacity === "number" && !Number.isNaN(existing.opacity)
      ? Math.round(Math.min(1, Math.max(0.1, existing.opacity)) * 100)
      : 100;
    labelSizeInput.value = size;
    labelSizeVal.textContent = size;
    labelRotateInput.value = rotate;
    labelRotateVal.textContent = rotate;
    labelOpacityInput.value = opacityPct;
    labelOpacityVal.textContent = opacityPct;

    selectedLabelColor = existing ? existing.color : "#0F172A";
    selectedLabelBg = existing ? existing.bg : "#FFFFFF";

    buildSwatches(labelColorSwatches, TEXT_COLORS, selectedLabelColor, (c) => { selectedLabelColor = c; });
    buildSwatches(labelBgSwatches, BG_COLORS, selectedLabelBg, (c) => { selectedLabelBg = c; });

    deleteLabelBtn.classList.toggle("hidden", !existing);
    labelModal.classList.remove("hidden");
    setTimeout(() => labelTextInput.focus(), 30);
  }

  function closeLabelModal() {
    editingLabelId = null;
    pendingLabelPos = null;
    labelModal.classList.add("hidden");
  }

  labelSizeInput.addEventListener("input", () => {
    labelSizeVal.textContent = labelSizeInput.value;
  });

  labelRotateInput.addEventListener("input", () => {
    labelRotateVal.textContent = labelRotateInput.value;
  });

  labelOpacityInput.addEventListener("input", () => {
    labelOpacityVal.textContent = labelOpacityInput.value;
  });

  document.querySelectorAll(".rotate-presets button").forEach((btn) => {
    btn.addEventListener("click", () => {
      labelRotateInput.value = btn.dataset.rot;
      labelRotateVal.textContent = btn.dataset.rot;
    });
  });

  closeLabelModalBtn.addEventListener("click", closeLabelModal);
  cancelLabelModalBtn.addEventListener("click", closeLabelModal);
  labelModal.addEventListener("click", (e) => {
    if (e.target === labelModal) closeLabelModal();
  });

  deleteLabelBtn.addEventListener("click", () => {
    if (!editingLabelId) return;
    data.annotations = data.annotations.filter((a) => a.id !== editingLabelId);
    saveDraft();
    renderAnnotations();
    closeLabelModal();
    showToast("Напис видалено");
  });

  labelForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = labelTextInput.value.trim();
    if (!text) {
      labelTextInput.focus();
      return;
    }
    const size = Number(labelSizeInput.value) || 22;
    const rotate = Number(labelRotateInput.value) || 0;
    const opacity = Math.round(Number(labelOpacityInput.value) || 100) / 100;

    if (editingLabelId) {
      const target = data.annotations.find((a) => a.id === editingLabelId);
      if (target) {
        target.text = text;
        target.size = size;
        target.rotate = rotate;
        target.color = selectedLabelColor;
        target.bg = selectedLabelBg;
        target.opacity = opacity;
      }
      showToast("Напис оновлено");
    } else if (pendingLabelPos) {
      data.annotations.push({
        id: "lbl-" + Date.now().toString(36),
        text,
        x: pendingLabelPos.x,
        y: pendingLabelPos.y,
        size,
        color: selectedLabelColor,
        bg: selectedLabelBg,
        rotate,
        opacity
      });
      showToast("Напис додано — його можна перетягувати по карті!");
    }

    saveDraft();
    renderAnnotations();
    closeLabelModal();
  });

  function openEditModal(id) {
    editingRoomId = id;
    const room = data.rooms[id] || { classes: "", note: "" };
    editModalTitle.textContent = `Приміщення ${id}`;
    editClassesInput.value = room.classes || "";
    editNoteInput.value = room.note || "";
    editModal.classList.remove("hidden");
    setTimeout(() => editClassesInput.focus(), 30);
  }

  function closeEditModal() {
    editingRoomId = null;
    editModal.classList.add("hidden");
  }

  closeModalBtn.addEventListener("click", closeEditModal);
  cancelModalBtn.addEventListener("click", closeEditModal);
  editModal.addEventListener("click", (e) => {
    if (e.target === editModal) closeEditModal();
  });

  editForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!editingRoomId) return;
    const prev = data.rooms[editingRoomId] || {};
    data.rooms[editingRoomId] = {
      ...prev,
      classes: editClassesInput.value.trim(),
      note: editNoteInput.value.trim()
    };
    saveDraft();
    renderMap();
    renderSidebar();
    renderRoomCard();
    if (!classPickerPanel.classList.contains("hidden")) renderClassPicker();
    closeEditModal();
    showToast(`Оновлено приміщення ${editingRoomId}`);
  });

  function generateDataJsContent() {
    const lines = [
      "// ============================================================",
      "//  ДАНІ КАРТИ УКРИТТЯ — єдиний файл, який потрібно редагувати",
      "// ============================================================",
      "",
      "window.SHELTER_DATA = {",
      `  title: ${JSON.stringify(data.title)},`,
      `  subtitle: ${JSON.stringify(data.subtitle)},`,
      `  updatedAt: ${JSON.stringify(data.updatedAt)},`,
      "",
      "  groups: {",
      ...Object.entries(getGroups()).map(
        ([k, v], idx, arr) =>
          `    ${JSON.stringify(k)}: { name: ${JSON.stringify(v.name)}, color: ${JSON.stringify(v.color)} }${idx < arr.length - 1 ? "," : ""}`
      ),
      "  },",
      "",
      "  rooms: {"
    ];

    const ids = Object.keys(ROOM_LAYOUT);
    ids.forEach((id, idx) => {
      const r = data.rooms[id] || { classes: "", note: "" };
      const comma = idx < ids.length - 1 ? "," : "";
      const extras = [];
      if (r.badgeOffset && (r.badgeOffset.x || r.badgeOffset.y)) {
        extras.push(`badgeOffset: { x: ${Math.round(r.badgeOffset.x)}, y: ${Math.round(r.badgeOffset.y)} }`);
      }
      if (r.textOffset && (r.textOffset.x || r.textOffset.y)) {
        extras.push(`textOffset: { x: ${Math.round(r.textOffset.x)}, y: ${Math.round(r.textOffset.y)} }`);
      }
      const extraStr = extras.length ? `, ${extras.join(", ")}` : "";
      lines.push(
        `    ${JSON.stringify(id)}: { classes: ${JSON.stringify(r.classes || "")}, note: ${JSON.stringify(r.note || "")}${extraStr} }${comma}`
      );
    });

    lines.push("  },");
    if (data.entrances && Object.keys(data.entrances).length > 0) {
      lines.push("", "  // Позиції підписів входів", "  entrances: {");
      const entEntries = Object.entries(data.entrances);
      entEntries.forEach(([k, v], idx) => {
        const comma = idx < entEntries.length - 1 ? "," : "";
        lines.push(`    ${JSON.stringify(k)}: { pinX: ${Math.round(v.pinX)}, pinY: ${Math.round(v.pinY)} }${comma}`);
      });
      lines.push("  },");
    }
    if (Array.isArray(data.schedule) && data.schedule.length > 0) {
      lines.push("", "  // Графік очного навчання (III чверть)", "  schedule: [");
      data.schedule.forEach((w, idx) => {
        const comma = idx < data.schedule.length - 1 ? "," : "";
        lines.push(
          `    { id: ${JSON.stringify(w.id)}, start: ${JSON.stringify(w.start)}, end: ${JSON.stringify(w.end)}, label: ${JSON.stringify(w.label)}, classes: ${JSON.stringify(w.classes || [])} }${comma}`
        );
      });
      lines.push("  ],");
    }
    lines.push("", "  // Довільні написи на карті", "  annotations: [");
    const anns = Array.isArray(data.annotations) ? data.annotations : [];
    anns.forEach((a, idx) => {
      const comma = idx < anns.length - 1 ? "," : "";
      const opacity = typeof a.opacity === "number" && !Number.isNaN(a.opacity)
        ? Math.round(Math.min(1, Math.max(0.1, a.opacity)) * 100) / 100
        : 1;
      lines.push(
        `    { id: ${JSON.stringify(a.id)}, text: ${JSON.stringify(a.text)}, x: ${Math.round(a.x)}, y: ${Math.round(a.y)}, size: ${Number(a.size) || 22}, color: ${JSON.stringify(a.color || "#0F172A")}, bg: ${JSON.stringify(a.bg || "none")}, rotate: ${Number(a.rotate) || 0}, opacity: ${opacity} }${comma}`
      );
    });
    lines.push("  ]", "};", "");
    return lines.join("\n");
  }

  copyDataBtn.addEventListener("click", async () => {
    const content = generateDataJsContent();
    try {
      await navigator.clipboard.writeText(content);
      showToast("data.js скопійовано — вставте його на GitHub!");
    } catch (_) {
      showToast("Не вдалося скопіювати. Скористайтесь кнопкою «Завантажити data.js».");
    }
  });

  downloadDataBtn.addEventListener("click", () => {
    const content = generateDataJsContent();
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Файл data.js завантажено!");
  });

  resetDraftBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    data = JSON.parse(JSON.stringify(originalData));
    hasUnsavedDraft = false;
    if (isEditUrl) {
    setEditMode(true);
  }
  updateDraftIndicator();
    renderMap();
    renderSidebar();
    renderRoomCard();
    showToast("Локальні зміни скинуто");
  });

  printBtn.addEventListener("click", () => window.print());

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 3000);
  }

  // Initial setup
  pageTitle.textContent = data.title || "Карта укриття";
  pageSubtitle.textContent = data.subtitle || "";
  detectedWeekId = detectCurrentWeekId();
  activeWeekId = detectedWeekId || "all";
  populateWeekSelector();
  if (window.innerWidth <= 900) {
    sidebar.classList.add("collapsed");
  }
  if (isEditUrl) {
    setEditMode(true);
  }
  updateDraftIndicator();
  renderMap();
  renderSidebar();
  fitMapToViewport(false);

  let lastViewportWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    // На мобільних згортання адресного рядка змінює лише висоту — не скидаємо зум користувача
    if (Math.abs(window.innerWidth - lastViewportWidth) > 20) {
      lastViewportWidth = window.innerWidth;
      fitMapToViewport(false);
    }
  });
})();

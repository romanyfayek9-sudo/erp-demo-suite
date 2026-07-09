// ERP Foundation Suite — Demo Data Layer
// Everything below simulates a backend using localStorage as the "database".
// No server, no external calls — pure client-side simulation of the workflow.

var EFS = (function () {

  var KEYS = {
    SURVEYS: 'efs_surveys',
    MATCHES: 'efs_matches',
    BATCH: 'efs_batch',
    RESET_FLAG: 'efs_seeded_v1',
    VALIDATION_RESOLVED: 'efs_validation_resolved',
    CONNECTORS: 'efs_connectors',
    API_KEYS: 'efs_api_keys',
    SETTINGS: 'efs_settings',
    MAPPINGS: 'efs_mappings',
    EXPORT_LOG: 'efs_export_log'
  };

  // ---------------- Reference data ----------------

  var ZONES = [
    { id: 'A', name: 'Zone A — Fasteners: Bolts', racks: 4 },
    { id: 'B', name: 'Zone B — Fasteners: Nuts & Washers', racks: 4 },
    { id: 'C', name: 'Zone C — Mixed / Unclassified', racks: 3 }
  ];
  var LEVELS_PER_RACK = 3;
  var LOCATIONS_PER_LEVEL = 3;

  var SKU_CATALOG = [
    { sku: 'FAST-BOLT-HEX-M12X50-GALV', name: 'Hex Bolt M12x50 Galvanized', keywords: ['m12', 'bolt', 'hex', 'galvanized', 'galv', '50'], unitCost: 3.40 },
    { sku: 'FAST-BOLT-HEX-M10X40-GALV', name: 'Hex Bolt M10x40 Galvanized', keywords: ['m10', 'bolt', 'hex', 'galvanized', 'galv', '40'], unitCost: 2.10 },
    { sku: 'FAST-BOLT-HEX-M8X30-ZINC', name: 'Hex Bolt M8x30 Zinc Plated', keywords: ['m8', 'bolt', 'hex', 'zinc', '30'], unitCost: 1.35 },
    { sku: 'FAST-NUT-HEX-M12-GALV', name: 'Hex Nut M12 Galvanized', keywords: ['m12', 'nut', 'hex', 'galvanized', 'galv'], unitCost: 0.60 },
    { sku: 'FAST-NUT-HEX-M10-ZINC', name: 'Hex Nut M10 Zinc Plated', keywords: ['m10', 'nut', 'hex', 'zinc'], unitCost: 0.42 },
    { sku: 'FAST-WASHER-FLAT-M12-SS', name: 'Flat Washer M12 Stainless', keywords: ['m12', 'washer', 'flat', 'stainless', 'ss'], unitCost: 0.28 },
    { sku: 'FAST-WASHER-SPRING-M10', name: 'Spring Washer M10', keywords: ['m10', 'washer', 'spring'], unitCost: 0.19 },
    { sku: 'FAST-SCREW-SELFTAP-4X25', name: 'Self Tapping Screw 4x25', keywords: ['screw', 'self', 'tap', 'tapping', '4x25', '4', '25'], unitCost: 0.15 },
    { sku: 'FAST-BOLT-CARRIAGE-M8X40-GALV', name: 'Carriage Bolt M8x40 Galvanized', keywords: ['m8', 'bolt', 'carriage', 'galvanized', 'galv', '40'], unitCost: 1.80 },
    { sku: 'FAST-ANCHOR-WEDGE-M10X75', name: 'Wedge Anchor M10x75', keywords: ['m10', 'anchor', 'wedge', '75'], unitCost: 4.25 }
  ];

  var SEED_SURVEYS = [
    { id: 'SV-1001', location: 'A-01-1-1', raw: 'Bolt M12 x 50 galvanized hex head', qty: 480, unit: 'PCS', status: 'MATCHED', sku: 'FAST-BOLT-HEX-M12X50-GALV', confidence: 96, ts: '2026-07-02 09:14' },
    { id: 'SV-1002', location: 'A-01-1-2', raw: 'M10 hex bolt 40mm galv', qty: 260, unit: 'PCS', status: 'MATCHED', sku: 'FAST-BOLT-HEX-M10X40-GALV', confidence: 91, ts: '2026-07-02 09:22' },
    { id: 'SV-1003', location: 'A-02-1-1', raw: 'hex bolt m8 30 zinc', qty: 610, unit: 'PCS', status: 'MATCHED', sku: 'FAST-BOLT-HEX-M8X30-ZINC', confidence: 88, ts: '2026-07-02 09-40'.replace('-','-'), unit_: '' },
    { id: 'SV-1004', location: 'B-01-1-1', raw: 'nut hex m12 galvanized', qty: 700, unit: 'PCS', status: 'MATCHED', sku: 'FAST-NUT-HEX-M12-GALV', confidence: 95, ts: '2026-07-02 10:05' },
    { id: 'SV-1005', location: 'B-01-1-2', raw: 'washer flat m12 ss', qty: 1200, unit: 'PCS', status: 'MATCHED', sku: 'FAST-WASHER-FLAT-M12-SS', confidence: 84, ts: '2026-07-02 10:11' },
    { id: 'SV-1006', location: 'C-01-1-1', raw: 'mixed screws unknown box 4x25', qty: 340, unit: 'PCS', status: 'PENDING', sku: 'FAST-SCREW-SELFTAP-4X25', confidence: 62, ts: '2026-07-02 10:30' },
    { id: 'SV-1007', location: 'C-01-2-1', raw: 'unlabeled anchor bolts m10', qty: 95, unit: 'PCS', status: 'PENDING', sku: 'FAST-ANCHOR-WEDGE-M10X75', confidence: 54, ts: '2026-07-02 10:47' },
    { id: 'SV-1008', location: 'C-02-1-1', raw: 'carriage bolt m8x40 galv mixed with m8x30', qty: 150, unit: 'PCS', status: 'REJECTED', sku: 'FAST-BOLT-CARRIAGE-M8X40-GALV', confidence: 47, ts: '2026-07-02 11:02' }
  ];

  // ---------------- Persistence ----------------

  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore quota errors */ }
  }

  function ensureSeeded() {
    if (!localStorage.getItem(KEYS.RESET_FLAG)) {
      save(KEYS.SURVEYS, SEED_SURVEYS);
      save(KEYS.BATCH, null);
      localStorage.setItem(KEYS.RESET_FLAG, '1');
    }
  }
  ensureSeeded();

  function getSurveys() { return load(KEYS.SURVEYS, []); }
  function setSurveys(list) { save(KEYS.SURVEYS, list); }

  function resetDemo() {
    localStorage.removeItem(KEYS.RESET_FLAG);
    localStorage.removeItem(KEYS.SURVEYS);
    localStorage.removeItem(KEYS.BATCH);
    localStorage.removeItem(KEYS.VALIDATION_RESOLVED);
    ensureSeeded();
  }

  // ---------------- Locations ----------------

  function buildLocations() {
    var out = [];
    ZONES.forEach(function (z) {
      for (var r = 1; r <= z.racks; r++) {
        for (var l = 1; l <= LEVELS_PER_RACK; l++) {
          for (var p = 1; p <= LOCATIONS_PER_LEVEL; p++) {
            out.push({
              code: z.id + '-' + String(r).padStart(2, '0') + '-' + l + '-' + p,
              zone: z.id, zoneName: z.name, rack: r, level: l, pos: p
            });
          }
        }
      }
    });
    return out;
  }

  // ---------------- AI Matching (simple keyword scoring, deterministic) ----------------

  function normalize(text) {
    return (text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  }

  function runMatch(rawText) {
    var tokens = normalize(rawText);
    var best = null, bestScore = 0;
    SKU_CATALOG.forEach(function (item) {
      var hit = 0;
      item.keywords.forEach(function (kw) {
        if (tokens.indexOf(kw) !== -1) hit++;
      });
      var score = item.keywords.length ? hit / item.keywords.length : 0;
      if (score > bestScore) { bestScore = score; best = item; }
    });
    if (!best) return { sku: null, name: null, confidence: 0 };
    // scale into a realistic-looking confidence band
    var confidence = Math.round(Math.min(0.99, 0.42 + bestScore * 0.58) * 100);
    return { sku: best.sku, name: best.name, confidence: confidence, unitCost: best.unitCost };
  }

  function findSkuMeta(sku) {
    for (var i = 0; i < SKU_CATALOG.length; i++) if (SKU_CATALOG[i].sku === sku) return SKU_CATALOG[i];
    return null;
  }

  // ---------------- Costing ----------------

  var COST_POLICIES = ['Opening Cost', 'Last Purchase', 'Weighted Average', 'Manual Cost'];

  function costForItem(item, policy, manualOverrides) {
    var meta = findSkuMeta(item.sku);
    var base = meta ? meta.unitCost : 1.0;
    switch (policy) {
      case 'Opening Cost': return base;
      case 'Last Purchase': return +(base * 1.06).toFixed(2);
      case 'Weighted Average': return +(base * 0.97).toFixed(2);
      case 'Manual Cost': return (manualOverrides && manualOverrides[item.id]) || base;
      default: return base;
    }
  }

  // ---------------- Validation Center ----------------

  function getValidationIssues() {
    var s = getSurveys();
    var resolved = load(KEYS.VALIDATION_RESOLVED, []);
    var issues = [];

    // Rule 1: duplicate SKU assigned across multiple distinct locations
    var bySku = {};
    s.forEach(function (r) { if (r.sku) { bySku[r.sku] = bySku[r.sku] || []; bySku[r.sku].push(r); } });
    Object.keys(bySku).forEach(function (sku) {
      var locs = bySku[sku];
      var uniqueLocs = [...new Set(locs.map(function (l) { return l.location; }))];
      if (uniqueLocs.length > 1) {
        issues.push({ id: 'DUP-' + sku, type: 'Duplicate SKU', severity: 'HIGH', detail: sku + ' recorded at ' + uniqueLocs.length + ' different locations: ' + uniqueLocs.join(', ') });
      }
    });

    // Rule 2: mixed / unlabeled location descriptions
    s.filter(function (r) { return /mixed|unlabeled|unknown/i.test(r.raw); }).forEach(function (r) {
      issues.push({ id: 'MIX-' + r.id, type: 'Mixed Location', severity: 'MEDIUM', detail: r.id + ' at ' + r.location + ': "' + r.raw + '"' });
    });

    // Rule 3: low confidence still unresolved
    s.filter(function (r) { return r.confidence < 70 && r.status !== 'VERIFIED' && r.status !== 'REJECTED'; }).forEach(function (r) {
      issues.push({ id: 'CONF-' + r.id, type: 'Low Confidence', severity: 'MEDIUM', detail: r.id + ' matched at only ' + r.confidence + '% confidence' });
    });

    return issues.map(function (i) { i.resolved = resolved.indexOf(i.id) !== -1; return i; });
  }

  function resolveValidationIssue(id) {
    var resolved = load(KEYS.VALIDATION_RESOLVED, []);
    if (resolved.indexOf(id) === -1) resolved.push(id);
    save(KEYS.VALIDATION_RESOLVED, resolved);
  }

  function countDuplicates() {
    return getValidationIssues().filter(function (i) { return i.type === 'Duplicate SKU' && !i.resolved; }).length;
  }

  // ---------------- Foundation Settings ----------------

  var DEFAULT_SETTINGS = { minConfidence: 80, minCoverage: 90, requireSignoff: true, defaultPolicy: 'Opening Cost' };
  function getSettings() { return load(KEYS.SETTINGS, DEFAULT_SETTINGS); }
  function saveSettings(s) { save(KEYS.SETTINGS, s); }

  // ---------------- ERP Connector Marketplace ----------------

  var DEFAULT_CONNECTORS = [
    { id: 'sap', name: 'SAP', connected: true },
    { id: 'oracle', name: 'Oracle ERP', connected: false },
    { id: 'dynamics', name: 'Microsoft Dynamics', connected: false },
    { id: 'odoo', name: 'Odoo', connected: true },
    { id: 'erpnext', name: 'ERPNext', connected: false },
    { id: 'invoflow', name: 'InvoFlow Enterprise', connected: true },
    { id: 'custom', name: 'Custom ERP', connected: false }
  ];
  function getConnectors() { return load(KEYS.CONNECTORS, DEFAULT_CONNECTORS); }
  function saveConnectors(c) { save(KEYS.CONNECTORS, c); }

  // ---------------- Integration Hub (API Keys) ----------------

  function genApiKey(scope) {
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    var rand = '';
    for (var i = 0; i < 32; i++) rand += chars.charAt(Math.floor(Math.random() * chars.length));
    return { id: 'key_' + Date.now(), value: 'efs_live_' + rand, scope: scope || 'Read-only', created: new Date().toISOString().slice(0, 10), revoked: false };
  }
  function getApiKeys() { return load(KEYS.API_KEYS, []); }
  function saveApiKeys(k) { save(KEYS.API_KEYS, k); }

  // ---------------- Mapping Engine ----------------

  var CANONICAL_FIELDS = ['sku', 'location', 'qty', 'unit', 'unitCost', 'status', 'batchNo'];
  var ERP_DEFAULT_MAPPINGS = {
    SAP: { sku: 'MATNR', location: 'LGORT', qty: 'MENGE', unit: 'MEINS', unitCost: 'STPRS', status: 'ZSTATUS', batchNo: 'CHARG' },
    'Oracle ERP': { sku: 'ITEM_NUMBER', location: 'SUBINVENTORY', qty: 'TRANSACTION_QUANTITY', unit: 'UOM_CODE', unitCost: 'UNIT_COST', status: 'STATUS_CODE', batchNo: 'LOT_NUMBER' },
    'Microsoft Dynamics': { sku: 'ItemNumber', location: 'LocationId', qty: 'Quantity', unit: 'UnitOfMeasure', unitCost: 'UnitCost', status: 'Status', batchNo: 'BatchId' },
    Odoo: { sku: 'default_code', location: 'location_id', qty: 'quantity', unit: 'uom_id', unitCost: 'standard_price', status: 'state', batchNo: 'lot_id' },
    ERPNext: { sku: 'item_code', location: 'warehouse', qty: 'qty', unit: 'uom', unitCost: 'valuation_rate', status: 'docstatus', batchNo: 'batch_no' },
    'InvoFlow Enterprise': { sku: 'ProductID', location: 'WarehouseID', qty: 'QtyIn', unit: 'Unit', unitCost: 'UnitCost', status: 'Status', batchNo: 'TransferNo' }
  };
  function getMapping(erp) { return load(KEYS.MAPPINGS + '_' + erp, ERP_DEFAULT_MAPPINGS[erp] || {}); }
  function saveMapping(erp, map) { save(KEYS.MAPPINGS + '_' + erp, map); }

  // ---------------- KPIs ----------------

  function computeKPIs() {
    var s = getSurveys();
    var total = s.length || 1;
    var matched = s.filter(function (r) { return r.status === 'MATCHED' || r.status === 'VERIFIED'; }).length;
    var verified = s.filter(function (r) { return r.status === 'VERIFIED'; }).length;
    var pending = s.filter(function (r) { return r.status === 'PENDING'; }).length;
    var rejected = s.filter(function (r) { return r.status === 'REJECTED'; }).length;
    var duplicates = countDuplicates();
    var mixedLocations = s.filter(function(r){ return /mixed|unlabeled|unknown/i.test(r.raw); }).length;
    var batch = load(KEYS.BATCH, null);
    var settings = getSettings();
    var readiness = Math.round(((matched + verified) / total) * 100 - (pending * 3) - (rejected * 4));
    readiness = Math.max(0, Math.min(100, readiness));
    var certified = readiness >= (settings.minCoverage || 90);
    return {
      surveyProgress: Math.round((s.length / 36) * 100) > 100 ? 100 : Math.round((s.length / 36) * 100),
      matchingRate: Math.round((matched / total) * 100),
      verifiedRecords: verified,
      pendingReview: pending,
      duplicateItems: duplicates,
      mixedLocations: mixedLocations,
      migrationReadiness: readiness,
      certified: certified,
      totalRecords: s.length,
      batch: batch
    };
  }

  return {
    ZONES: ZONES, LEVELS_PER_RACK: LEVELS_PER_RACK, LOCATIONS_PER_LEVEL: LOCATIONS_PER_LEVEL,
    SKU_CATALOG: SKU_CATALOG, COST_POLICIES: COST_POLICIES, KEYS: KEYS,
    buildLocations: buildLocations,
    getSurveys: getSurveys, setSurveys: setSurveys,
    runMatch: runMatch, findSkuMeta: findSkuMeta,
    costForItem: costForItem, computeKPIs: computeKPIs,
    load: load, save: save, resetDemo: resetDemo,
    getValidationIssues: getValidationIssues, resolveValidationIssue: resolveValidationIssue,
    getSettings: getSettings, saveSettings: saveSettings, DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    getConnectors: getConnectors, saveConnectors: saveConnectors,
    genApiKey: genApiKey, getApiKeys: getApiKeys, saveApiKeys: saveApiKeys,
    CANONICAL_FIELDS: CANONICAL_FIELDS, ERP_DEFAULT_MAPPINGS: ERP_DEFAULT_MAPPINGS,
    getMapping: getMapping, saveMapping: saveMapping
  };
})();

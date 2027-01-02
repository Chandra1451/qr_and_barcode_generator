/**
 * UniversalCodeMaker studio: format picker, controls, preview and downloads.
 * 100% V1 Parity + Restored Controls + Tactile Enhancements
 */

import { engine, setCanvasCssRadius } from './core/engine.js?v=3.83';
import { prefetchEngines, loadBwip, loadQRCodeStyling } from './core/dynamic-loader.js?v=3.83';

// Plain names for the libraries the studio loads on demand (UCM-LOAD-01).
const ENGINE_NAMES = { 'bwip-js': 'barcode engine', 'qr-code-styling': 'QR code engine', jspdf: 'PDF tool', jszip: 'ZIP tool' };
const ENGINE_STATUS_DELAY_MS = 300; // no status flash when the engine is already cached
const ENGINE_SLOW_MS = 15000;
const WAITING_HINT = 'Available when the code has loaded';

/** Plain message for a library that did not load, or null if the error is something else. */
function loadFailureMessage(err) {
  if (!err || err.name !== 'EngineLoadError') return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'You appear to be offline. Connect, then try again.';
  return `The ${ENGINE_NAMES[err.engine] || 'tool'} didn't load. Check your connection, then try again.`;
}
import {
  getAllGenerators,
  getGenerator,
  getGeneratorsByCategory,
  getCategories
} from './generators/registry.js?v=3.83';
import { isDataMatrix, isRectangularDataMatrix } from './generators/2d/data-matrix.js?v=3.83';
import { getAllWizards, getWizard } from './wizards/qr-wizards.js?v=3.83';
import { LOGO_PRESETS } from './core/logo-presets.js?v=3.83';
import { bindControlInputs, showControlValue, sliderRow, syncStepButtons } from './core/control-inputs.js?v=3.83';
import { mountMiniPreview } from './core/mini-preview.js?v=3.83';
import { mountSizeMarks } from './core/size-marks.js?v=3.83';
import { GUIDES, QR_GUIDES, showGuide } from './core/guide-links.js?v=3.83';
import { mountSavedLook } from './core/saved-look.js?v=3.83';
import { PRICE_CHOICES, isbnPriceCode, mountIsbnPrice } from './core/isbn-price.js?v=3.83';
import { mountScanCheck } from './reader/scan-check.js?v=3.83';
import { exportHighResPng, exportVectorSvg, exportVectorEps, copyImageToClipboard } from './export/image-exporter.js?v=3.83';
import { generatePdfLabelSheet, generatePdfSheetFromList, AVERY_TEMPLATES } from './export/pdf-exporter.js?v=3.83';
import { generateSequenceList, generateDigitSequence, parseCsvOrLinesDetailed, findInvalidBatchItems, generateBatchZip, BATCH_LIMIT } from './export/batch-exporter.js?v=3.83';
import { parseDelimited, looksLikeHeader, columnCount, columnLabels, defaultColumnIndex, describeColumnCounts, checkCsvFile, unclosedQuoteMessage } from './export/csv-reader.js?v=3.83';
import { computeEan13, computeUpcA, calculateMod10 } from './core/checksums.js?v=3.83';
import {
  LABEL_PRESETS,
  LABEL_LAYOUTS,
  renderLabelToCanvas,
  exportLabelPng,
  exportSingleLabelPdf,
  exportLabelSheetPdf,
  renderLabelSheetPreview,
  printThermalRoll
} from './export/label-maker.js?v=3.83';

/** Is a slider past the point where its warning shows? */
const outsideLimit = ({ warnBelow, warnAbove }, value) => (warnBelow ? value < warnBelow.value : value > warnAbove?.value);

/** What the batch prefix box starts with, for code types that hold any text. */
const TEXT_BATCH_PREFIX = 'SKU-';

/** Example lines for the batch list box: values the chosen code type accepts. */
function batchListExample(gen) {
  if (gen?.batch?.list) return gen.batch.list.join('\n');
  if (gen?.batch?.digits) return generateDigitSequence(gen, { lead: gen.schema.defaultPayload.slice(0, -1), start: 1, count: 3 }).values.join('\n');
  return gen?.id === 'qr-code'
    ? 'https://example.com/menu\nhttps://example.com/booking\nhttps://example.com/reviews'
    : 'SKU-1001\nSKU-1002\nSKU-1003';
}

class V2StudioApp {
  constructor() {
    this.engine = engine;
    this.currentGenerator = null;
    this.activeCategory = 'all';
    this.debounceTimer = null;
    this.announceTimer = null;
    this.lastAnnouncement = '';
    this.currentOptions = {};
    this.engineSeq = 0;
    this.engineWaitFor = null;
    this.engineShowTimer = null;
    this.engineSlowTimer = null;

    // QR Wizard & Customization State
    this.activeWizardId = 'url';
    this.activeLogoDataUrl = '';
    this.activeLogoPresetId = 'none';
    this.activeScaleFactor = 2; // Default to 2x for sharp print quality

    // QR Styling Options (100% V1 Parity)
    this.qrOptions = {
      errorCorrectionLevel: 'M',
      dotsType: 'rounded',
      dotsColor: '#0f1117',
      backgroundColor: '#ffffff',
      transparentBg: false,
      padding: 4, // in the code's own squares
      gradientEnabled: false,
      gradientColor1: '#0f1117',
      gradientColor2: '#1e3a8a',
      gradientRotation: 45,
      cornerType: 'extra-rounded',
      cornerColor: '#0f1117',
      cornerDotType: 'dot',
      cornerDotColor: '#0f1117'
    };

    // Barcode 1D/2D Styling State
    this.barcodeOptions = {
      barColor: '#0f1117',
      bgColor: '#ffffff',
      textMatch: true, // the numbers follow the bars
      textColor: '#0f1117',
      transparentBg: false
    };

    // Laser Scan Beam FX State
    const savedLaser = localStorage.getItem('ucm_laser_fx');
    this.laserFxEnabled = savedLaser !== null ? savedLaser === 'true' : true;

    // Tactical Accent State
    this.activeAccent = 'crimson';

    // Batch State
    this.activeBatchMode = 'seq'; // 'seq' or 'csv'

    // Physical Label Maker State
    this.labelState = {
      presetId: 'retail-225-125',
      layoutId: 'vertical-stack'
    };

    // Universal Image Geometry State
    this.cornerRadius = 0;

    // DOM Elements Cache
    this.dom = {};
  }

  async init() {
    this.cacheDom();
    this.initTheme();
    this.initAccentSystem();
    this.renderCategoryPills();
    this.populateSymbologySelect();
    this.renderWizardNav();
    this.renderLogoPresets();
    this.renderSymbologyMatrix();
    this.renderHistoryChips();
    this.bindEvents();
    this.bindBarcodeStylingEvents();
    this.bindQrPresetEvents();
    this.bindCornerRadiusEvents();
    this.bindLaserFxEvents();
    this.bindLogoStudioEvents();
    this.bindSavedLook();
    this.bindBatchModalEvents();
    this.bindPdfModalEvents();
    this.bindScanCheck();
    this.bindLabelMakerEvents();
    this.bindQuickLaunchEvents();
    this.updateBatchSeqPreview();

    // Prefetch engines in background
    prefetchEngines();

    // Parse URL Search Parameters (Deep linking from Programmatic SEO landing pages)
    const urlParams = new URLSearchParams(window.location.search);
    const paramSymbology = urlParams.get('symbology') || urlParams.get('format');
    const paramWizard = urlParams.get('wizard');
    const paramPayload = urlParams.get('payload') || urlParams.get('data');

    const aliasMap = {
      'code39': 'code-39',
      'code128': 'code-128',
      'ean13': 'ean-13',
      'upca': 'upc-a',
      'itf14': 'itf-14',
      'isbn13': 'isbn',
      'isbn-13': 'isbn',
      'datamatrix': 'data-matrix',
      'gs1datamatrix': 'gs1-data-matrix',
      'gs1-datamatrix': 'gs1-data-matrix',
      'azteccode': 'aztec',
      'qrcode': 'qr-code'
    };
    const resolvedSymbology = aliasMap[paramSymbology?.toLowerCase()] || paramSymbology;

    let targetGenId = 'qr-code';
    if (resolvedSymbology && getGenerator(resolvedSymbology)) {
      targetGenId = resolvedSymbology;
    }

    const initialGen = getGenerator(targetGenId) || getAllGenerators()[0];
    this.selectGenerator(initialGen.id);

    if (paramWizard && targetGenId === 'qr-code' && getWizard(paramWizard)) {
      this.selectWizard(paramWizard);
    }

    // ?size=16x48 picks a Data Matrix size (UCM-DM-03). Only sizes in the list are used.
    const paramSize = urlParams.get('size')?.toLowerCase();
    const sizeSelect = isDataMatrix(targetGenId) && document.getElementById('ctrl-symbolSize');
    if (sizeSelect && [...sizeSelect.options].some((o) => o.value === paramSize)) {
      sizeSelect.value = paramSize;
      sizeSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (paramPayload && targetGenId !== 'qr-code') {
      this.dom.payloadInput.value = paramPayload;
      this.scheduleRender();
    }

    if (urlParams.get('from') === 'scanner') this.applyScannerHandoff();

    const paramPreset = urlParams.get('preset');
    const paramLabel = urlParams.get('label') || urlParams.get('labelmaker');

    if (LABEL_PRESETS[paramPreset]?.category === 'fba' && !paramPayload && targetGenId === 'code-128') {
      this.dom.payloadInput.value = '';
      this.scheduleRender();
    }

    if (paramPreset && LABEL_PRESETS[paramPreset]) {
      this.labelState.presetId = paramPreset;
      if (this.dom.labelPresetSelect) {
        this.dom.labelPresetSelect.value = paramPreset;
        this.dom.labelPresetSelect.dispatchEvent(new Event('change'));
      }
    }

    if (paramLabel || paramPreset) {
      setTimeout(() => {
        this.openLabelMakerModal();
      }, 150);
    }

    const paramBatch = urlParams.get('batch');
    if (paramBatch === 'open' || paramBatch === 'true') {
      // batchmode=list opens the paste tab (bulk page "Make QR codes in bulk", UCM-IDEAS-02).
      const mode = urlParams.get('batchmode') === 'list' ? 'csv' : null;
      setTimeout(() => this.openBatchModal({ mode }), 150);
    }
  }

  cacheDom() {
    this.dom = {
      themeToggleBtn: document.getElementById('theme-toggle-btn'),
      categoryPills: document.getElementById('category-pills'),
      symbologySelect: document.getElementById('symbology-select'),
      symbologyDesc: document.getElementById('symbology-desc'),
      
      // Dynamic Controls & Payload
      standardPayloadGroup: document.getElementById('standard-payload-group'),
      payloadInput: document.getElementById('payload-input'),
      autoChecksumBtn: document.getElementById('auto-checksum-btn'),
      validationStatus: document.getElementById('validation-status'),
      dynamicControlsDeck: document.getElementById('dynamic-controls-deck'),
      dynamicControlsGrid: document.getElementById('dynamic-controls-grid'),

      // QR Wizards
      qrWizardSection: document.getElementById('qr-wizard-section'),
      qrWizardNav: document.getElementById('qr-wizard-nav'),
      wizardFormContainer: document.getElementById('wizard-form-container'),
      wizardAdvice: document.getElementById('wizard-advice'),
      wizardInsideText: document.getElementById('wizard-inside-text'),
      wizardInsideNote: document.getElementById('wizard-inside-note'),
      btnCopyInside: document.getElementById('btn-copy-inside'),
      
      // Styling Accordion
      stylingAccordion: document.getElementById('styling-accordion'),
      ctrlErrorCorrectionLevel: document.getElementById('ctrl-errorCorrectionLevel'),
      ctrlDotsType: document.getElementById('ctrl-dotsType'),
      ctrlDotsColor: document.getElementById('ctrl-dotsColor'),
      ctrlBackgroundColor: document.getElementById('ctrl-backgroundColor'),
      ctrlQrPadding: document.getElementById('ctrl-qrPadding'),
      ctrlTransparentBg: document.getElementById('ctrl-transparentBg'),
      
      // Gradient Suite
      ctrlGradientEnabled: document.getElementById('ctrl-gradientEnabled'),
      gradientControlsPanel: document.getElementById('gradient-controls-panel'),
      ctrlGradientColor1: document.getElementById('ctrl-gradientColor1'),
      ctrlGradientColor2: document.getElementById('ctrl-gradientColor2'),
      ctrlGradientRotation: document.getElementById('ctrl-gradientRotation'),

      // Eye Corner Styling
      ctrlCornerType: document.getElementById('ctrl-cornerType'),
      ctrlCornerColor: document.getElementById('ctrl-cornerColor'),
      ctrlCornerDotType: document.getElementById('ctrl-cornerDotType'),
      ctrlCornerDotColor: document.getElementById('ctrl-cornerDotColor'),

      // Center Logo Dropzone & Presets
      logoDropzone: document.getElementById('logo-dropzone'),
      logoFileInput: document.getElementById('logo-file-input'),
      dropzoneText: document.getElementById('dropzone-text'),
      logoPreviewBox: document.getElementById('logo-preview-box'),
      logoThumbImg: document.getElementById('logo-thumb-img'),
      btnChangeLogo: document.getElementById('btn-change-logo'),
      btnRemoveLogo: document.getElementById('btn-remove-logo'),
      presetIconsGrid: document.getElementById('preset-icons-grid'),

      // Inspector Live Stage & Viewport Tools
      previewStage: document.getElementById('preview-stage'),
      btnToggleBg: document.getElementById('btn-toggle-bg'),
      previewCanvas: document.getElementById('preview-canvas'),
      qrStyledContainer: document.getElementById('qr-styled-container'),
      previewErrorBox: document.getElementById('preview-error-box'),
      previewErrorText: document.getElementById('preview-error-text'),
      previewStatus: document.getElementById('preview-status'),
      previewLoading: document.getElementById('preview-loading'),
      previewLoadingText: document.getElementById('preview-loading-text'),
      previewLoadingSlow: document.getElementById('preview-loading-slow'),
      btnPreviewRetry: document.getElementById('btn-preview-retry'),

      // Readout & Meta
      specFormat: document.getElementById('spec-format'),
      specIso: document.getElementById('spec-iso'),
      specChecksum: document.getElementById('spec-checksum'),
      specQuietZone: document.getElementById('spec-quiet-zone'),

      // Action Export Buttons
      btnDownloadSvg: document.getElementById('btn-download-svg'),
      btnDownloadEps: document.getElementById('btn-download-eps'),
      btnDownloadPng: document.getElementById('btn-download-png'),
      scaleFactorSelect: document.getElementById('scale-factor-select'),
      btnOpenPdfModal: document.getElementById('btn-open-pdf-modal'),
      btnCopyClipboard: document.getElementById('btn-copy-clipboard'),
      btnCheckScan: document.getElementById('btn-check-scan'),
      scanCheckOutput: document.getElementById('scan-check-output'),
      btnOpenBatchModal: document.getElementById('btn-open-batch-modal'),

      // Avery PDF Modal
      pdfModal: document.getElementById('pdf-modal'),
      btnClosePdfModal: document.getElementById('btn-close-pdf-modal'),
      btnCancelPdf: document.getElementById('btn-cancel-pdf'),
      btnGeneratePdf: document.getElementById('btn-generate-pdf'),
      pdfTemplateSelect: document.getElementById('pdf-template-select'),
      pdfQuantityInput: document.getElementById('pdf-quantity-input'),
      valPdfQuantity: document.getElementById('val-pdf-quantity'),
      pdfSheetTitle: document.getElementById('pdf-sheet-title'),
      pdfShowCaption: document.getElementById('pdf-show-caption'),

      // Batch Modal & Tabs
      batchModal: document.getElementById('batch-modal'),
      btnCloseBatchModal: document.getElementById('btn-close-batch-modal'),
      btnCancelBatch: document.getElementById('btn-cancel-batch'),
      btnGenerateBatch: document.getElementById('btn-generate-batch'),
      tabBatchSeq: document.getElementById('tab-batch-seq'),
      tabBatchCsv: document.getElementById('tab-batch-csv'),
      batchSeqPanel: document.getElementById('batch-seq-panel'),
      batchCsvPanel: document.getElementById('batch-csv-panel'),
      batchPrefix: document.getElementById('batch-prefix'),
      batchLead: document.getElementById('batch-lead'),
      batchStart: document.getElementById('batch-start'),
      batchCount: document.getElementById('batch-count'),
      batchPad: document.getElementById('batch-pad'),
      batchSuffix: document.getElementById('batch-suffix'),
      batchSeqPreview: document.getElementById('batch-seq-preview'),
      batchCsvInput: document.getElementById('batch-csv-input'),
      valBatchCsvCount: document.getElementById('val-batch-csv-count'),
      btnBatchCsvOpen: document.getElementById('btn-batch-csv-open'),
      batchCsvFile: document.getElementById('batch-csv-file'),
      batchCsvHeader: document.getElementById('batch-csv-header'),
      batchCsvColumnGroup: document.getElementById('batch-csv-column-group'),
      batchCsvColumn: document.getElementById('batch-csv-column'),
      batchCsvSummary: document.getElementById('batch-csv-summary'),
      batchFormatSelect: document.getElementById('batch-format-select'),
      batchScaleSelect: document.getElementById('batch-scale-select'),
      batchScaleGroup: document.getElementById('batch-scale-group'),
      batchAveryTemplateGroup: document.getElementById('batch-avery-template-group'),
      batchAveryTemplate: document.getElementById('batch-avery-template'),
      batchAveryCaptionRow: document.getElementById('batch-avery-caption-row'),
      batchAveryCaption: document.getElementById('batch-avery-caption'),
      batchMessageBox: document.getElementById('batch-message-box'),
      batchGenerateText: document.getElementById('batch-generate-text'),
      batchProgressBox: document.getElementById('batch-progress-box'),
      batchProgressStatus: document.getElementById('batch-progress-status'),
      batchProgressPercent: document.getElementById('batch-progress-percent'),
      batchProgressFill: document.getElementById('batch-progress-fill'),

      // Physical Label Maker Modal
      btnOpenLabelModal: document.getElementById('btn-open-label-modal'),
      labelModal: document.getElementById('label-maker-modal'),
      btnCloseLabelModal: document.getElementById('btn-close-label-modal'),
      btnCloseLabelModalFooter: document.getElementById('btn-close-label-modal-footer'),
      labelPresetSelect: document.getElementById('label-preset-select'),
      labelLayoutPicker: document.getElementById('label-layout-picker'),
      labelFieldTitle: document.getElementById('label-field-title'),
      labelFieldCurrency: document.getElementById('label-field-currency'),
      labelFieldPrice: document.getElementById('label-field-price'),
      labelFieldSku: document.getElementById('label-field-sku'),
      labelFieldFootnote: document.getElementById('label-field-footnote'),
      labelToggleCutline: document.getElementById('label-toggle-cutline'),
      labelTogglePriceBold: document.getElementById('label-toggle-price-bold'),
      labelDimensionBadge: document.getElementById('label-dimension-badge'),
      labelPreviewCanvas: document.getElementById('label-preview-canvas'),
      btnPrintThermal: document.getElementById('btn-print-thermal'),
      btnExportLabelPdf: document.getElementById('btn-export-label-pdf'),
      btnExportLabelSheet: document.getElementById('btn-export-label-sheet'),
      btnExportLabelPng: document.getElementById('btn-export-label-png'),
      labelNameWarning: document.getElementById('label-name-warning'),
      labelSheetCanvas: document.getElementById('label-sheet-canvas'),
      labelFitWarning: document.getElementById('label-fit-warning'),
      labelSheetNote: document.getElementById('label-sheet-note'),
      btnPreviewSheet: document.getElementById('btn-preview-sheet'),
      recentsNote: document.getElementById('recents-note'),

      // Tactical Accents & History
      accentDots: document.querySelectorAll('.accent-dot'),
      recentHistoryContainer: document.getElementById('recent-history-container'),
      recentChipsList: document.getElementById('recent-chips-list'),
      btnClearHistory: document.getElementById('btn-clear-history'),

      // Adaptive Styling Panels
      stylingAccordionTitle: document.getElementById('styling-accordion-title'),
      qrStylingPanel: document.getElementById('qr-styling-panel'),
      barcodeStylingPanel: document.getElementById('barcode-styling-panel'),
      ctrlBarcodeColor: document.getElementById('ctrl-barcodeColor'),
      ctrlBarcodeBgColor: document.getElementById('ctrl-barcodeBgColor'),
      ctrlBarcodeTextMatch: document.getElementById('ctrl-barcodeTextMatch'),
      ctrlBarcodeTextColor: document.getElementById('ctrl-barcodeTextColor'),
      barcodeTextColorRow: document.getElementById('barcode-text-color-row'),
      barcodeTextSettings: document.getElementById('barcode-text-settings'),
      barcodeTextWarning: document.getElementById('warn-barcodeTextColor'),
      ctrlBarcodeTransparentBg: document.getElementById('ctrl-barcodeTransparentBg'),
      barcodePresetGrid: document.getElementById('barcode-preset-grid'),

      // Universal Image Geometry Controls (Corner Radius)
      ctrlCornerRadius: document.getElementById('ctrl-cornerRadius'),
      cornerPresetRow: document.getElementById('corner-preset-row'),

      // Laser FX & Scanability Specs
      btnToggleLaser: document.getElementById('btn-toggle-laser'),
      laserScanBeam: document.getElementById('laser-scan-beam'),
      specScanability: document.getElementById('spec-scanability'),

      // Symbology Matrix & Alerts
      symbologyMatrix: document.getElementById('symbology-matrix-grid'),
      toastContainer: document.getElementById('toast-container')
    };
  }

  /* --- Theme Management --- */
  initTheme() {
    const saved = localStorage.getItem('ucm_theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    this.updateThemeButton(saved);
  }

  toggleTheme() {
    const curr = document.documentElement.getAttribute('data-theme') || 'light';
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ucm_theme', next);
    this.updateThemeButton(next);
  }

  updateThemeButton(theme) {
    if (!this.dom.themeToggleBtn) return;
    this.dom.themeToggleBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    this.dom.themeToggleBtn.innerHTML = theme === 'dark' 
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg> <span>Light</span>` 
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg> <span>Dark</span>`;
  }

  /* --- Accent colour --- */
  initAccentSystem() {
    const saved = localStorage.getItem('ucm_accent') || 'crimson';
    this.setAccent(saved);

    if (this.dom.accentDots) {
      this.dom.accentDots.forEach(dot => {
        dot.addEventListener('click', (e) => {
          const accent = e.currentTarget.dataset.accent;
          if (accent) this.setAccent(accent);
        });
      });
    }
  }

  setAccent(accent) {
    this.activeAccent = accent;
    document.documentElement.setAttribute('data-accent', accent);
    localStorage.setItem('ucm_accent', accent);
    if (this.dom.accentDots) {
      this.dom.accentDots.forEach(dot => {
        dot.classList.toggle('active', dot.dataset.accent === accent);
      });
    }
  }

  /* --- Category & Format Navigation --- */
  renderCategoryPills() {
    const categories = [
      { 
        id: 'all', 
        label: 'All Formats',
        iconSvg: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`
      },
      { 
        id: '2d', 
        label: '2D and QR',
        iconSvg: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="6" height="6" x="3" y="3" rx="1"/><rect width="6" height="6" x="15" y="3" rx="1"/><rect width="6" height="6" x="3" y="15" rx="1"/><path d="M21 16v3a2 2 0 0 1-2 2h-3M15 11h.01M18 11h.01M15 15h.01M11 15h.01M11 18h.01M11 21h.01"/></svg>`
      },
      { 
        id: 'retail', 
        label: 'Retail & GS1',
        iconSvg: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`
      },
      { 
        id: 'logistics', 
        label: 'Logistics & 1D',
        iconSvg: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`
      }
    ];

    this.dom.categoryPills.innerHTML = categories.map(cat => `
      <button type="button" class="cat-pill ${cat.id === this.activeCategory ? 'active' : ''}" data-category="${cat.id}">
        ${cat.iconSvg} <span>${cat.label}</span>
      </button>
    `).join('');

    this.dom.categoryPills.querySelectorAll('.cat-pill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const selectedCat = e.currentTarget.dataset.category;
        this.activeCategory = selectedCat;
        this.dom.categoryPills.querySelectorAll('.cat-pill').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        
        this.populateSymbologySelect();

        // If current generator is not in selected category, switch to first in category
        if (selectedCat !== 'all' && this.currentGenerator && this.currentGenerator.category !== selectedCat) {
          const inCat = getGeneratorsByCategory(selectedCat);
          if (inCat.length > 0) {
            this.selectGenerator(inCat[0].id);
          }
        }
      });
    });
  }

  populateSymbologySelect() {
    if (this.activeCategory === 'all') {
      const group2D = getGeneratorsByCategory('2d');
      const groupRetail = getGeneratorsByCategory('retail');
      const groupLogistics = getGeneratorsByCategory('logistics');

      this.dom.symbologySelect.innerHTML = `
        <optgroup label="2D codes">
          ${group2D.map(g => `<option value="${g.id}">${g.name}</option>`).join('')}
        </optgroup>
        <optgroup label="Retail & Point of Sale (GS1)">
          ${groupRetail.map(g => `<option value="${g.id}">${g.name}</option>`).join('')}
        </optgroup>
        <optgroup label="Logistics, Shipping & 1D Asset Tracking">
          ${groupLogistics.map(g => `<option value="${g.id}">${g.name}</option>`).join('')}
        </optgroup>
      `;
    } else {
      const generators = getGeneratorsByCategory(this.activeCategory);
      this.dom.symbologySelect.innerHTML = generators.map(gen => `
        <option value="${gen.id}">${gen.name}</option>
      `).join('');
    }

    if (this.currentGenerator) {
      this.dom.symbologySelect.value = this.currentGenerator.id;
    }
  }

  selectGenerator(generatorId) {
    const gen = getGenerator(generatorId);
    if (!gen) return;

    this.currentGenerator = gen;
    this.updateBatchTypeUi?.();
    this.dom.symbologySelect.value = gen.id;
    this.dom.symbologyDesc.textContent = gen.description;
    showGuide(document.getElementById('code-guide'), GUIDES[gen.id]);

    // Sync active category pill if switching from 'all' or another category
    if (this.activeCategory !== 'all' && this.activeCategory !== gen.category) {
      this.activeCategory = gen.category;
      this.dom.categoryPills.querySelectorAll('.cat-pill').forEach(b => {
        b.classList.toggle('active', b.dataset.category === gen.category);
      });
      this.populateSymbologySelect();
      this.dom.symbologySelect.value = gen.id;
    }

    // Reset generator-specific options to defaults
    this.currentOptions = {};
    if (Array.isArray(gen.controls)) {
      gen.controls.forEach(ctrl => {
        this.currentOptions[ctrl.id] = ctrl.default;
      });
    }

    const isQR = gen.id === 'qr-code';
    this.dom.qrWizardSection.style.display = isQR ? 'block' : 'none';
    document.getElementById('qr-border-note').hidden = !isQR;
    this.dom.standardPayloadGroup.style.display = isQR ? 'none' : 'block';
    // EPS is for barcodes; styled QR codes (dots, gradients, logos) download as SVG.
    if (this.dom.btnDownloadEps) this.dom.btnDownloadEps.hidden = isQR;

    // Adaptive Accordion: Visible for ALL symbologies!
    if (this.dom.stylingAccordion) {
      this.dom.stylingAccordion.style.display = 'block';
    }
    if (this.dom.qrStylingPanel) {
      this.dom.qrStylingPanel.style.display = isQR ? 'block' : 'none';
    }
    if (this.dom.barcodeStylingPanel) {
      this.dom.barcodeStylingPanel.style.display = isQR ? 'none' : 'block';
    }
    if (this.dom.barcodeTextSettings) this.dom.barcodeTextSettings.hidden = gen.category === '2d'; // no numbers to colour
    if (this.dom.stylingAccordionTitle) {
      this.dom.stylingAccordionTitle.textContent = isQR ? 'QR styling, colours and logo' : 'Barcode styling and colours';
    }

    // Checksum helper visibility (EAN-13, UPC-A, ITF-14)
    const hasMod10 = ['ean-13', 'upc-a', 'itf-14'].includes(gen.id);
    this.dom.autoChecksumBtn.style.display = hasMod10 ? 'inline-flex' : 'none';

    // Update Dossier Readouts
    this.dom.specFormat.textContent = gen.name;
    // Each generator names its own standard (sources: projects/universalcodemaker/80_growth/sources/format-standards.md).
    this.dom.specIso.textContent = gen.specStandards || '';
    // Each generator states its own minimum quiet zone (sources: projects/.../20_features/print-size.md).
    this.dom.specQuietZone.textContent = gen.quietZone || '';

    if (!isQR) {
      this.setPayloadMultiline(gen.schema?.inputType === 'textarea');
      this.dom.payloadInput.placeholder = gen.schema?.placeholder || 'Enter barcode data';
      if (!this.dom.payloadInput.value || this.dom.payloadInput.dataset.lastGen !== gen.id) {
        this.dom.payloadInput.value = (gen.schema && gen.schema.defaultPayload) ? gen.schema.defaultPayload : (gen.defaultPayload || '123456');
      }
      this.dom.payloadInput.dataset.lastGen = gen.id;
      this.renderDynamicControls(gen);
    } else {
      if (this.dom.dynamicControlsDeck) {
        this.dom.dynamicControlsDeck.style.display = 'none';
      }
    }

    this.savedLook?.refresh();
    this.scheduleRender();
  }

  /**
   * Formats whose data can contain line breaks (PDF417 ID data, Data Matrix, Aztec) get a
   * multi-line box; 1D formats keep a single line so Enter can't insert a newline.
   * A single-line <input> silently strips line breaks, which changes the encoded data.
   */
  setPayloadMultiline(multi) {
    const current = this.dom.payloadInput;
    if (!current || (current.tagName === 'TEXTAREA') === multi) return;
    const el = document.createElement(multi ? 'textarea' : 'input');
    if (multi) {
      el.rows = 3;
      el.className = 'tactile-input tactile-textarea';
    } else {
      el.type = 'text';
      el.className = 'tactile-input';
    }
    el.id = current.id;
    el.value = current.value;
    el.placeholder = current.placeholder;
    Object.assign(el.dataset, current.dataset);
    el.addEventListener('input', () => this.scheduleRender());
    current.replaceWith(el);
    this.dom.payloadInput = el;
  }

  /* --- Dynamic Controls Panel for 1D/2D Barcodes --- */
  renderDynamicControls(generator) {
    if (!this.dom.dynamicControlsDeck || !this.dom.dynamicControlsGrid) return;

    if (!generator.controls || generator.controls.length === 0) {
      this.dom.dynamicControlsDeck.style.display = 'none';
      return;
    }

    this.dom.dynamicControlsDeck.style.display = 'block';

    this.dom.dynamicControlsGrid.innerHTML = generator.controls.map(ctrl => {
      const val = this.currentOptions[ctrl.id] !== undefined ? this.currentOptions[ctrl.id] : ctrl.default;

      if (ctrl.type === 'slider') {
        const unit = ctrl.unit || '';
        // Sliders with an autoValue get an "Auto" button; the generator's controlHints()
        // then moves the thumb to the value Auto picked (see applyControlHints).
        const hasAuto = ctrl.autoValue !== undefined;
        const isAuto = hasAuto && val === ctrl.autoValue;
        const warning = ctrl.warnBelow || ctrl.warnAbove;
        return `
          <div class="control-row">
            <div class="control-label-row">
              <label class="form-label" for="ctrl-${ctrl.id}">${ctrl.label}</label>
              <span class="control-label-tools">
                ${hasAuto ? `<button type="button" class="control-auto-btn" data-auto-for="${ctrl.id}" ${isAuto ? 'hidden' : ''}>Auto</button>` : ''}
                <input type="text" inputmode="${hasAuto ? 'text' : 'decimal'}" class="control-value-input" id="val-${ctrl.id}" value="${isAuto ? 'Auto' : `${val}${unit}`}" aria-label="${ctrl.label} value" autocomplete="off">
              </span>
            </div>
            ${sliderRow(ctrl.id, ctrl.label.toLowerCase(), `<input type="range" class="tactile-slider dynamic-ctrl" id="ctrl-${ctrl.id}" data-id="${ctrl.id}" data-type="slider" data-unit="${unit}" min="${ctrl.min}" max="${ctrl.max}" value="${val}" step="${ctrl.step || 1}">`)}
            ${warning ? `<p class="control-warning" id="warn-${ctrl.id}" role="status" ${outsideLimit(ctrl, Number(val)) ? '' : 'hidden'}>${warning.text}</p>` : ''}
          </div>
        `;
      }

      if (ctrl.type === 'toggle') {
        return `
          <div class="control-row toggle-row">
            <label class="form-label" for="ctrl-${ctrl.id}" style="margin-bottom:0;">${ctrl.label}</label>
            <label class="tactile-toggle-switch">
              <input 
                type="checkbox" 
                class="dynamic-ctrl" 
                id="ctrl-${ctrl.id}" 
                data-id="${ctrl.id}" 
                data-type="toggle"
                ${val ? 'checked' : ''}
              >
              <span class="tactile-toggle-slider"></span>
            </label>
          </div>
        `;
      }

      if (ctrl.type === 'select') {
        return `
          <div class="control-row">
            <label class="form-label" for="ctrl-${ctrl.id}">${ctrl.label}</label>
            <select class="symbology-select-box dynamic-ctrl" id="ctrl-${ctrl.id}" data-id="${ctrl.id}" data-type="select" style="padding: 0.45rem 0.65rem; font-size: 0.88rem;">
              ${ctrl.options.map(opt => `<option value="${opt.value}" ${opt.value == val ? 'selected' : ''}>${opt.label}</option>`).join('')}
            </select>
          </div>
        `;
      }

      if (ctrl.type === 'text') {
        const safeVal = String(val ?? '').replace(/"/g, '&quot;');
        return `
          <div class="control-row">
            <label class="form-label" for="ctrl-${ctrl.id}">${ctrl.label}</label>
            <input type="text" class="tactile-input dynamic-ctrl" id="ctrl-${ctrl.id}" data-id="${ctrl.id}" data-type="text" value="${safeVal}" placeholder="${ctrl.placeholder || ''}" autocomplete="off">
          </div>
        `;
      }

      if (ctrl.type === 'isbn-price') {
        const picked = this.currentOptions.addonChoice || '';
        return `
          <div class="control-row">
            <label class="form-label" for="ctrl-${ctrl.id}">${ctrl.label}</label>
            <select class="symbology-select-box" id="ctrl-${ctrl.id}" style="padding: 0.45rem 0.65rem; font-size: 0.88rem;">
              ${PRICE_CHOICES.map((c) => `<option value="${c.value}" ${c.value === picked ? 'selected' : ''}>${c.label}</option>`).join('')}
            </select>
            <div class="isbn-price-fields">
              <div id="isbn-price-row" hidden>
                <label class="form-label" for="isbn-price">Price on the cover</label>
                <input type="text" inputmode="decimal" class="tactile-input" id="isbn-price" placeholder="e.g. 19.99" autocomplete="off" aria-describedby="isbn-price-note">
              </div>
              <div id="isbn-price-code-row" hidden>
                <label class="form-label" for="isbn-price-code">Price code (filled in for you)</label>
                <input type="text" class="tactile-input" id="isbn-price-code" readonly>
              </div>
            </div>
            <p class="control-note" id="isbn-price-note" role="status" hidden></p>
          </div>
        `;
      }

      if (ctrl.type === 'color') {
        return `
          <div class="control-row">
            <label class="form-label" for="ctrl-${ctrl.id}">${ctrl.label}</label>
            <div class="color-picker-row">
              <input type="color" class="color-input-box dynamic-ctrl" id="ctrl-${ctrl.id}" data-id="${ctrl.id}" data-type="color" value="${val}">
              <input type="text" class="control-value-input control-color-code" id="val-${ctrl.id}" value="${val}" aria-label="${ctrl.label} code" autocomplete="off" spellcheck="false">
            </div>
          </div>
        `;
      }

      return '';
    }).join('');

    syncStepButtons(this.dom.dynamicControlsGrid);
    this.bindIsbnPrice(generator);

    // Bind event listeners for dynamic controls
    this.dom.dynamicControlsGrid.querySelectorAll('.dynamic-ctrl').forEach(el => {
      const id = el.dataset.id;
      const type = el.dataset.type;

      const handler = () => {
        if (type === 'slider') {
          const numVal = Number(el.value);
          this.currentOptions[id] = numVal;
          showControlValue(id, el.value + (el.dataset.unit || ''));
          // GS1 minimums (e.g. bar height) warn instead of blocking: users with tiny packs may need less.
          const warning = document.getElementById(`warn-${id}`);
          if (warning) warning.hidden = !outsideLimit(generator.controls.find((c) => c.id === id), numVal);
        } else if (type === 'toggle') {
          this.currentOptions[id] = el.checked;
        } else if (type === 'select') {
          const val = el.value;
          this.currentOptions[id] = isNaN(val) ? val : Number(val);
        } else if (type === 'text') {
          this.currentOptions[id] = el.value;
        } else if (type === 'color') {
          this.currentOptions[id] = el.value;
          showControlValue(id, el.value);
        }
        this.scheduleRender();
      };

      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });

    this.dom.dynamicControlsGrid.querySelectorAll('.control-auto-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const ctrl = generator.controls.find(c => c.id === btn.dataset.autoFor);
        if (!ctrl) return;
        this.currentOptions[ctrl.id] = ctrl.autoValue;
        btn.hidden = true;
        this.scheduleRender();
      });
    });
  }

  /** The price menu of the ISBN format. The code goes to the generator as its "addon" option. */
  bindIsbnPrice(generator) {
    this.isbnPrice = null;
    if (!generator.controls.some((c) => c.type === 'isbn-price')) return;
    const el = (id) => document.getElementById(id);
    const choice = el('ctrl-addon');
    const price = el('isbn-price');
    price.value = this.currentOptions.addonPrice || '';
    this.isbnPrice = mountIsbnPrice(
      { choice, price, priceRow: el('isbn-price-row'), code: el('isbn-price-code'), codeRow: el('isbn-price-code-row'), note: el('isbn-price-note'), gapRow: el('ctrl-addongap').closest('.control-row') },
      () => generator.schema.typedAddon(this.dom.payloadInput.value),
      () => {
        const { code, error } = isbnPriceCode(choice.value, price.value); // the menu's own code, whatever is typed after the ISBN
        Object.assign(this.currentOptions, { addon: code, addonError: error, addonChoice: choice.value, addonPrice: price.value });
        this.scheduleRender();
      }
    );
  }

  /**
   * Lets a generator fit its sliders to the current payload (e.g. PDF417 columns: only
   * counts that keep the code wider than tall, thumb on the count Auto picked).
   * generator.controlHints(payload, options, bwip) → { [controlId]: { min, max, autoValue } }
   */
  applyControlHints(payload, options) {
    const gen = this.currentGenerator;
    if (!gen || typeof gen.controlHints !== 'function') return;
    const hints = gen.controlHints(payload, options, engine.bwip);
    if (!hints) return;
    for (const [id, hint] of Object.entries(hints)) {
      const slider = document.getElementById(`ctrl-${id}`);
      const ctrl = gen.controls?.find(c => c.id === id);
      if (!slider || !ctrl) continue;
      slider.min = hint.min;
      slider.max = hint.max;
      const isAuto = ctrl.autoValue !== undefined && this.currentOptions[id] === ctrl.autoValue;
      const shown = isAuto ? hint.autoValue : Math.min(Math.max(Number(this.currentOptions[id]), hint.min), hint.max);
      slider.value = shown;
      showControlValue(id, isAuto ? `Auto · ${hint.autoValue}` : `${shown}${ctrl.unit || ''}`);
      const autoBtn = this.dom.dynamicControlsGrid.querySelector(`[data-auto-for="${id}"]`);
      if (autoBtn) autoBtn.hidden = isAuto;
    }
  }

  /* --- QR Wizard Sub-Navigation --- */
  renderWizardNav() {
    const wizards = getAllWizards();
    this.dom.qrWizardNav.innerHTML = wizards.map(wiz => `
      <button type="button" class="wiz-tab-btn ${wiz.id === this.activeWizardId ? 'active' : ''}" data-wizard="${wiz.id}">
        <span>${wiz.name}</span>
      </button>
    `).join('');

    this.dom.qrWizardNav.querySelectorAll('.wiz-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const wid = e.currentTarget.dataset.wizard;
        this.selectWizard(wid);
      });
    });

    this.renderActiveWizardForm();
  }

  selectWizard(wizardId) {
    wizardId = getWizard(wizardId).id; // unknown ids fall back to the URL wizard
    this.activeWizardId = wizardId;
    showGuide(document.getElementById('qr-guide'), QR_GUIDES[wizardId]);
    this.dom.qrWizardNav.querySelectorAll('.wiz-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.wizard === wizardId);
    });
    this.renderActiveWizardForm();
    this.scheduleRender();
  }

  renderActiveWizardForm() {
    const wizard = getWizard(this.activeWizardId);
    if (!wizard) return;

    this.dom.wizardFormContainer.innerHTML = wizard.fields.map(field => {
      if (field.type === 'checkbox') {
        return `
          <div class="control-row toggle-row" style="margin-bottom: 0.85rem;">
            <label class="form-label" style="font-size: 0.82rem; margin-bottom: 0;">${field.label}</label>
            <label class="tactile-toggle-switch">
              <input type="checkbox" class="wizard-input" data-field="${field.id}" ${field.default ? 'checked' : ''}>
              <span class="tactile-toggle-slider"></span>
            </label>
          </div>
        `;
      }

      if (field.type === 'textarea') {
        return `
          <div class="form-group" style="margin-bottom: 0.85rem;">
            <label class="form-label" style="font-size: 0.82rem;">${field.label}</label>
            <textarea class="tactile-textarea wizard-input" data-field="${field.id}" placeholder="${field.placeholder || ''}">${field.default || ''}</textarea>
          </div>
        `;
      }

      if (field.type === 'select') {
        return `
          <div class="form-group" style="margin-bottom: 0.85rem;">
            <label class="form-label" style="font-size: 0.82rem;">${field.label}</label>
            <select class="symbology-select-box wizard-input" data-field="${field.id}" style="padding: 0.45rem 0.75rem; font-size: 0.88rem;">
              ${field.options.map(opt => `<option value="${opt.value}" ${opt.value === field.default ? 'selected' : ''}>${opt.label}</option>`).join('')}
            </select>
          </div>
        `;
      }

      return `
        <div class="form-group" style="margin-bottom: 0.85rem;">
          <label class="form-label" style="font-size: 0.82rem;">${field.label}</label>
          <input type="${field.type || 'text'}" class="tactile-input wizard-input" data-field="${field.id}" placeholder="${field.placeholder || ''}" value="${field.default || ''}">
        </div>
      `;
    }).join('');

    this.dom.wizardFormContainer.querySelectorAll('.wizard-input').forEach(input => {
      input.addEventListener('input', () => this.scheduleRender());
      input.addEventListener('change', () => this.scheduleRender());
    });
  }

  /** "What's inside this code": the exact text the QR holds, as plain text (never HTML). */
  showWizardInside(payload) {
    if (this.dom.wizardInsideText) this.dom.wizardInsideText.textContent = payload;
    if (this.dom.wizardInsideNote) this.dom.wizardInsideNote.hidden = this.activeWizardId !== 'upi';
  }

  async copyWizardInside() {
    const btn = this.dom.btnCopyInside;
    const box = this.dom.wizardInsideText;
    if (!btn || !box) return;
    try {
      await navigator.clipboard.writeText(box.textContent);
      btn.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(box);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      btn.textContent = 'Selected: press Ctrl+C';
    }
    setTimeout(() => { btn.textContent = 'Copy text'; }, 2000);
  }

  getWizardPayload() {
    const wizard = getWizard(this.activeWizardId);
    if (!wizard) return 'https://universalcodemaker.com';

    const values = {};
    this.dom.wizardFormContainer.querySelectorAll('.wizard-input').forEach(input => {
      values[input.dataset.field] = input.type === 'checkbox' ? input.checked : input.value;
    });

    // Advice, such as an event that ends before it starts, is shown under the form and stops nothing.
    const advice = wizard.advise?.(values) || '';
    if (this.dom.wizardAdvice.textContent !== advice) this.dom.wizardAdvice.textContent = advice;
    this.dom.wizardAdvice.hidden = !advice;

    // Input that would quietly become something else (a phone extension) stops here: no code, no download.
    const problem = wizard.check?.(values);
    if (problem) throw new Error(problem);

    return typeof wizard.compile === 'function' ? wizard.compile(values) : 'https://universalcodemaker.com';
  }

  /* --- Logo Presets & Studio --- */
  renderLogoPresets() {
    if (!this.dom.presetIconsGrid) return;

    const allPresets = LOGO_PRESETS;

    this.dom.presetIconsGrid.innerHTML = allPresets.map(preset => {
      const iconMarkup = preset.dataUrl
        ? `<img src="${preset.dataUrl}" alt="" class="preset-chip-img" width="16" height="16" aria-hidden="true">`
        : `<span>${preset.icon || '★'}</span>`;
      return `
        <button type="button" class="preset-icon-chip ${preset.id === this.activeLogoPresetId ? 'active' : ''}" data-preset-id="${preset.id}">
          ${iconMarkup} <span>${preset.name}</span>
        </button>
      `;
    }).join('');

    this.dom.presetIconsGrid.querySelectorAll('.preset-icon-chip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const pid = e.currentTarget.dataset.presetId;
        this.selectLogoPreset(pid, allPresets);
      });
    });
  }

  selectLogoPreset(presetId, allPresets) {
    this.activeLogoPresetId = presetId;
    this.dom.presetIconsGrid.querySelectorAll('.preset-icon-chip').forEach(b => {
      b.classList.toggle('active', b.dataset.presetId === presetId);
    });

    if (presetId === 'none') {
      this.clearLogo();
      return;
    }

    const preset = allPresets.find(p => p.id === presetId);
    if (preset && preset.dataUrl) {
      this.activeLogoDataUrl = preset.dataUrl;
      this.showLogoPreview(preset.dataUrl);
      this.syncEccControlLock();
      this.scheduleRender();
      this.showToast(`${preset.name} icon added. Damage protection is set to High (30%).`);
    } else {
      this.clearLogo();
    }
  }

  bindLogoStudioEvents() {
    this.dom.logoDropzone?.addEventListener('click', (e) => {
      if (e.target.closest('#btn-remove-logo') || e.target.closest('#btn-change-logo')) return;
      if (!this.activeLogoDataUrl) {
        this.dom.logoFileInput?.click();
      }
    });

    this.dom.btnChangeLogo?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.dom.logoFileInput?.click();
    });

    this.dom.btnRemoveLogo?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.clearLogo();
    });

    this.dom.logoFileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) this.processLogoFile(file);
    });

    // Drag and Drop
    ['dragenter', 'dragover'].forEach(eventName => {
      this.dom.logoDropzone?.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.dom.logoDropzone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      this.dom.logoDropzone?.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.dom.logoDropzone.classList.remove('dragover');
      });
    });

    this.dom.logoDropzone?.addEventListener('drop', (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) this.processLogoFile(file);
    });
  }

  processLogoFile(file) {
    if (!file.type.match(/^image\/(png|jpeg|jpg|svg\+xml|webp)$/)) {
      this.showToast('Please upload a valid image (PNG, SVG, JPEG, or WebP).', true);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.showToast('Logo file exceeds 2MB limit.', true);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      this.activeLogoDataUrl = e.target.result;
      this.activeLogoPresetId = 'custom';
      this.dom.presetIconsGrid?.querySelectorAll('.preset-icon-chip').forEach(c => c.classList.remove('active'));
      this.showLogoPreview(this.activeLogoDataUrl);
      this.syncEccControlLock();
      this.scheduleRender();
      this.showToast('Logo added. Damage protection is set to High (30%).');
    };
    reader.readAsDataURL(file);
  }

  showLogoPreview(url) {
    if (this.dom.dropzoneText) this.dom.dropzoneText.style.display = 'none';
    if (this.dom.logoPreviewBox) this.dom.logoPreviewBox.style.display = 'flex';
    if (this.dom.logoThumbImg) this.dom.logoThumbImg.src = url;
  }

  clearLogo({ quiet = false } = {}) {
    this.activeLogoDataUrl = '';
    this.activeLogoPresetId = 'none';
    if (this.dom.logoFileInput) this.dom.logoFileInput.value = '';
    if (this.dom.dropzoneText) this.dom.dropzoneText.style.display = 'block';
    if (this.dom.logoPreviewBox) this.dom.logoPreviewBox.style.display = 'none';
    if (this.dom.logoThumbImg) this.dom.logoThumbImg.src = '';
    this.dom.presetIconsGrid?.querySelectorAll('.preset-icon-chip').forEach(c => {
      c.classList.toggle('active', c.dataset.presetId === 'none');
    });
    this.syncEccControlLock();
    this.scheduleRender();
    if (!quiet) this.showToast('Logo removed.');
  }

  syncEccControlLock() {
    if (!this.dom.ctrlErrorCorrectionLevel) return;
    if (this.activeLogoDataUrl && this.currentGenerator?.id === 'qr-code') {
      this.dom.ctrlErrorCorrectionLevel.value = 'H';
      this.dom.ctrlErrorCorrectionLevel.disabled = true;
      this.dom.ctrlErrorCorrectionLevel.title = 'Stays on High (30% recovery) while there is a logo in the middle.';
      this.qrOptions.errorCorrectionLevel = 'H';
    } else {
      this.dom.ctrlErrorCorrectionLevel.disabled = false;
      this.dom.ctrlErrorCorrectionLevel.title = '';
    }
  }

  /* --- Rendering Engine Interface --- */
  scheduleRender() {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.renderCurrentCode(), 60);
  }

  getCompiledRenderOptions(isQR) {
    const barHex = isQR ? this.qrOptions.dotsColor : this.barcodeOptions.barColor;
    const isTransparent = isQR ? Boolean(this.qrOptions.transparentBg) : Boolean(this.barcodeOptions.transparentBg);
    const bgHex = isQR
      ? (isTransparent ? 'transparent' : this.qrOptions.backgroundColor)
      : (isTransparent ? 'transparent' : this.barcodeOptions.bgColor);

    return {
      ...this.currentOptions,
      ...(isQR ? this.qrOptions : {}),
      errorCorrectionLevel: this.qrOptions.errorCorrectionLevel,
      dotsType: this.qrOptions.dotsType,
      dotsColor: barHex,
      color: barHex,
      backgroundColor: bgHex,
      transparentBg: isTransparent,
      barcolor: (isQR ? this.qrOptions.dotsColor : this.barcodeOptions.barColor).replace('#', '') || '000000',
      ...(isQR || this.barcodeOptions.textMatch ? {} : { textcolor: this.barcodeOptions.textColor }),
      backgroundcolor: isTransparent ? 'transparent' : (bgHex.replace('#', '') || 'FFFFFF'),
      
      // Two-color gradient support (QR)
      gradientEnabled: isQR ? Boolean(this.qrOptions.gradientEnabled) : false,
      gradientType: 'linear',
      gradientColor1: this.qrOptions.gradientColor1,
      gradientColor2: this.qrOptions.gradientColor2,
      gradientRotation: this.qrOptions.gradientRotation,

      // Corner Eye Customization (QR)
      cornerType: this.qrOptions.cornerType,
      cornerColor: this.qrOptions.cornerColor,
      cornerDotType: this.qrOptions.cornerDotType,
      cornerDotColor: this.qrOptions.cornerDotColor,

      // Center Logo (QR)
      image: isQR ? (this.activeLogoDataUrl || '') : '',
      imageSize: 0.28,
      imageMargin: 4,

      // Quiet Zone Padding (Consistent across all symbologies)
      padding: isQR
        ? (this.qrOptions.padding !== undefined ? Number(this.qrOptions.padding) : 4)
        : (this.currentOptions.padding !== undefined ? Number(this.currentOptions.padding) : 10),

      // Universal Image Geometry (Corner Radius)
      cornerRadius: this.cornerRadius || 0
    };
  }

  async renderCurrentCode() {
    if (!this.currentGenerator) return;

    this.hideError();

    let payload = '';
    let wizardProblem = '';
    const isQR = this.currentGenerator.id === 'qr-code';

    if (isQR) {
      try { payload = this.getWizardPayload(); } catch (err) { wizardProblem = err.message; }
      this.showWizardInside(payload);
    } else {
      payload = (this.dom.payloadInput.value || '').trim();
      this.isbnPrice?.refresh(); // a price code can also be typed after the ISBN
    }

    // Engine for this code not loaded yet: say so in the preview, and stop here if it fails.
    if (!this.engineReady(isQR)) {
      const seq = ++this.engineSeq;
      if (!(await this.waitForEngine(isQR, seq))) return;
    } else {
      this.hideEngineStatus();
    }

    // A new drawing makes any earlier check out of date.
    this.lastRender = null;
    this.resetScanCheck?.();
    this.setScanCheckReady(false);

    // Validation
    const validation = wizardProblem ? { valid: false, error: wizardProblem } : engine.validate(this.currentGenerator, payload);
    if (!validation.valid) {
      this.dom.validationStatus.innerHTML = `<span class="status-invalid">⚠️ ${validation.error}</span>`;
      this.dom.specChecksum.innerHTML = `<span style="color: var(--scanner-laser);">Unverified</span>`;
    } else {
      this.dom.validationStatus.innerHTML = `<span class="status-valid">✓ Valid Format Specs</span>`;
      this.dom.specChecksum.innerHTML = `<span class="readout-val verified">✓ Verified</span>`;
    }

    try {
      if (wizardProblem) throw new Error(wizardProblem);
      const targets = {
        canvas: this.dom.previewCanvas,
        container: this.dom.qrStyledContainer
      };

      if (isQR) {
        this.dom.previewCanvas.style.display = 'none';
        this.dom.qrStyledContainer.style.display = 'flex';
        this.dom.qrStyledContainer.style.overflow = 'visible';
        const qrCanvas = this.dom.qrStyledContainer.querySelector('canvas');
        if (qrCanvas) {
          setCanvasCssRadius(qrCanvas, this.cornerRadius);
        }
      } else {
        this.dom.qrStyledContainer.style.display = 'none';
        this.dom.previewCanvas.style.display = 'block';
        setCanvasCssRadius(this.dom.previewCanvas, this.cornerRadius);
      }

      // Compile render options with 100% V1 Parity + Barcode Color Controls
      const options = this.getCompiledRenderOptions(isQR);

      await engine.render(this.currentGenerator, payload, options, targets);
      if (validation.valid && payload) {
        this.lastRender = { generatorId: this.currentGenerator.id, payload, isQR };
        this.setScanCheckReady(true);
      }
      this.applyControlHints(payload, options);
      this.miniPreview?.draw(isQR ? this.dom.qrStyledContainer.querySelector('canvas') : this.dom.previewCanvas, this.currentGenerator.name, this.cornerRadius);

      if (isQR) this.sizeMarks?.clear(true);
      else this.sizeMarks?.draw(this.dom.previewCanvas, this.currentGenerator, options);

      // Trigger Laser Sweep Animation
      this.triggerLaserSweep();

      // Update Scanability Grade
      this.updateScanabilityMeter(isQR);

      // Save to Recent Codes History (if payload is valid). Only codes a chip can restore
      // are kept: barcodes and URL QR codes. Other QR wizards (Wi-Fi passwords, contacts,
      // payments) are never written to localStorage.
      const restorable = !isQR || this.activeWizardId === 'url';
      if (this.dom.recentsNote) this.dom.recentsNote.hidden = restorable;
      if (validation.valid && payload && restorable) {
        this.scheduleHistorySave(this.currentGenerator, payload);
      }

      this.announce(validation.valid
        ? `Preview updated: ${this.currentGenerator.name}`
        : `Check the input: ${validation.error}`);
    } catch (err) {
      // The format was right but the text does not fit: do not leave "Valid" next to the error.
      if (validation.valid && err?.name === 'CodeDrawError') {
        this.dom.validationStatus.innerHTML = '<span class="status-invalid">⚠️ This code could not be made.</span>';
        this.dom.specChecksum.innerHTML = '<span style="color: var(--scanner-laser);">Unverified</span>';
      }
      this.showError(err.message || 'Render failed. Check payload format.');
      this.announce(`Preview not updated: ${err.message || 'render failed'}`);
    }
  }

  // Screen readers hear changes of state only (new format, a new problem, recovery), not every
  // redraw while typing: repeats are dropped and the message waits until input settles.
  announce(message) {
    if (!this.dom.previewStatus || message === this.lastAnnouncement) return;
    this.lastAnnouncement = message;
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      this.dom.previewStatus.textContent = message;
    }, 700);
  }

  /* --- Engine loading status (UCM-LOAD-01, studio only) --- */
  engineReady(isQR) {
    return isQR ? Boolean(window.QRCodeStyling) : Boolean(window.bwipjs);
  }

  /**
   * Wait for the engine this code needs, with a status in the preview: shown after a short delay,
   * "still loading" after ENGINE_SLOW_MS, and a plain failure with Try again if it does not load
   * (the loader gives up after LOAD_LIMIT_MS). Timers run from the start of the wait, not from each redraw.
   * @returns {Promise<boolean>} true when the engine is ready
   */
  async waitForEngine(isQR, seq) {
    const engineId = isQR ? 'qr-code-styling' : 'bwip-js';
    if (this.engineWaitFor !== engineId) {
      this.clearEngineTimers();
      this.engineWaitFor = engineId;
      // Marks the preview as not current at once (the panel itself appears after a short delay).
      if (this.dom.previewStage) this.dom.previewStage.dataset.engine = 'loading';
      this.engineShowTimer = setTimeout(() => this.showEngineLoading(engineId), ENGINE_STATUS_DELAY_MS);
      this.engineSlowTimer = setTimeout(() => {
        if (this.dom.previewLoadingSlow) this.dom.previewLoadingSlow.hidden = false;
      }, ENGINE_SLOW_MS);
    }
    try {
      await (isQR ? loadQRCodeStyling() : loadBwip());
      if (seq === this.engineSeq) this.hideEngineStatus();
      return true;
    } catch (err) {
      console.warn('[Studio] engine did not load:', err);
      if (seq === this.engineSeq) this.showEngineFailed(engineId, err);
      return false;
    }
  }

  clearEngineTimers() {
    clearTimeout(this.engineShowTimer);
    clearTimeout(this.engineSlowTimer);
    this.engineShowTimer = null;
    this.engineSlowTimer = null;
  }

  showEngineLoading(engineId) {
    const box = this.dom.previewLoading;
    if (!box) return;
    const text = `Loading the ${ENGINE_NAMES[engineId]}…`;
    box.classList.remove('is-failed');
    this.dom.previewLoadingText.textContent = text;
    this.dom.btnPreviewRetry.hidden = true;
    box.hidden = false;
    this.setActionsWaiting(true);
    this.announce(text);
  }

  showEngineFailed(engineId, err) {
    this.clearEngineTimers();
    this.engineWaitFor = null;
    if (this.dom.previewStage) this.dom.previewStage.dataset.engine = 'failed';
    const box = this.dom.previewLoading;
    if (!box) return;
    const text = loadFailureMessage(err?.name === 'EngineLoadError' ? err : { name: 'EngineLoadError', engine: engineId });
    box.classList.add('is-failed');
    this.dom.previewLoadingText.textContent = text;
    this.dom.previewLoadingSlow.hidden = true;
    this.dom.btnPreviewRetry.hidden = false;
    box.hidden = false;
    this.setActionsWaiting(true);
    this.announce(text);
  }

  hideEngineStatus() {
    this.clearEngineTimers();
    this.engineWaitFor = null;
    if (this.dom.previewStage) delete this.dom.previewStage.dataset.engine;
    this.setActionsWaiting(false); // also ends the wait the page starts with (UCM-FIX-02)
    const box = this.dom.previewLoading;
    if (!box || box.hidden) return;
    box.hidden = true;
    box.classList.remove('is-failed');
    this.dom.previewLoadingSlow.hidden = true;
    this.dom.btnPreviewRetry.hidden = true;
  }

  /** Download and copy buttons need a drawn code: disabled while the engine loads or has failed. */
  setActionsWaiting(waiting) {
    const ids = ['btnDownloadSvg', 'btnDownloadEps', 'btnDownloadPng', 'btnCopyClipboard', 'btnCheckScan', 'btnOpenPdfModal', 'btnOpenLabelModal'];
    for (const id of ids) {
      const btn = this.dom[id];
      if (!btn) continue;
      if (waiting && btn.dataset.waiting !== 'true') {
        btn.dataset.waiting = 'true';
        btn.dataset.titleBeforeWait = btn.getAttribute('title') ?? '';
        btn.disabled = true;
        btn.title = WAITING_HINT;
      } else if (!waiting && btn.dataset.waiting === 'true') {
        btn.disabled = false;
        if (btn.dataset.titleBeforeWait) btn.title = btn.dataset.titleBeforeWait;
        else btn.removeAttribute('title');
        delete btn.dataset.waiting;
        delete btn.dataset.titleBeforeWait;
      }
    }
  }

  /**
   * Run a slow action from a button: disabled at once (a second click does nothing), and after a
   * short delay the label reads busyText. The button is restored however the action ends.
   */
  async runBusy(button, busyText, task) {
    if (!button) return task();
    if (button.dataset.busy === 'true') return undefined;
    const originalHtml = button.innerHTML;
    button.dataset.busy = 'true';
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    const labelTimer = setTimeout(() => { button.textContent = busyText; }, ENGINE_STATUS_DELAY_MS);
    try {
      return await task();
    } finally {
      clearTimeout(labelTimer);
      button.innerHTML = originalHtml;
      button.disabled = false;
      button.removeAttribute('aria-busy');
      delete button.dataset.busy;
    }
  }

  showError(msg) {
    this.dom.previewErrorText.textContent = msg;
    this.dom.previewErrorBox.style.display = 'block';
    // The last good code is still drawn; mark it stale so it never looks like the current input.
    this.dom.previewStage?.classList.add('preview-stale');
    this.miniPreview?.setProblem();
  }

  hideError() {
    this.dom.previewErrorBox.style.display = 'none';
    this.dom.previewStage?.classList.remove('preview-stale');
  }

  /* --- Barcode Styling Suite & Presets --- */
  bindBarcodeStylingEvents() {
    bindControlInputs();
    this.sizeMarks = mountSizeMarks({ stage: this.dom.previewStage, button: document.getElementById('btn-toggle-size') });
    this.miniPreview = mountMiniPreview({ stage: this.dom.previewStage, deck: document.querySelector('.options-deck') });
    // "Use black on white" presses the ready-made Black set, which also ends a transparent background.
    document.querySelectorAll('.dark-bg-note button').forEach((btn) => btn.addEventListener('click', () => {
      const isQR = this.currentGenerator?.id === 'qr-code';
      document.querySelector(isQR ? '#qr-preset-grid .qr-preset-chip' : '#barcode-preset-grid .barcode-preset-chip').click();
      (isQR ? this.dom.ctrlDotsColor : this.dom.ctrlBarcodeColor).focus({ preventScroll: true }); // the pressed button is about to go
    }));

    this.dom.ctrlBarcodeColor?.addEventListener('input', (e) => {
      this.barcodeOptions.barColor = e.target.value;
      showControlValue('barcodeColor', e.target.value);
      this.markPreset(this.dom.barcodePresetGrid, null);
      this.scheduleRender();
    });

    this.dom.ctrlBarcodeBgColor?.addEventListener('input', (e) => {
      this.barcodeOptions.bgColor = e.target.value;
      showControlValue('barcodeBgColor', e.target.value);
      this.markPreset(this.dom.barcodePresetGrid, null);
      this.scheduleRender();
    });

    this.dom.ctrlBarcodeTextMatch?.addEventListener('change', (e) => {
      this.setTextMatch(e.target.checked);
      if (!e.target.checked) { // start from the bars, so the numbers never vanish into the background
        this.barcodeOptions.textColor = this.barcodeOptions.barColor;
        if (this.dom.ctrlBarcodeTextColor) this.dom.ctrlBarcodeTextColor.value = this.barcodeOptions.barColor;
        showControlValue('barcodeTextColor', this.barcodeOptions.barColor);
      }
      this.markPreset(this.dom.barcodePresetGrid, null);
      this.scheduleRender();
    });

    this.dom.ctrlBarcodeTextColor?.addEventListener('input', (e) => {
      this.barcodeOptions.textColor = e.target.value;
      showControlValue('barcodeTextColor', e.target.value);
      this.markPreset(this.dom.barcodePresetGrid, null);
      this.scheduleRender();
    });

    this.dom.ctrlBarcodeTransparentBg?.addEventListener('change', (e) => {
      this.barcodeOptions.transparentBg = e.target.checked;
      this.markPreset(this.dom.barcodePresetGrid, null);
      if (e.target.checked) {
        this.dom.previewStage?.classList.add('checkerboard-active');
      } else {
        this.dom.previewStage?.classList.remove('checkerboard-active');
      }
      this.scheduleRender();
    });

    // Preset palette buttons
    this.dom.barcodePresetGrid?.querySelectorAll('.barcode-preset-chip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const bar = e.currentTarget.dataset.bar;
        const bg = e.currentTarget.dataset.bg;
        if (!bar || !bg) return;

        this.barcodeOptions.barColor = bar;
        if (this.dom.ctrlBarcodeColor) this.dom.ctrlBarcodeColor.value = bar;
        showControlValue('barcodeColor', bar);
        this.setTextMatch(true); // a ready-made set colours the numbers too

        if (bg === 'transparent') {
          this.barcodeOptions.transparentBg = true;
          if (this.dom.ctrlBarcodeTransparentBg) this.dom.ctrlBarcodeTransparentBg.checked = true;
          this.dom.previewStage?.classList.add('checkerboard-active');
        } else {
          this.barcodeOptions.transparentBg = false;
          this.barcodeOptions.bgColor = bg;
          if (this.dom.ctrlBarcodeTransparentBg) this.dom.ctrlBarcodeTransparentBg.checked = false;
          if (this.dom.ctrlBarcodeBgColor) this.dom.ctrlBarcodeBgColor.value = bg;
          showControlValue('barcodeBgColor', bg);
        }

        this.markPreset(this.dom.barcodePresetGrid, e.currentTarget);

        this.scheduleRender();
      });
    });
  }

  /** Numbers in the colour of the bars, or in their own colour. */
  setTextMatch(match) {
    this.barcodeOptions.textMatch = match;
    if (this.dom.ctrlBarcodeTextMatch) this.dom.ctrlBarcodeTextMatch.checked = match;
    if (this.dom.barcodeTextColorRow) this.dom.barcodeTextColorRow.hidden = match;
  }

  /** Mark the colour set in use; null when the visitor has moved away from it. */
  markPreset(grid, chosen) {
    grid?.querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('active', btn === chosen);
      btn.setAttribute('aria-pressed', String(btn === chosen));
    });
  }

  /* --- "Use my last look" and "Start again" (UCM-UX-01) --- */
  bindSavedLook() {
    const setLogo = (url, presetId) => {
      this.activeLogoDataUrl = url;
      this.activeLogoPresetId = presetId;
      if (url) this.showLogoPreview(url);
      else this.clearLogo({ quiet: true });
      this.dom.presetIconsGrid?.querySelectorAll('.preset-icon-chip').forEach((c) => c.classList.toggle('active', c.dataset.presetId === presetId));
    };
    const setErrorCorrection = (level) => {
      this.qrOptions.errorCorrectionLevel = level;
      if (this.dom.ctrlErrorCorrectionLevel) this.dom.ctrlErrorCorrectionLevel.value = level;
      this.syncEccControlLock(); // a logo keeps it on High
    };
    const isQR = () => this.currentGenerator?.id === 'qr-code';

    this.savedLook = mountSavedLook({
      kind: () => (isQR() ? 'qr' : 'barcode'),
      takeRest: () => ({
        options: { ...this.currentOptions },
        logo: this.activeLogoDataUrl,
        logoPreset: this.activeLogoPresetId,
        errorCorrection: this.qrOptions.errorCorrectionLevel,
      }),
      putRest: (rest) => {
        if (isQR()) {
          setLogo(rest.logo, rest.logoPreset);
          setErrorCorrection(rest.errorCorrection);
        } else {
          this.currentOptions = { ...rest.options };
          this.renderDynamicControls(this.currentGenerator);
        }
        this.scheduleRender();
      },
      resetRest: () => {
        if (isQR()) {
          setLogo('', 'none');
          setErrorCorrection('M');
        } else {
          (this.currentGenerator.controls || []).filter((c) => !['text', 'isbn-price'].includes(c.type)).forEach((c) => { this.currentOptions[c.id] = c.default; });
          this.renderDynamicControls(this.currentGenerator);
        }
        this.scheduleRender();
      },
    });
  }

  /* --- QR colour sets (UCM-UX-01) --- */
  bindQrPresetEvents() {
    const grid = document.getElementById('qr-preset-grid');
    if (!grid) return;
    const colours = [this.dom.ctrlDotsColor, this.dom.ctrlCornerColor, this.dom.ctrlCornerDotColor, this.dom.ctrlBackgroundColor];
    const switches = [this.dom.ctrlGradientEnabled, this.dom.ctrlTransparentBg];
    colours.forEach((el) => el?.addEventListener('input', () => this.markPreset(grid, null)));
    switches.forEach((el) => el?.addEventListener('change', () => this.markPreset(grid, null)));

    grid.querySelectorAll('.qr-preset-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        // Move the real controls, so their own handlers change the settings.
        colours.forEach((el) => {
          el.value = el === this.dom.ctrlBackgroundColor ? btn.dataset.back : btn.dataset.code;
          el.dispatchEvent(new Event('input', { bubbles: true }));
        });
        switches.filter((el) => el.checked).forEach((el) => {
          el.checked = false;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        });
        this.markPreset(grid, btn);
      });
    });
  }

  /* --- Universal Image Corner Radius Controls & Presets --- */
  bindCornerRadiusEvents() {
    const setCornerRadius = (radius, syncSlider = true) => {
      this.cornerRadius = parseInt(radius, 10) || 0;
      if (syncSlider && this.dom.ctrlCornerRadius) {
        this.dom.ctrlCornerRadius.value = this.cornerRadius;
      }
      showControlValue('cornerRadius', `${this.cornerRadius}px`);

      // Sync active state on preset buttons
      this.dom.cornerPresetRow?.querySelectorAll('.corner-preset-btn').forEach(btn => {
        const btnR = parseInt(btn.dataset.radius, 10);
        btn.classList.toggle('active', btnR === this.cornerRadius);
      });

      // Immediate visual feedback on preview elements
      if (this.dom.qrStyledContainer) {
        this.dom.qrStyledContainer.style.overflow = 'visible';
        const qrCanvas = this.dom.qrStyledContainer.querySelector('canvas');
        if (qrCanvas) {
          setCanvasCssRadius(qrCanvas, this.cornerRadius);
        }
      }
      if (this.dom.previewCanvas) {
        setCanvasCssRadius(this.dom.previewCanvas, this.cornerRadius);
      }

      this.scheduleRender();
    };

    this.dom.ctrlCornerRadius?.addEventListener('input', (e) => {
      setCornerRadius(e.target.value, false);
    });

    this.dom.cornerPresetRow?.querySelectorAll('.corner-preset-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const r = e.currentTarget.dataset.radius;
        if (r !== undefined) {
          setCornerRadius(r, true);
        }
      });
    });
  }

  /* --- Laser Scan Beam Animation --- */
  bindLaserFxEvents() {
    this.updateLaserButtonState();

    this.dom.btnToggleLaser?.addEventListener('click', () => {
      this.laserFxEnabled = !this.laserFxEnabled;
      try {
        localStorage.setItem('ucm_laser_fx', this.laserFxEnabled ? 'true' : 'false');
      } catch (e) {}

      this.updateLaserButtonState();

      if (this.laserFxEnabled) {
        this.triggerLaserSweep();
        this.showToast('Scan FX on.');
      } else {
        if (this.dom.laserScanBeam) {
          this.dom.laserScanBeam.classList.remove('active', 'scanning');
        }
        this.showToast('Scan FX off.');
      }
    });
  }

  updateLaserButtonState() {
    if (!this.dom.btnToggleLaser) return;
    this.dom.btnToggleLaser.classList.toggle('active', this.laserFxEnabled);
    this.dom.btnToggleLaser.setAttribute('aria-pressed', this.laserFxEnabled ? 'true' : 'false');
    this.dom.btnToggleLaser.title = this.laserFxEnabled 
      ? 'Scan FX, the moving red line over the preview: on' 
      : 'Scan FX, the moving red line over the preview: off';

    const statusTag = this.dom.btnToggleLaser.querySelector('#laser-status-text') || this.dom.btnToggleLaser.querySelector('.laser-status-tag');
    if (statusTag) {
      statusTag.textContent = this.laserFxEnabled ? 'on' : 'off';
      statusTag.classList.toggle('status-on', this.laserFxEnabled);
      statusTag.classList.toggle('status-off', !this.laserFxEnabled);
    }
  }

  triggerLaserSweep() {
    if (!this.laserFxEnabled || !this.dom.laserScanBeam) return;
    this.dom.laserScanBeam.classList.remove('active', 'scanning');
    // Force reflow to retrigger animation
    void this.dom.laserScanBeam.offsetWidth;
    this.dom.laserScanBeam.classList.add('active', 'scanning');
    setTimeout(() => {
      if (this.dom.laserScanBeam) {
        this.dom.laserScanBeam.classList.remove('active', 'scanning');
      }
    }, 1100);
  }

  /* --- Colour contrast readout --- */
  updateScanabilityMeter(isQR) {
    if (!this.dom.specScanability) return;

    let barHex = '#0f1117';
    let bgHex = '#ffffff';

    if (isQR) {
      barHex = this.qrOptions.dotsColor || '#0f1117';
      bgHex = this.qrOptions.transparentBg ? '#ffffff' : (this.qrOptions.backgroundColor || '#ffffff');
    } else {
      barHex = this.barcodeOptions.barColor || '#0f1117';
      bgHex = this.barcodeOptions.transparentBg ? '#ffffff' : (this.barcodeOptions.bgColor || '#ffffff');
    }

    const getLuminance = (hex) => {
      if (!hex || hex === 'transparent') return 1;
      const clean = hex.replace('#', '');
      if (clean.length < 6) return 0;
      const r = parseInt(clean.substring(0, 2), 16) / 255;
      const g = parseInt(clean.substring(2, 4), 16) / 255;
      const b = parseInt(clean.substring(4, 6), 16) / 255;
      const toLinear = c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
      return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    };

    const l1 = getLuminance(barHex);
    const l2 = getLuminance(bgHex);
    const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const ratio = contrast(l1, l2);

    if (this.dom.barcodeTextWarning) {
      this.dom.barcodeTextWarning.hidden = isQR || this.barcodeOptions.textMatch
        || contrast(getLuminance(this.barcodeOptions.textColor), l2) >= 4.5;
    }

    // Colour contrast between bars and background (not a print-quality grade, which needs a verifier).
    let badgeClass = 'grade-a';
    let gradeLabel;
    if (ratio >= 7.0) {
      badgeClass = 'grade-a';
      gradeLabel = `${ratio.toFixed(1)}:1 (high)`;
    } else if (ratio >= 4.5) {
      badgeClass = 'grade-b';
      gradeLabel = `${ratio.toFixed(1)}:1 (medium)`;
    } else {
      badgeClass = 'grade-d';
      gradeLabel = `${ratio.toFixed(1)}:1 (low, may not scan)`;
    }

    // Light bars on a dark background (inverted) fail on many scanners, and PDF417 in
    // particular, even at high contrast. Warn instead of implying high contrast is enough.
    const inverted = l1 > l2;
    // The same next to the colour pickers. A light code without a background is meant for a dark page or box.
    const noBackground = isQR ? this.qrOptions.transparentBg : this.barcodeOptions.transparentBg;
    document.querySelectorAll('.dark-bg-note').forEach((el) => { el.hidden = !(inverted || (noBackground && l1 > 0.4)); });
    this.dom.specScanability.innerHTML = `<span class="scanability-badge ${inverted ? 'grade-d' : badgeClass}">${gradeLabel}</span>` +
      (inverted ? `<span class="scanability-badge grade-d scanability-inverted" style="margin-left:0.4rem;">⚠ Inverted colours: many scanners can't read light bars on a dark background</span>` : '');
  }

  /* --- Quick Recall Recent Codes History --- */

  // Save once the input has been stable for a moment, so typing "HELLO" doesn't store
  // "H", "HE", "HEL"... as separate entries.
  scheduleHistorySave(generator, payload) {
    clearTimeout(this.historyTimer);
    this.historyTimer = setTimeout(() => this.saveToHistory(generator, payload), 1200);
  }

  saveToHistory(generator, payload) {
    if (!generator || !payload) return;
    try {
      const MAX_ITEMS = 6;
      let history = JSON.parse(localStorage.getItem('ucm_recent_history') || '[]');
      
      // Deduplicate: remove existing entry with same gen and payload
      history = history.filter(item => !(item.generatorId === generator.id && item.payload === payload));
      
      // Prepend current
      history.unshift({
        generatorId: generator.id,
        name: generator.name,
        payload: payload,
        timestamp: Date.now()
      });

      if (history.length > MAX_ITEMS) {
        history = history.slice(0, MAX_ITEMS);
      }

      localStorage.setItem('ucm_recent_history', JSON.stringify(history));
      this.renderHistoryChips();
    } catch (e) {
      // LocalStorage errors ignored (incognito, quota, etc.)
    }
  }

  renderHistoryChips() {
    if (!this.dom.recentHistoryContainer || !this.dom.recentChipsList) return;
    try {
      const history = JSON.parse(localStorage.getItem('ucm_recent_history') || '[]');
      if (!Array.isArray(history) || !history.length) {
        this.dom.recentHistoryContainer.style.display = 'none';
        return;
      }

      // Payloads come from user input, links (?data=) and localStorage: build the chips
      // with textContent only, never as HTML.
      this.dom.recentChipsList.replaceChildren();
      history.forEach(item => {
        const gen = getGenerator(item && item.generatorId);
        if (!gen || typeof item.payload !== 'string') return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'recent-chip';

        const badge = document.createElement('span');
        badge.className = 'recent-chip-badge';
        badge.textContent = gen.name;

        const text = document.createElement('span');
        text.className = 'recent-chip-text';
        text.textContent = item.payload.length > 20 ? item.payload.slice(0, 18) + '…' : item.payload;

        btn.append(badge, text);
        btn.addEventListener('click', () => this.loadHistoryItem(gen.id, item.payload));
        this.dom.recentChipsList.appendChild(btn);
      });
      this.dom.recentHistoryContainer.style.display = this.dom.recentChipsList.children.length ? 'flex' : 'none'; // flex: the clear button stays on the same row

      if (this.dom.btnClearHistory && !this.dom.btnClearHistory.dataset.bound) {
        this.dom.btnClearHistory.dataset.bound = 'true';
        this.dom.btnClearHistory.addEventListener('click', () => {
          clearTimeout(this.historyTimer); // a save still pending from the last redraw would bring the list back
          localStorage.removeItem('ucm_recent_history');
          this.renderHistoryChips();
          this.showToast('Recent history cleared.');
        });
      }
    } catch (e) {
      this.dom.recentHistoryContainer.style.display = 'none';
    }
  }

  /**
   * Text decoded on the Scanner page (barcode-scanner.html) arrives through sessionStorage,
   * never in the URL, so it can't reach server logs or analytics. It is read once, then removed.
   */
  applyScannerHandoff() {
    let data = null;
    try {
      data = JSON.parse(sessionStorage.getItem('ucm_scan_handoff') || 'null');
      sessionStorage.removeItem('ucm_scan_handoff');
    } catch {
      return;
    }
    if (!data || typeof data.text !== 'string' || !getGenerator(data.generatorId)) return;
    if (!(Date.now() - data.at < 10 * 60 * 1000)) return; // ignore stale hand-offs

    const text = data.text.slice(0, 4000);
    this.selectGenerator(data.generatorId);
    if (data.generatorId === 'qr-code') {
      this.selectWizard('text');
      const field = this.dom.wizardFormContainer?.querySelector('.wizard-input[data-field="text"]');
      if (field) field.value = text;
    } else if (this.dom.payloadInput) {
      this.dom.payloadInput.value = text;
    }
    this.scheduleRender();
  }

  loadHistoryItem(generatorId, payload) {
    const gen = getGenerator(generatorId);
    if (!gen) return;

    this.selectGenerator(generatorId);

    if (gen.id === 'qr-code') {
      const urlInput = this.dom.wizardFormContainer?.querySelector('.wizard-input[data-field="url"]');
      if (urlInput) {
        urlInput.value = payload;
      }
    } else {
      if (this.dom.payloadInput) {
        this.dom.payloadInput.value = payload;
      }
    }

    this.scheduleRender();
    this.showToast(`Restored ${gen.name}: ${payload.slice(0, 24)}...`);
  }

  /* --- Checksum Auto-Calculation --- */
  calculateChecksum() {
    if (!this.currentGenerator) return;
    const inputVal = (this.dom.payloadInput.value || '').trim();

    if (this.currentGenerator.id === 'ean-13') {
      const cleanDigits = inputVal.replace(/\D/g, '').slice(0, 12);
      if (cleanDigits.length === 12) {
        const validCode = computeEan13(cleanDigits);
        const checkDigit = validCode.slice(-1);
        this.dom.payloadInput.value = validCode;
        this.scheduleRender();
        this.showToast(`Mod-10 Check Digit '${checkDigit}' appended!`);
      } else {
        this.showToast('Enter exactly 12 digits to auto-calculate the 13th digit.', true);
      }
    } else if (this.currentGenerator.id === 'upc-a') {
      const cleanDigits = inputVal.replace(/\D/g, '').slice(0, 11);
      if (cleanDigits.length === 11) {
        const validCode = computeUpcA(cleanDigits);
        const checkDigit = validCode.slice(-1);
        this.dom.payloadInput.value = validCode;
        this.scheduleRender();
        this.showToast(`UPC-A Check Digit '${checkDigit}' appended!`);
      } else {
        this.showToast('Enter exactly 11 digits to auto-calculate UPC-A.', true);
      }
    } else if (this.currentGenerator.id === 'itf-14') {
      const cleanDigits = inputVal.replace(/\D/g, '').slice(0, 13);
      if (cleanDigits.length === 13) {
        const check = calculateMod10(cleanDigits);
        this.dom.payloadInput.value = cleanDigits + check;
        this.scheduleRender();
        this.showToast(`ITF-14 Check Digit '${check}' appended!`);
      } else {
        this.showToast('Enter exactly 13 digits to auto-calculate ITF-14.', true);
      }
    }
  }

  /* --- Export Handlers --- */
  async downloadSvg() {
    try {
      const isQR = this.currentGenerator.id === 'qr-code';
      const payload = isQR ? this.getWizardPayload() : this.dom.payloadInput.value;

      await exportVectorSvg({
        generator: this.currentGenerator,
        payload,
        options: this.getCompiledRenderOptions(isQR),
        logoDataUrl: isQR ? this.activeLogoDataUrl : ''
      });
      this.showToast('Vector SVG exported successfully!');
    } catch (err) {
      this.showToast(loadFailureMessage(err) || `SVG export failed: ${err.message}`, true);
    }
  }

  async downloadEps() {
    try {
      await exportVectorEps({
        generator: this.currentGenerator,
        payload: this.dom.payloadInput.value,
        options: this.getCompiledRenderOptions(false)
      });
      this.showToast('Vector EPS exported successfully!');
    } catch (err) {
      this.showToast(loadFailureMessage(err) || `EPS export failed: ${err.message}`, true);
    }
  }

  async downloadPng() {
    try {
      const scale = parseInt(this.dom.scaleFactorSelect.value, 10) || 2;
      const isQR = this.currentGenerator.id === 'qr-code';
      const payload = isQR ? this.getWizardPayload() : this.dom.payloadInput.value;

      await exportHighResPng({
        generator: this.currentGenerator,
        payload,
        options: this.getCompiledRenderOptions(isQR),
        scaleFactor: scale,
        logoDataUrl: isQR ? this.activeLogoDataUrl : ''
      });
      this.showToast(`High-Res PNG (${scale}x) exported!`);
    } catch (err) {
      this.showToast(loadFailureMessage(err) || `PNG export failed: ${err.message}`, true);
    }
  }

  async copyClipboard() {
    try {
      const res = await copyImageToClipboard({
        generator: this.currentGenerator,
        previewCanvas: this.dom.previewCanvas,
        qrStyledContainer: this.dom.qrStyledContainer,
        cornerRadius: this.cornerRadius || 0
      });
      if (res) {
        if (this.dom.btnCopyClipboard) {
          const originalHtml = this.dom.btnCopyClipboard.innerHTML;
          this.dom.btnCopyClipboard.classList.add('copied-success');
          this.dom.btnCopyClipboard.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> <span>Copied!</span>`;
          setTimeout(() => {
            if (this.dom.btnCopyClipboard) {
              this.dom.btnCopyClipboard.classList.remove('copied-success');
              this.dom.btnCopyClipboard.innerHTML = originalHtml;
            }
          }, 1800);
        }
        this.showToast('Image copied to clipboard!');
      }
    } catch (err) {
      this.showToast(loadFailureMessage(err) || `Clipboard copy failed: ${err.message}`, true);
    }
  }

  /* --- Check it scans (UCM-IDEAS-02 Release B) --- */
  bindScanCheck() {
    if (!this.dom.btnCheckScan || !this.dom.scanCheckOutput) return;
    this.resetScanCheck = mountScanCheck({
      button: this.dom.btnCheckScan,
      output: this.dom.scanCheckOutput,
      getSubject: () => {
        const r = this.lastRender;
        if (!r) return null;
        const source = r.isQR ? this.dom.qrStyledContainer.querySelector('canvas') : this.dom.previewCanvas;
        return source ? { source, generatorId: r.generatorId, payload: r.payload } : null;
      }
    });
  }

  /** Check it scans is offered only for a valid code that drew; the engine-loading wait also disables it. */
  setScanCheckReady(ready) {
    const btn = this.dom.btnCheckScan;
    if (!btn || btn.dataset.waiting === 'true') return;
    btn.disabled = !ready;
  }

  /* --- Avery PDF Modal --- */
  bindPdfModalEvents() {
    this.dom.btnOpenPdfModal?.addEventListener('click', () => {
      this.dom.pdfModal.classList.add('open');
    });
    this.dom.btnClosePdfModal?.addEventListener('click', () => {
      this.dom.pdfModal.classList.remove('open');
    });
    this.dom.btnCancelPdf?.addEventListener('click', () => {
      this.dom.pdfModal.classList.remove('open');
    });
    this.dom.pdfQuantityInput?.addEventListener('input', (e) => {
      if (this.dom.valPdfQuantity) this.dom.valPdfQuantity.textContent = e.target.value;
    });
    this.dom.btnGeneratePdf?.addEventListener('click', () => this.runBusy(this.dom.btnGeneratePdf, 'Preparing PDF…', () => this.generatePdf()));
  }

  async generatePdf() {
    try {
      const templateId = this.dom.pdfTemplateSelect.value || 'avery-5160';
      const quantity = parseInt(this.dom.pdfQuantityInput.value, 10) || 30;
      const title = this.dom.pdfSheetTitle.value || 'Universal Code Maker Label Sheet';
      const isQR = this.currentGenerator.id === 'qr-code';
      const payload = isQR ? this.getWizardPayload() : (this.dom.payloadInput.value || 'SAMPLE');
      const showCaption = Boolean(this.dom.pdfShowCaption?.checked);

      await generatePdfLabelSheet({
        generator: this.currentGenerator,
        payload,
        options: this.getCompiledRenderOptions(this.currentGenerator.id === 'qr-code'),
        logoDataUrl: this.activeLogoDataUrl,
        templateId,
        quantity,
        sheetTitle: title,
        showCaption,
        caption: isQR ? 'Universal Code Maker' : payload
      });

      this.dom.pdfModal.classList.remove('open');
      this.showToast('Label Sheet PDF generated!');
    } catch (err) {
      this.showToast(loadFailureMessage(err) || `PDF generation failed: ${err.message}`, true);
    }
  }

  /* --- Physical Label Maker Studio --- */
  bindLabelMakerEvents() {
    this.dom.btnOpenLabelModal?.addEventListener('click', () => {
      try { this.openLabelMakerModal(); } catch (err) { this.showToast(err.message, true); }
    });

    this.dom.btnCloseLabelModal?.addEventListener('click', () => {
      this.dom.labelModal.classList.remove('open');
    });

    this.dom.btnCloseLabelModalFooter?.addEventListener('click', () => {
      this.dom.labelModal.classList.remove('open');
    });

    // Preset selector change
    this.dom.labelPresetSelect?.addEventListener('change', (e) => {
      this.labelState.presetId = e.target.value;
      const preset = LABEL_PRESETS[e.target.value] || LABEL_PRESETS['retail-225-125'];
      if (preset.defaultLayout) {
        this.labelState.layoutId = preset.defaultLayout;
        if (this.dom.labelLayoutPicker) {
          this.dom.labelLayoutPicker.querySelectorAll('.label-layout-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.layout === preset.defaultLayout);
          });
        }
      }
      if (preset.category === 'fba') {
        // The FNSKU line is the barcode's own value (renderLabelPreview); the name must be the real product's.
        if (this.dom.labelFieldTitle && this.dom.labelFieldTitle.value === this.currentGenerator.name) {
          this.dom.labelFieldTitle.value = '';
        }
        if (this.dom.labelFieldFootnote) {
          this.dom.labelFieldFootnote.value = 'New';
        }
      }
      if (this.dom.labelDimensionBadge) {
        const sheet = AVERY_TEMPLATES[preset.averyTemplateId];
        const catLabel = preset.category === 'thermal' ? 'Thermal Roll'
          : preset.id === 'amazon-fnsku-5160' ? '30 per sheet / Roll'
          : sheet ? `${sheet.perSheet} per sheet` : 'Sheet';
        const inch = (v) => Number(v.toFixed(3));
        this.dom.labelDimensionBadge.textContent = `${inch(preset.widthIn)}" × ${inch(preset.heightIn)}" • ${preset.widthMm}mm × ${preset.heightMm}mm (${catLabel})`;
      }
      this.renderLabelPreview();
    });

    // Layout switcher buttons
    this.dom.labelLayoutPicker?.querySelectorAll('.label-layout-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const layoutId = e.currentTarget.dataset.layout;
        if (!layoutId) return;
        this.dom.labelLayoutPicker.querySelectorAll('.label-layout-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.labelState.layoutId = layoutId;
        this.renderLabelPreview();
      });
    });

    // Reactive input fields
    const inputs = [
      this.dom.labelFieldTitle,
      this.dom.labelFieldCurrency,
      this.dom.labelFieldPrice,
      this.dom.labelFieldSku,
      this.dom.labelFieldFootnote,
      this.dom.labelToggleCutline,
      this.dom.labelTogglePriceBold
    ];

    inputs.forEach((input) => {
      input?.addEventListener('input', () => this.renderLabelPreview());
      input?.addEventListener('change', () => this.renderLabelPreview());
    });
    // Amazon layout: the FNSKU field edits the barcode's payload, so the printed text and the bars can't differ
    // (Amazon counts a label that doesn't match the unit as "mislabeled"). Runs before the listeners above.
    this.dom.labelFieldSku?.addEventListener('input', (e) => {
      if (this.labelState.layoutId !== 'amazon-fba' || !this.dom.payloadInput) return;
      const value = this.dom.labelFieldSku.value.trim();
      if (value === this.dom.payloadInput.value.trim()) return;
      this.dom.payloadInput.value = value;
      this.dom.payloadInput.dispatchEvent(new Event('input', { bubbles: true }));
    }, { capture: true });

    this.dom.btnPreviewSheet?.addEventListener('click', () => {
      this.labelState.sheetView = !this.labelState.sheetView;
      this.syncLabelSheetView();
    });

    // Export: Browser Thermal Print
    this.dom.btnPrintThermal?.addEventListener('click', () => {
      printThermalRoll({
        canvas: this.dom.labelPreviewCanvas,
        presetId: this.labelState.presetId
      });
      this.showToast(this.labelSavedText('Thermal print dialog opened!'));
    });

    // Export: Single Vector PDF
    this.dom.btnExportLabelPdf?.addEventListener('click', () => this.runBusy(this.dom.btnExportLabelPdf, 'Preparing PDF…', async () => {
      try {
        await exportSingleLabelPdf({
          canvas: this.dom.labelPreviewCanvas,
          presetId: this.labelState.presetId
        });
        this.showToast(this.labelSavedText('Single Vector PDF generated!'));
      } catch (err) {
        this.showToast(loadFailureMessage(err) || `PDF generation failed: ${err.message}`, true);
      }
    }));

    // Export: 300 DPI PNG
    this.dom.btnExportLabelPng?.addEventListener('click', () => {
      try {
        exportLabelPng(this.dom.labelPreviewCanvas, `label-${this.labelState.presetId}-${Date.now()}.png`);
        this.showToast(this.labelSavedText('300 DPI PNG sticker exported!'));
      } catch (err) {
        this.showToast(loadFailureMessage(err) || `PNG export failed: ${err.message}`, true);
      }
    });

    // Export: Label Sheet PDF (one design repeated across the preset's sheet)
    this.dom.btnExportLabelSheet?.addEventListener('click', () => this.runBusy(this.dom.btnExportLabelSheet, 'Preparing PDF…', async () => {
      try {
        const res = await exportLabelSheetPdf({
          canvas: this.dom.labelPreviewCanvas,
          presetId: this.labelState.presetId
        });
        this.showToast(this.labelSavedText(`Sheet PDF ready: ${res.count} labels. Print at Actual size / 100%.`));
      } catch (err) {
        this.showToast(loadFailureMessage(err) || `Avery sheet failed: ${err.message}`, true);
      }
    }));
  }

  /** QR, Aztec and square Data Matrix. A Data Matrix rectangle is laid out like a wide barcode. */
  isSquareCode() {
    return ['qr-code', 'aztec'].includes(this.currentGenerator.id)
      || (isDataMatrix(this.currentGenerator.id) && !isRectangularDataMatrix(this.currentOptions.symbolSize));
  }

  openLabelMakerModal() {
    const isQR = this.currentGenerator.id === 'qr-code';
    const payload = isQR ? this.getWizardPayload() : (this.dom.payloadInput?.value || 'PROD-998822');

    // Pre-populate SKU & Title
    if (this.dom.labelFieldSku) {
      this.dom.labelFieldSku.value = `SKU: ${payload.substring(0, 24)}`;
    }
    if (this.dom.labelFieldTitle) {
      if (isQR) {
        this.dom.labelFieldTitle.value = this.activeWizardId === 'wifi' ? 'Guest Wi-Fi Network Access' :
                                         this.activeWizardId === 'vcard' ? 'Scan Digital Contact Card' :
                                         this.activeWizardId === 'url' ? 'Scan to Visit Website' : 'Custom Digital QR Tag';
      } else {
        this.dom.labelFieldTitle.value = `${this.currentGenerator.name || 'Commercial Product'}`;
      }
    }

    // Default layout: square 2D = side-by-side, Amazon FBA = amazon-fba, 1D = vertical-stack
    let targetLayout = this.isSquareCode() ? 'side-by-side' : 'vertical-stack';
    if (LABEL_PRESETS[this.labelState.presetId]?.category === 'fba') {
      targetLayout = 'amazon-fba';
      // FNSKU line = the barcode's payload (renderLabelPreview); product name starts empty so it isn't
      // printed with a placeholder by mistake.
      if (this.dom.labelFieldTitle) {
        this.dom.labelFieldTitle.value = '';
      }
      if (this.dom.labelFieldFootnote) {
        this.dom.labelFieldFootnote.value = 'New';
      }
    }
    this.labelState.layoutId = targetLayout;

    if (this.dom.labelLayoutPicker) {
      this.dom.labelLayoutPicker.querySelectorAll('.label-layout-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.layout === targetLayout);
      });
    }

    this.dom.labelModal.classList.add('open');
    this.renderLabelPreview();
  }

  renderLabelPreview() {
    if (!this.dom.labelPreviewCanvas) return;

    const isQR = this.currentGenerator.id === 'qr-code';
    const isMatrix = this.currentGenerator.id === 'aztec' || isDataMatrix(this.currentGenerator.id);

    // Extract current code graphic
    let codeImg = null;
    if (isQR) {
      const qrCanvas = this.dom.qrStyledContainer?.querySelector('canvas');
      if (qrCanvas) {
        codeImg = qrCanvas;
      }
    } else if (!isMatrix) {
      // Linear codes get their own short, full-width render (see refreshLabelCode);
      // the tall on-screen preview shrank to ~0.7" on a 1" label and didn't scan.
      codeImg = this.labelCodeCanvas || null;
      this.refreshLabelCode();
      if (!codeImg && this.dom.previewCanvas && this.dom.previewCanvas.style.display !== 'none') {
        codeImg = this.dom.previewCanvas;
      }
    } else if (this.dom.previewCanvas && this.dom.previewCanvas.style.display !== 'none') {
      codeImg = this.dom.previewCanvas;
    }

    // Amazon layout: the FNSKU line is the value the drawn barcode encodes, never separate text.
    const isFba = this.labelState.layoutId === 'amazon-fba';
    const payloadNow = (this.dom.payloadInput?.value || '').trim();
    const codeText = codeImg === this.labelCodeCanvas && this.labelCodePayload != null ? this.labelCodePayload : payloadNow;
    this.syncLabelFieldsForLayout(isFba, payloadNow);

    const { shortened } = renderLabelToCanvas(this.dom.labelPreviewCanvas, {
      presetId: this.labelState.presetId,
      layoutId: this.labelState.layoutId,
      title: this.dom.labelFieldTitle?.value || '',
      currency: this.dom.labelFieldCurrency?.value || '$',
      price: this.dom.labelFieldPrice?.value || '',
      isPriceBold: Boolean(this.dom.labelTogglePriceBold?.checked),
      sku: this.dom.labelFieldSku?.value || '',
      footnote: this.dom.labelFieldFootnote?.value || '',
      showCutline: Boolean(this.dom.labelToggleCutline?.checked),
      showCodeText: true,
      codeImage: codeImg,
      isQr: isQR,
      codeText: isFba ? codeText : '',
      isSquare2D: this.isSquareCode()
    });
    if (this.dom.labelNameWarning) this.dom.labelNameWarning.hidden = !this.labelNameMissing();
    this.syncLabelFitWarning(shortened);
    this.syncLabelSheetView();
  }

  /** Says which fields were cut with "…" because they don't fit the label (UCM-LABEL-03). */
  syncLabelFitWarning(shortened) {
    this.labelTextCut = shortened.length > 0;
    const box = this.dom.labelFitWarning;
    if (!box) return;
    const fields = { title: this.dom.labelFieldTitle, price: this.dom.labelFieldPrice, sku: this.dom.labelFieldSku, footnote: this.dom.labelFieldFootnote };
    const names = shortened.map((key) => document.querySelector(`label[for="${fields[key]?.id}"]`)?.textContent.trim()).filter(Boolean);
    const text = names.length ? `Too long for this label, so it ends in "…": ${names.join(', ')}. Shorten the text or choose a bigger label.` : '';
    box.hidden = !text;
    if (box.textContent !== text) box.textContent = text;
  }

  labelNameMissing() {
    return this.labelState.layoutId === 'amazon-fba' && !(this.dom.labelFieldTitle?.value || '').trim();
  }

  /** The message after a label is saved or printed: also says when the Amazon label has no product name. */
  labelSavedText(text) {
    if (this.labelNameMissing()) text += ' The product name is blank.';
    if (this.labelTextCut) text += ' Some text was too long and is cut short.';
    return text;
  }

  /** One label, or the first page of the sheet ("Preview sheet"). Redrawn with every change to the label. */
  syncLabelSheetView() {
    const { labelSheetCanvas: sheet, labelPreviewCanvas: label, labelSheetNote: note, btnPreviewSheet: button } = this.dom;
    if (!sheet || !label || !note || !button) return;
    const hasSheet = Boolean(LABEL_PRESETS[this.labelState.presetId]?.averyTemplateId);
    const on = hasSheet && Boolean(this.labelState.sheetView);
    button.disabled = !hasSheet;
    const sheetButton = this.dom.btnExportLabelSheet;
    if (sheetButton && sheetButton.dataset.busy !== 'true') sheetButton.disabled = !hasSheet;
    sheet.hidden = !on;
    note.hidden = hasSheet && !on;
    label.hidden = on;
    sheet.parentElement.classList.toggle('is-sheet', on);
    // Only when it changes: leaving a field redraws the label mid-press, and Safari drops a press whose text was replaced.
    const buttonText = on ? 'Show one label' : 'Preview sheet';
    const words = button.querySelector('span');
    if (words.textContent !== buttonText) words.textContent = buttonText;
    if (!hasSheet) {
      const text = 'This label is too big for our label sheets. Use "Single PDF", or choose one of the sheet sizes.';
      if (note.textContent !== text) note.textContent = text;
      return;
    }
    if (!on) return;
    const { template, scale, fills } = renderLabelSheetPreview(sheet, label, this.labelState.presetId);
    const text = `First page: ${template.perSheet} labels on ${template.format === 'a4' ? 'A4' : 'US Letter'}. The grey lines show the label edges and don't print.`
      + (fills ? '' : ` This label size has no sheet of its own, so it is centred on ${template.name}${scale < 0.995 ? ` and printed at ${Math.round(scale * 100)}% of its size` : ''}.`);
    if (note.textContent !== text) note.textContent = text;
  }

  /** Field captions for the Amazon layout (product name, FNSKU, condition) vs the general ones. */
  syncLabelFieldsForLayout(isFba, payload) {
    if (!this.labelFieldDefaults) {
      const caption = (el) => (el ? document.querySelector(`label[for="${el.id}"]`) : null);
      this.labelFieldDefaults = [
        [this.dom.labelFieldTitle, 'Product name', 'e.g. Steel bottle, 1 litre'],
        [this.dom.labelFieldSku, 'FNSKU (also sets the barcode)', 'e.g. X00…'],
        [this.dom.labelFieldFootnote, 'Condition', 'e.g. New']
      ].filter(([el]) => el).map(([el, fbaCaption, fbaPlaceholder]) => ({
        el, captionEl: caption(el), caption: caption(el)?.textContent, placeholder: el.placeholder, fbaCaption, fbaPlaceholder
      }));
    }
    for (const f of this.labelFieldDefaults) {
      if (f.captionEl) f.captionEl.textContent = isFba ? f.fbaCaption : f.caption;
      f.el.placeholder = isFba ? f.fbaPlaceholder : f.placeholder;
    }
    if (isFba && this.dom.labelFieldSku && document.activeElement !== this.dom.labelFieldSku && this.dom.labelFieldSku.value !== payload) {
      this.dom.labelFieldSku.value = payload;
    }
  }

  /**
   * Renders the current linear barcode (1D / PDF417) for label use: short bars and a
   * high module scale so it can fill the label width and stay scannable. Cached by
   * content; re-renders the label preview when a new one is ready.
   */
  async refreshLabelCode() {
    const gen = this.currentGenerator;
    const payload = (this.dom.payloadInput?.value || '').trim();
    const options = {
      ...this.getCompiledRenderOptions(false),
      scale: 4,
      height: 12,
      padding: 10, // built-in quiet zone (~10 modules) so the bars never touch the label edge
      cornerRadius: 0,
      // FBA labels print the FNSKU text themselves; don't draw it twice.
      includetext: this.labelState.layoutId === 'amazon-fba' ? false : this.currentOptions.includetext !== false
    };
    const key = JSON.stringify([gen?.id, payload, options]);
    if (key === this.labelCodeKey) return;
    this.labelCodeKey = key;

    const canvas = document.createElement('canvas');
    try {
      await engine.render(gen, payload, options, { canvas });
    } catch {
      if (this.labelCodeKey === key) { this.labelCodeCanvas = null; this.labelCodePayload = null; }
      return;
    }
    if (this.labelCodeKey !== key) return; // a newer request superseded this one
    this.labelCodeCanvas = canvas;
    this.labelCodePayload = payload;
    this.renderLabelPreview();
  }

  /* --- Popular Formats Quick-Launch Strip --- */
  bindQuickLaunchEvents() {
    const quickButtons = document.querySelectorAll('.v2-quick-btn');
    if (!quickButtons.length) return;

    quickButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        // If middle-click or user holds Cmd/Ctrl/Shift, let browser open link in new tab normally
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();

        const symbology = btn.dataset.symbology;
        const wizard = btn.dataset.wizard;
        const isFnsku = btn.dataset.fnsku === 'true';
        const preset = btn.dataset.preset;

        // 1. Activate symbology
        if (symbology) {
          this.selectGenerator(symbology);
        }

        // 2. Activate QR Wizard if applicable
        if (wizard && symbology === 'qr-code') {
          this.selectWizard(wizard);
        }

        // 3. Amazon FBA Special Handling
        if (isFnsku) {
          if (this.dom.payloadInput && !/^X00[0-9A-Z]{7}$/i.test(this.dom.payloadInput.value.trim())) {
            this.dom.payloadInput.value = '';
            this.scheduleRender();
          }
          if (preset && this.dom.labelPresetSelect) {
            this.labelState.presetId = preset;
            this.dom.labelPresetSelect.value = preset;
            this.dom.labelPresetSelect.dispatchEvent(new Event('change'));
          }
        }

        // 4. Presets that promise a tool open it (owner 2026-11-29)
        const action = btn.dataset.action;
        if (action === 'bulk') {
          this.dom.btnOpenBatchModal?.click();
        } else if (action === 'avery-5160' && this.dom.pdfModal) {
          if (this.dom.pdfTemplateSelect?.querySelector('option[value="avery-5160"]')) {
            this.dom.pdfTemplateSelect.value = 'avery-5160';
            this.dom.pdfTemplateSelect.dispatchEvent(new Event('change'));
          }
          this.dom.pdfModal.classList.add('open');
        }

        // 5. Selected state, for eyes and screen readers
        quickButtons.forEach((b) => { b.classList.remove('active'); b.removeAttribute('aria-current'); });
        btn.classList.add('active');
        btn.setAttribute('aria-current', 'true');
        if (action) return; // a dialog opened; no scroll

        // 6. Smooth scroll down to workbench studio
        const studioEl = document.getElementById('studio');
        if (studioEl) {
          const navOffset = 70;
          const pos = studioEl.getBoundingClientRect().top + window.pageYOffset - navOffset;
          window.scrollTo({
            top: pos,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  /* --- Batch Modal & Sequence Generator --- */
  bindBatchModalEvents() {
    this.dom.btnOpenBatchModal?.addEventListener('click', () => this.openBatchModal());
    this.dom.btnCloseBatchModal?.addEventListener('click', () => {
      this.dom.batchModal.classList.remove('open');
    });
    this.dom.btnCancelBatch?.addEventListener('click', () => {
      this.dom.batchModal.classList.remove('open');
    });

    // Batch Tabs
    this.dom.tabBatchSeq?.addEventListener('click', () => this.setBatchMode('seq'));
    this.dom.tabBatchCsv?.addEventListener('click', () => this.setBatchMode('csv'));

    // Sequence Inputs Live Update
    [this.dom.batchLead, this.dom.batchPrefix, this.dom.batchStart, this.dom.batchCount, this.dom.batchPad, this.dom.batchSuffix].forEach(input => {
      input?.addEventListener('input', () => this.updateBatchSeqPreview());
    });

    // CSV Lines Counter (says so when lines are over the limit, instead of cutting silently)
    this.dom.batchCsvInput?.addEventListener('input', () => {
      this.refreshBatchCsv();
      this.showBatchMessage('');
    });

    // UCM-BATCH-02: header row, column choice and a CSV file read in the browser (never uploaded).
    this.dom.batchCsvHeader?.addEventListener('change', () => {
      (this.batchCsvState ||= {}).headerSetByUser = true;
      this.batchCsvState.columnsKey = null; // names changed: pick the default column again
      this.refreshBatchCsv();
    });
    this.dom.batchCsvColumn?.addEventListener('change', () => {
      (this.batchCsvState ||= {}).columnSetByUser = true;
      this.refreshBatchCsv();
    });
    this.dom.btnBatchCsvOpen?.addEventListener('click', () => this.dom.batchCsvFile?.click());
    this.dom.batchCsvFile?.addEventListener('change', () => {
      const file = this.dom.batchCsvFile.files?.[0];
      this.dom.batchCsvFile.value = '';
      if (file) this.openBatchCsvFile(file);
    });

    this.dom.batchFormatSelect?.addEventListener('change', () => this.updateBatchFormatUi());

    this.dom.btnGenerateBatch?.addEventListener('click', () => this.runBusy(this.dom.btnGenerateBatch,
      this.dom.batchFormatSelect?.value === 'avery-pdf' ? 'Preparing PDF…' : 'Preparing ZIP…', () => this.generateBatch()));
  }

  /** The codes the running-number tab makes for the chosen code type: {values, error}. */
  readBatchSequence() {
    const number = (input, fallback) => {
      const n = parseInt(input?.value, 10);
      return Number.isNaN(n) ? fallback : Math.max(0, n);
    };
    const start = number(this.dom.batchStart, 1);
    const count = Math.min(100, Math.max(1, number(this.dom.batchCount, 10)));
    if (this.currentGenerator?.batch?.digits) {
      return generateDigitSequence(this.currentGenerator, { lead: this.dom.batchLead?.value, start, count });
    }
    const prefix = this.dom.batchPrefix?.value || '';
    const suffix = this.dom.batchSuffix?.value || '';
    const values = generateSequenceList({ prefix, start, count, padLength: number(this.dom.batchPad, 3), suffix });
    const { batch, schema } = this.currentGenerator || {};
    return { values, error: (batch?.prefix && schema.validate?.(values[0])) || '' };
  }

  updateBatchSeqPreview() {
    if (!this.dom.batchSeqPreview) return;
    const { values, error } = this.readBatchSequence();
    const total = `(${values.length} code${values.length === 1 ? '' : 's'})`;
    this.dom.batchSeqPreview.textContent = error
      || (values.length === 1 ? `${values[0]} ${total}` : `${values[0]} ... ${values.at(-1)} ${total}`);
  }

  /** Shows the Avery options only for the Avery PDF format, and names the action. */
  /** Open the batch window; `mode` 'csv' starts on the paste tab. */
  openBatchModal({ mode = null } = {}) {
    if (!this.dom.batchModal) return;
    this.dom.batchProgressBox.style.display = 'none';
    this.dom.batchProgressFill.style.width = '0%';
    this.showBatchMessage('');
    this.updateBatchFormatUi();
    this.updateBatchTypeUi();
    if (mode) this.setBatchMode(mode);
    this.dom.batchModal.classList.add('open');
  }

  setBatchMode(mode) {
    const csv = mode === 'csv';
    this.activeBatchMode = csv ? 'csv' : 'seq';
    this.dom.tabBatchCsv?.classList.toggle('active', csv);
    this.dom.tabBatchSeq?.classList.toggle('active', !csv);
    if (this.dom.batchCsvPanel) this.dom.batchCsvPanel.style.display = csv ? 'block' : 'none';
    if (this.dom.batchSeqPanel) this.dom.batchSeqPanel.style.display = csv ? 'none' : 'block';
  }

  /** Reads a chosen .csv/.tsv/.txt file (max 5 MB) into the list box with FileReader; nothing is uploaded. */
  openBatchCsvFile(file) {
    const problem = checkCsvFile(file);
    if (problem) {
      this.showBatchMessage(problem, true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.dom.batchCsvInput.value = String(reader.result || '');
      this.batchCsvState = {};
      this.refreshBatchCsv();
      this.showBatchMessage('');
    };
    reader.onerror = () => this.showBatchMessage('That file could not be read. Try saving it again as CSV (UTF-8).', true);
    reader.readAsText(file, 'UTF-8');
  }

  /**
   * The header box, the column list and the counts line follow the list box. The header box is ticked
   * by itself when the first row has a known column name, and the column list picks a default for the
   * code type; both keep the user's own choice until the first row (or the code type) changes.
   * Returns the choice for parseCsvOrLinesDetailed.
   */
  refreshBatchCsv() {
    this.batchCsvState ||= {};
    const st = this.batchCsvState;
    const text = this.dom.batchCsvInput?.value || '';
    const { rows, error } = parseDelimited(text);
    const firstRowKey = rows.length ? JSON.stringify(rows[0].cells) : '';
    if (firstRowKey !== st.firstRowKey) {
      st.firstRowKey = firstRowKey;
      st.headerSetByUser = false;
      st.columnSetByUser = false;
      st.columnsKey = null;
    }
    if (this.dom.batchCsvHeader && !st.headerSetByUser) this.dom.batchCsvHeader.checked = rows.length > 0 && looksLikeHeader(rows[0].cells);
    const hasHeader = Boolean(this.dom.batchCsvHeader?.checked);

    // "Use column" list: only when rows have more than one cell. Names come from the user's file, so
    // options are made with new Option() (text only, never HTML).
    const many = columnCount(rows) > 1;
    const labels = many ? columnLabels(rows, hasHeader) : [];
    const genId = this.currentGenerator?.id || '';
    const columnsKey = JSON.stringify([labels, genId]);
    const select = this.dom.batchCsvColumn;
    if (select && columnsKey !== st.columnsKey) {
      const keep = st.columnSetByUser && st.columnsKey && JSON.parse(st.columnsKey)[1] === genId ? Number(select.value) : null;
      st.columnsKey = columnsKey;
      select.replaceChildren(...labels.map((label, i) => new Option(label, String(i))));
      const pick = keep !== null && keep < labels.length ? keep : defaultColumnIndex(hasHeader ? rows[0].cells : [], genId);
      if (keep === null) st.columnSetByUser = false;
      if (labels.length) select.value = String(pick);
    }
    if (this.dom.batchCsvColumnGroup) this.dom.batchCsvColumnGroup.hidden = !many;
    const column = many && select ? Number(select.value) || 0 : 0;

    const result = parseCsvOrLinesDetailed(text, BATCH_LIMIT, { hasHeader, column });
    if (this.dom.valBatchCsvCount) {
      this.dom.valBatchCsvCount.textContent = result.leftOut
        ? `${result.entries.length} items (${result.leftOut} left out: limit ${BATCH_LIMIT})`
        : `${result.entries.length} items`;
    }
    const summary = this.dom.batchCsvSummary;
    if (summary) {
      let line = '';
      if (error) line = unclosedQuoteMessage(error.line);
      else if (many || hasHeader || result.emptyCells || result.multiCells) {
        line = describeColumnCounts({
          codes: result.entries.length + result.leftOut,
          label: (many ? labels[column] : columnLabels(rows, hasHeader)[0]) || 'Column 1',
          emptyCells: result.emptyCells,
          multiCells: result.multiCells
        });
      }
      summary.textContent = line;
      summary.classList.toggle('is-error', Boolean(error));
      summary.hidden = !line;
    }
    return { hasHeader, column };
  }

  /** The batch window names the code type it will make; QR codes get web-address examples. */
  /** Shows the fields that fit the code type, and opens the tab that suits it when the type has changed. */
  updateBatchFields() {
    const gen = this.currentGenerator;
    if (!gen || this.batchFieldsFor === gen.id) return;
    this.batchFieldsFor = gen.id;
    const { digits, hint = '', list, listOnly = false, prefix = TEXT_BATCH_PREFIX } = gen.batch || {};
    const show = (id, on) => { const el = document.getElementById(id); if (el) el.hidden = !on; };
    show('batch-lead-group', digits);
    show('batch-lead-hint', hint);
    show('batch-prefix-group', !digits);
    show('batch-pad-group', !digits);
    show('batch-suffix-group', !digits);
    show('tab-batch-seq', !listOnly);
    if (this.dom.batchLead) this.dom.batchLead.value = ''; // digits for one code type are wrong for the next
    const note = document.getElementById('batch-lead-hint');
    if (note) note.textContent = digits ? `${hint} The number that counts up fills the rest, and the last digit is worked out for you.` : hint;
    // A code type with its own prefix (GS1) can't use the text codes' prefix, or the other way round. Text codes share theirs.
    if (this.dom.batchPrefix && !digits && !listOnly && prefix !== (this.batchPrefixFor || TEXT_BATCH_PREFIX)) {
      this.dom.batchPrefix.value = prefix;
      this.batchPrefixFor = prefix;
    }
    this.showBatchMessage('');
    this.updateBatchSeqPreview();
    this.setBatchMode(list || this.dom.batchCsvInput?.value ? 'csv' : 'seq');
  }

  updateBatchTypeUi() {
    const gen = this.currentGenerator;
    const name = document.getElementById('batch-type-name');
    if (name && gen) name.textContent = gen.name;
    if (this.dom.batchCsvInput) {
      this.dom.batchCsvInput.placeholder = batchListExample(gen);
    }
    this.updateBatchFields();
    this.refreshBatchCsv(); // the default column depends on the code type
  }

  updateBatchFormatUi() {
    const isAvery = this.dom.batchFormatSelect?.value === 'avery-pdf';
    if (this.dom.batchScaleGroup) this.dom.batchScaleGroup.hidden = isAvery;
    if (this.dom.batchAveryTemplateGroup) this.dom.batchAveryTemplateGroup.hidden = !isAvery;
    if (this.dom.batchAveryCaptionRow) this.dom.batchAveryCaptionRow.hidden = !isAvery;
    if (this.dom.batchGenerateText) this.dom.batchGenerateText.textContent = isAvery ? 'Download Avery PDF' : 'Export ZIP Archive';
  }

  /** Plain-text message in the batch window ('' hides it). */
  showBatchMessage(text, isError = false) {
    const box = this.dom.batchMessageBox;
    if (!box) return;
    box.textContent = text;
    box.classList.toggle('is-error', Boolean(isError));
    box.hidden = !text;
  }

  async generateBatch() {
    try {
      // Values with the line (or position) they came from, so problems can be pointed at.
      let entries = [];
      let leftOut = 0;
      if (this.activeBatchMode === 'seq') {
        const { values, error } = this.readBatchSequence();
        if (error) {
          this.showBatchMessage(`Nothing was made. ${error}`, true);
          return;
        }
        entries = values.map((value, i) => ({ value, line: i + 1 }));
      } else {
        const choice = this.refreshBatchCsv();
        const read = parseCsvOrLinesDetailed(this.dom.batchCsvInput?.value || '', BATCH_LIMIT, choice);
        if (read.error) {
          this.showBatchMessage(`Nothing was made. ${unclosedQuoteMessage(read.error.line)}`, true);
          return;
        }
        ({ entries, leftOut } = read);
      }

      if (!entries.length) {
        this.showToast('Please provide at least 1 payload in the input box.', true);
        return;
      }

      // Every value is checked first; nothing is made until all are valid (owner decision 2026-10-07).
      const invalid = findInvalidBatchItems(this.currentGenerator, entries);
      if (invalid.length) {
        const where = this.activeBatchMode === 'seq' ? 'Code' : 'Line';
        const shown = invalid.slice(0, 10).map(({ line, value, error }) => `${where} ${line}: "${value}" (${error})`);
        if (invalid.length > 10) shown.push(`…and ${invalid.length - 10} more.`);
        this.showBatchMessage(`Nothing was made. Fix ${invalid.length === 1 ? 'this value' : `these ${invalid.length} values`} for ${this.currentGenerator.name}:\n${shown.join('\n')}`, true);
        return;
      }
      this.showBatchMessage('');

      const items = entries.map((e) => e.value);
      const format = this.dom.batchFormatSelect?.value || 'png';
      const scaleFactor = parseInt(this.dom.batchScaleSelect?.value, 10) || 2;
      const options = this.getCompiledRenderOptions(this.currentGenerator.id === 'qr-code');
      const onProgress = ({ current, total, percent }) => {
        this.dom.batchProgressStatus.textContent = `Processing ${current} / ${total}...`;
        this.dom.batchProgressPercent.textContent = `${percent}%`;
        this.dom.batchProgressFill.style.width = `${percent}%`;
      };

      this.dom.batchProgressBox.style.display = 'block';
      this.dom.batchProgressStatus.textContent = `Processing 0 / ${items.length}...`;
      this.dom.batchProgressPercent.textContent = '0%';
      this.dom.batchProgressFill.style.width = '0%';

      const leftOutNote = leftOut ? ` ${leftOut} more line${leftOut === 1 ? ' was' : 's were'} left out (limit ${BATCH_LIMIT}).` : '';

      if (format === 'avery-pdf') {
        const templateId = this.dom.batchAveryTemplate?.value || 'avery-5160';
        const doc = await generatePdfSheetFromList({
          generator: this.currentGenerator,
          items,
          options,
          logoDataUrl: this.activeLogoDataUrl,
          templateId,
          showCaption: Boolean(this.dom.batchAveryCaption?.checked),
          onProgress
        });
        const perSheet = AVERY_TEMPLATES[templateId]?.perSheet || 30;
        const sheets = Math.ceil(items.length / perSheet);
        const captionNote = doc.captionsSkipped ? ` ${doc.captionsSkipped} caption${doc.captionsSkipped === 1 ? '' : 's'} left off (characters the PDF font can't show).` : '';
        this.dom.batchModal.classList.remove('open');
        this.showToast(`Avery PDF: ${items.length} labels on ${sheets} sheet${sheets === 1 ? '' : 's'}.${leftOutNote}${captionNote}`);
        return;
      }

      await generateBatchZip({
        generator: this.currentGenerator,
        items,
        format,
        scaleFactor,
        options,
        logoDataUrl: this.activeLogoDataUrl,
        onProgress
      });

      this.dom.batchModal.classList.remove('open');
      this.showToast(`Batch ZIP of ${items.length} items exported!${leftOutNote}`);
    } catch (err) {
      if (this.dom.batchProgressBox) this.dom.batchProgressBox.style.display = 'none';
      this.showToast(loadFailureMessage(err) || `Batch generation failed: ${err.message}`, true);
    }
  }

  /* --- Symbology Matrix Table --- */
  renderSymbologyMatrix() {
    const gens = getAllGenerators();
    this.dom.symbologyMatrix.innerHTML = gens.map(gen => `
      <div class="matrix-card">
        <div class="matrix-card-header">
          <span class="matrix-card-title">${gen.name}</span>
          <span class="matrix-card-iso">${gen.specStandards || ''}</span>
        </div>
        <p class="matrix-card-desc">${gen.description}</p>
        <button type="button" class="btn btn-ink btn-sm matrix-load-btn" data-id="${gen.id}">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="7" y1="17" x2="17" y2="7"/>
            <polyline points="7 7 17 7 17 17"/>
          </svg>
          Load in Studio
        </button>
      </div>
    `).join('');

    this.dom.symbologyMatrix.querySelectorAll('.matrix-load-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const gid = e.currentTarget.dataset.id;
        this.selectGenerator(gid);
        const studioEl = document.getElementById('studio');
        if (studioEl) {
          studioEl.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  /* --- Toast Alerts --- */
  showToast(message, isError = false) {
    const toast = document.createElement('div');
    toast.className = 'tactile-toast';
    toast.style.borderColor = isError ? 'var(--scanner-laser)' : 'var(--ink-black)';
    // Messages can contain payloads and library error text: plain text only.
    const icon = document.createElement('span');
    icon.textContent = isError ? '⚠️' : '⚡';
    const text = document.createElement('span');
    text.textContent = String(message);
    toast.append(icon, text);

    this.dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  bindEvents() {
    // Theme Switcher
    this.dom.themeToggleBtn?.addEventListener('click', () => this.toggleTheme());

    // Escape closes whichever modal is open (PDF, batch, label maker)
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      [this.dom.pdfModal, this.dom.batchModal, this.dom.labelModal].forEach((m) => m?.classList.remove('open'));
    });

    // Symbology Dropdown
    this.dom.symbologySelect?.addEventListener('change', (e) => {
      this.selectGenerator(e.target.value);
    });

    // Standard Payload Input
    this.dom.payloadInput?.addEventListener('input', () => this.scheduleRender());

    // Checksum Auto Calculation
    this.dom.autoChecksumBtn?.addEventListener('click', () => this.calculateChecksum());

    // Accordion Toggle
    const accHeader = this.dom.stylingAccordion?.querySelector('.accordion-toggle');
    // One column (1080 px and narrower): styling starts folded so the page stays short; desktop keeps it open (UCM-IMP-04).
    if (this.dom.stylingAccordion && window.matchMedia('(max-width: 1080px)').matches) {
      this.dom.stylingAccordion.classList.remove('open');
    }
    accHeader?.setAttribute('aria-expanded', String(Boolean(this.dom.stylingAccordion?.classList.contains('open'))));
    accHeader?.addEventListener('click', () => {
      const open = this.dom.stylingAccordion.classList.toggle('open');
      accHeader.setAttribute('aria-expanded', String(open));
    });

    // Checkerboard Background Toggle
    this.dom.btnToggleBg?.addEventListener('click', () => {
      this.dom.previewStage?.classList.toggle('checkerboard-active');
    });

    // QR Styling Controls
    this.dom.ctrlErrorCorrectionLevel?.addEventListener('change', (e) => {
      this.qrOptions.errorCorrectionLevel = e.target.value;
      this.scheduleRender();
    });

    this.dom.ctrlDotsType?.addEventListener('change', (e) => {
      this.qrOptions.dotsType = e.target.value;
      this.scheduleRender();
    });

    this.dom.ctrlDotsColor?.addEventListener('input', (e) => {
      this.qrOptions.dotsColor = e.target.value;
      showControlValue('dotsColor', e.target.value);
      this.scheduleRender();
    });

    this.dom.ctrlBackgroundColor?.addEventListener('input', (e) => {
      this.qrOptions.backgroundColor = e.target.value;
      showControlValue('backgroundColor', e.target.value);
      this.scheduleRender();
    });

    this.dom.ctrlQrPadding?.addEventListener('input', (e) => {
      this.qrOptions.padding = Number(e.target.value);
      showControlValue('qrPadding', `${e.target.value}x`);
      const squares = this.qrOptions.padding;
      document.getElementById('warn-qrPadding').hidden = squares >= 4;
      const width = squares === 0 ? 'none' : `${squares} ${squares === 1 ? 'square' : 'squares'}`;
      document.getElementById('qr-border-note').textContent = squares >= 4
        ? `White border: ${width}. QR codes need at least 4. Keep it clear when you print.`
        : `White border: ${width}. We recommend 4, so leave blank space around the code when you print.`;
      this.scheduleRender();
    });

    this.dom.ctrlTransparentBg?.addEventListener('change', (e) => {
      this.qrOptions.transparentBg = e.target.checked;
      if (e.target.checked) {
        this.dom.previewStage?.classList.add('checkerboard-active');
      } else {
        this.dom.previewStage?.classList.remove('checkerboard-active');
      }
      this.scheduleRender();
    });

    // Gradient Controls
    this.dom.ctrlGradientEnabled?.addEventListener('change', (e) => {
      this.qrOptions.gradientEnabled = e.target.checked;
      if (this.dom.gradientControlsPanel) {
        this.dom.gradientControlsPanel.style.display = e.target.checked ? 'block' : 'none';
      }
      this.scheduleRender();
    });

    this.dom.ctrlGradientColor1?.addEventListener('input', (e) => {
      this.qrOptions.gradientColor1 = e.target.value;
      showControlValue('gradientColor1', e.target.value);
      this.scheduleRender();
    });

    this.dom.ctrlGradientColor2?.addEventListener('input', (e) => {
      this.qrOptions.gradientColor2 = e.target.value;
      showControlValue('gradientColor2', e.target.value);
      this.scheduleRender();
    });

    this.dom.ctrlGradientRotation?.addEventListener('input', (e) => {
      this.qrOptions.gradientRotation = Number(e.target.value);
      showControlValue('gradientRotation', `${e.target.value}°`);
      this.scheduleRender();
    });

    // Corner Eye Styling
    this.dom.ctrlCornerType?.addEventListener('change', (e) => {
      this.qrOptions.cornerType = e.target.value;
      this.scheduleRender();
    });

    this.dom.ctrlCornerColor?.addEventListener('input', (e) => {
      this.qrOptions.cornerColor = e.target.value;
      showControlValue('cornerColor', e.target.value);
      this.scheduleRender();
    });

    this.dom.ctrlCornerDotType?.addEventListener('change', (e) => {
      this.qrOptions.cornerDotType = e.target.value;
      this.scheduleRender();
    });

    this.dom.ctrlCornerDotColor?.addEventListener('input', (e) => {
      this.qrOptions.cornerDotColor = e.target.value;
      showControlValue('cornerDotColor', e.target.value);
      this.scheduleRender();
    });

    // Export Buttons
    this.dom.btnPreviewRetry?.addEventListener('click', () => {
      this.dom.btnPreviewRetry.hidden = true;
      if (this.currentGenerator) this.showEngineLoading(this.currentGenerator.id === 'qr-code' ? 'qr-code-styling' : 'bwip-js');
      this.renderCurrentCode();
    });
    this.dom.btnDownloadSvg?.addEventListener('click', () => this.downloadSvg());
    this.dom.btnDownloadEps?.addEventListener('click', () => this.downloadEps());
    this.dom.btnDownloadPng?.addEventListener('click', () => this.downloadPng());
    this.dom.btnCopyClipboard?.addEventListener('click', () => this.copyClipboard());
    this.dom.btnCopyInside?.addEventListener('click', () => this.copyWizardInside());
  }
}

// Instantiate on DOM load
function startStudio() {
  if (window.v2StudioApp) return;
  window.ucmStudioStarted?.(); // the notice in index.html for a late or refused script
  const app = new V2StudioApp();
  window.v2StudioApp = app;
  app.init();
}
// A retried script (index.html) arrives after DOMContentLoaded, so waiting for that event would never start it.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startStudio);
else startStudio();

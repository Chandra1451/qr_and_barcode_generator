// COMBINED FILE: do not edit. Built by tools/build-bundles.mjs; edit the source files below and build again.
// entry js/barcode-onpage.js
// source js/barcode-onpage.js dd340bf5bbcb02dde37eb17bac21911261d124e9ba8bf7e48de9252151e30102
// source js/core/checksums.js fe9ee566de6a75f1e5ec3e9c2f447284de65a4f0404fbb422ec6c4566593a95b
// source js/core/dynamic-loader.js b42cb67c5413eb2f987dd56449a2c5fc0be8202f6cebc43e5ed315c4fb4d9fad
// source js/core/engine.js d6bca63675df00879aba6d3aa94945a99718dbe3b0de087656a98ebbae391b9a
// source js/core/gs1-fields.js 9b1077eec8ac0e64a60f44e74bff090acc7cea5188b6d2d3d32d2b14a2f6bd7b
// source js/core/gs1-text.js f4b134edaacd6ce17888a1cf2ec813d5bc12ea0a5d5f720a511732988fc46604
// source js/core/isbn-price.js 20938bf214257c35291d18816aae658ab05c59afdb50c075c5b7abfce26eac53
// source js/core/print-size.js 3ff57bfc80a2497652d710e56f58abedb64f3addb2918a4648861fb883c3cd5c
// source js/core/size-marks.js ea86b750b2d2186ca62d3831ab09e3a0ab2f9c02fc2bb381c5cb88994b9f0a8c
// source js/export/eps-exporter.js b5f8e1dd05e8ce8ecce242f229d425bad9d667915168f3b4864f98d2820e57f0
// source js/export/image-exporter.js 6a21e42b3257e7fba3df24af44f3e8cad537a8738a04950297603dcdcad91982
// source js/generators/2d/aztec.js 1d952ced31f7cd77228641625e032c784744ff65db9eb6f3f9645fe84329db12
// source js/generators/2d/data-matrix.js 0bb9bbf7a739f5ab7278186300b885bdf4b989c6ea7a98a18039cb1a9272b038
// source js/generators/2d/gs1-data-matrix.js c08af0c137afc16d012d1b17b01492e85b3afc88cc0a73e99dc66e71d76314ec
// source js/generators/2d/pdf417.js 08e2b7163755b7d77eba9af661ed6fc6cb39d59f36e4b56d9ffad8e7ca16acca
// source js/generators/2d/qr-code.js de013cc5b3db027e889100ee7821b1890fe1b3b9e893c1e40adb39caf1feca7e
// source js/generators/logistics/code-128.js 033897bf13915ece61962e5c53dff1b071e95a7bac3774db68f9820925a4078f
// source js/generators/logistics/code-39.js b5cdee7346793eb214d023b65b99e3f16fc65e5d48436290081f9dd7140592f8
// source js/generators/logistics/itf-14.js 742afe6429951a08ab3a6488dc3ff62faf2f2c702776ae47c6cca27c53b0e328
// source js/generators/registry.js 63479c169f8916475eeccf98c4b264e7cfc9dac2226a5dc7f0277d11faceb581
// source js/generators/retail/ean-13.js a0d65726113a7a0c72f1b5fb4c386acab1c3c6b52186f6c9db84740065f9e56d
// source js/generators/retail/isbn.js 706a11e5e6490b1dd66188031963088cd34aa192c712edf93dd98145ab533c3a
// source js/generators/retail/upc-a.js faf2cdbbd89f4e98bb96fc2397a535bffed7247aa71f7949526c3b7ff958331f
// source js/reader/decoder.js 327673be38b3a9a947ec9fe567be9b0666368df7030d0eca1ce2358d8c534363
// source js/reader/scan-check.js 7ed16bd86226427f3426314fc28b20f371aa81289179dd391dc2735ff1841afd
// code 9234fcfe1fba9291da45d932a07f9e4a6867204e2bc3f48447b869f484a02b18
// js/generators/2d/qr-code.js
var qr_code_default = {
  id: "qr-code",
  name: "QR Code",
  category: "2d",
  specStandards: "ISO/IEC 18004",
  quietZone: "4 modules on every side",
  description: "2D code for links, text, Wi-Fi details and contact cards, with optional colours, shapes and a logo.",
  schema: {
    inputType: "textarea",
    placeholder: "Enter URL, text, or payload (e.g. https://yourwebsite.com)",
    regex: /\S/,
    // any non-blank text; line breaks allowed (vCard, iCalendar, multi-line text)
    errorMessage: "QR Code payload cannot be empty.",
    defaultPayload: "https://github.com",
    autoChecksum: false
  },
  controls: [
    {
      id: "errorCorrectionLevel",
      type: "select",
      label: "Damage protection (error correction)",
      options: [
        { label: "Low (7% recovery)", value: "L" },
        { label: "Medium (15% recovery)", value: "M" },
        { label: "Medium high (25% recovery)", value: "Q" },
        { label: "High (30% recovery, best with a logo)", value: "H" }
      ],
      default: "M"
    },
    {
      id: "dotsType",
      type: "select",
      label: "Dot shape",
      options: [
        { label: "Rounded", value: "rounded" },
        { label: "Dots", value: "dots" },
        { label: "Classy", value: "classy" },
        { label: "Classy rounded", value: "classy-rounded" },
        { label: "Square", value: "square" },
        { label: "Extra Rounded", value: "extra-rounded" }
      ],
      default: "rounded"
    },
    {
      id: "dotsColor",
      type: "color",
      label: "Code colour",
      default: "#0f172a"
    },
    {
      id: "gradientEnabled",
      type: "toggle",
      label: "Blend two colours",
      default: false
    },
    {
      id: "gradientColor1",
      type: "color",
      label: "First colour",
      default: "#06b6d4"
    },
    {
      id: "gradientColor2",
      type: "color",
      label: "Second colour",
      default: "#3b82f6"
    },
    {
      id: "gradientRotation",
      type: "slider",
      label: "Blend angle",
      min: 0,
      max: 360,
      default: 45,
      unit: "°"
    },
    {
      id: "cornerType",
      type: "select",
      label: "Outer shape",
      options: [
        { label: "Extra Rounded", value: "extra-rounded" },
        { label: "Smooth Square", value: "square" },
        { label: "Circular Dot", value: "dot" }
      ],
      default: "extra-rounded"
    },
    {
      id: "cornerColor",
      type: "color",
      label: "Outer colour",
      default: "#0f172a"
    },
    {
      id: "cornerDotType",
      type: "select",
      label: "Inner shape",
      options: [
        { label: "Circular Dot", value: "dot" },
        { label: "Square Dot", value: "square" }
      ],
      default: "dot"
    },
    {
      id: "cornerDotColor",
      type: "color",
      label: "Inner colour",
      default: "#06b6d4"
    },
    {
      id: "backgroundColor",
      type: "color",
      label: "Background colour",
      default: "#ffffff"
    },
    {
      id: "padding",
      type: "slider",
      label: "Space around the code",
      min: 0,
      max: 10,
      default: 4,
      unit: "x"
    },
    {
      id: "transparentBg",
      type: "toggle",
      label: "Transparent Background",
      default: false
    }
  ],
  async render(targets, payload, options, engineUtils) {
    if (targets.canvas) targets.canvas.style.display = "none";
    if (targets.container) targets.container.style.display = "flex";
    return engineUtils.renderQRCode(targets.container, {
      data: payload,
      errorCorrectionLevel: options.errorCorrectionLevel || "M",
      dotsColor: options.dotsColor || "#0f172a",
      dotsType: options.dotsType || "rounded",
      gradientEnabled: Boolean(options.gradientEnabled),
      gradientType: options.gradientType || "linear",
      gradientColor1: options.gradientColor1 || "#06b6d4",
      gradientColor2: options.gradientColor2 || "#3b82f6",
      gradientRotation: options.gradientRotation !== void 0 ? options.gradientRotation : 45,
      cornerType: options.cornerType || "extra-rounded",
      cornerColor: options.cornerColor || "#0f172a",
      cornerDotType: options.cornerDotType || "dot",
      cornerDotColor: options.cornerDotColor || "#06b6d4",
      backgroundColor: options.backgroundColor || "#ffffff",
      transparentBg: Boolean(options.transparentBg),
      image: options.image || "",
      imageSize: options.imageSize || 0.28,
      imageMargin: options.imageMargin !== void 0 ? options.imageMargin : 4,
      padding: options.padding !== void 0 ? Number(options.padding) : 4
    });
  }
};

// js/generators/2d/data-matrix.js
var SQUARES = [10, 12, 14, 16, 18, 20, 22, 24, 26, 32, 36, 40, 44, 48, 52, 64, 72, 80, 88, 96, 104, 120, 132, 144];
var RECTANGLES = [[8, 18], [8, 32], [12, 26], [12, 36], [16, 36], [16, 48]];
var AUTO_RECTANGLE = "rectangle";
function isRectangularDataMatrix(symbolSize) {
  return symbolSize === AUTO_RECTANGLE || RECTANGLES.some(([r, c]) => symbolSize === `${r}x${c}`);
}
var dataMatrixControls = [
  {
    // Auto lets bwip-js pick the smallest square that fits; the rectangles are only drawn when chosen.
    id: "symbolSize",
    type: "select",
    label: "Squares (rows × columns)",
    options: [
      { label: "Auto (smallest that fits)", value: "auto" },
      ...SQUARES.map((n) => ({ label: `${n} × ${n}`, value: `${n}x${n}` })),
      { label: "Rectangle, smallest that fits", value: AUTO_RECTANGLE },
      ...RECTANGLES.map(([r, c]) => ({ label: `${r} × ${c} rectangle`, value: `${r}x${c}` }))
    ],
    default: "auto"
  },
  {
    id: "scale",
    type: "slider",
    label: "Size",
    min: 2,
    max: 8,
    default: 4
  },
  {
    id: "padding",
    type: "slider",
    label: "Space around the code",
    min: 0,
    max: 40,
    // 5 modules: the same margin the earlier half-module padding drew at 10 (UCM-DM-02).
    default: 5,
    unit: "x"
    // modules; js/core/engine.js converts to bwip-js units (2 per module for this format)
  }
];
async function drawDataMatrix(bcid, targets, payload, options, engineUtils) {
  if (targets.canvas) targets.canvas.style.display = "block";
  if (targets.container) targets.container.style.display = "none";
  const rectangle = isRectangularDataMatrix(options.symbolSize);
  const size = /^(\d+)x(\d+)$/.exec(String(options.symbolSize || ""));
  try {
    return await engineUtils.renderBwip(targets.canvas, {
      bcid,
      text: payload,
      scale: options.scale || 4,
      paddingwidth: options.padding !== void 0 ? options.padding : 5,
      paddingheight: options.padding !== void 0 ? options.padding : 5,
      ...rectangle ? { format: "rectangle" } : {},
      ...size ? { rows: Number(size[1]), columns: Number(size[2]) } : {}
    });
  } catch (err) {
    const tooSmall = /NoValidSymbol/i.test(String(err?.cause?.message || err?.cause));
    if (size && tooSmall) {
      throw new Error(`Too much data for size ${size[1]} × ${size[2]}. Choose a bigger size, or Auto.`);
    }
    if (rectangle && tooSmall) {
      throw new Error("Too much data for a rectangle. The largest holds up to 98 digits or 72 letters. Choose Auto or a square size.");
    }
    throw err;
  }
}
var data_matrix_default = {
  id: "data-matrix",
  name: "Data Matrix (ECC 200)",
  category: "2d",
  specStandards: "ISO/IEC 16022",
  quietZone: "1 module on every side",
  description: "2D code, square or rectangular, that fits a lot of data into a small area. Used for marking small parts and products.",
  schema: {
    inputType: "textarea",
    placeholder: "e.g. [)>*06*12S98765*1PABC-123*Q50*1T12345",
    regex: /\S/,
    // any non-blank text; line breaks allowed
    errorMessage: "Data Matrix payload cannot be empty.",
    defaultPayload: "https://example.com/item/1029384",
    autoChecksum: false
  },
  controls: dataMatrixControls,
  render: (targets, payload, options, engineUtils) => drawDataMatrix("datamatrix", targets, payload, options, engineUtils)
};

// js/core/dynamic-loader.js
var loadPromises = /* @__PURE__ */ new Map();
var LOAD_LIMIT_MS = 6e4;
var EngineLoadError = class extends Error {
  constructor(message, { engine: engine2 = "", timedOut = false } = {}) {
    super(message);
    this.name = "EngineLoadError";
    this.engine = engine2;
    this.timedOut = timedOut;
  }
};
function getVendorPrefix() {
  if (typeof window !== "undefined" && window.location && window.location.pathname) {
    const path = window.location.pathname.toLowerCase();
    if (path.includes("/pages/") || path.includes("/tests/")) {
      return "../";
    }
  }
  return "./";
}
function injectScript(sources, timeoutMs = 2e4, engine2 = "") {
  const urlList = Array.isArray(sources) ? sources : [sources];
  return new Promise((resolve, reject) => {
    let index = 0;
    let inFlight = 0;
    let settled = false;
    const limitTimer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new EngineLoadError(`${engine2 || "Script"} did not load within ${LOAD_LIMIT_MS / 1e3} s`, { engine: engine2, timedOut: true }));
    }, LOAD_LIMIT_MS);
    function failIfExhausted() {
      if (!settled && inFlight === 0 && index >= urlList.length) {
        settled = true;
        clearTimeout(limitTimer);
        reject(new EngineLoadError(`Failed to load script after trying all sources: ${urlList.join(", ")}`, { engine: engine2 }));
      }
    }
    function tryNext() {
      if (settled) return;
      if (index >= urlList.length) return failIfExhausted();
      const currentSrc = urlList[index++];
      const script = document.createElement("script");
      script.src = currentSrc;
      script.async = true;
      script.crossOrigin = currentSrc.startsWith("http") ? "anonymous" : "";
      inFlight++;
      const timer = setTimeout(() => {
        if (settled) return;
        console.warn(`[DynamicLoader] ${currentSrc} is slow; also trying the next source...`);
        tryNext();
      }, timeoutMs);
      script.onload = () => {
        clearTimeout(timer);
        inFlight--;
        if (!settled) {
          settled = true;
          clearTimeout(limitTimer);
          resolve();
        }
      };
      script.onerror = () => {
        clearTimeout(timer);
        inFlight--;
        script.remove();
        if (settled) return;
        console.warn(`[DynamicLoader] Error loading ${currentSrc}. Trying next fallback...`);
        if (index < urlList.length) tryNext();
        else failIfExhausted();
      };
      document.head.appendChild(script);
    }
    tryNext();
  });
}
function memoLoad(key, factory) {
  if (!loadPromises.has(key)) {
    const p = factory();
    loadPromises.set(key, p);
    p.catch(() => {
      if (loadPromises.get(key) === p) loadPromises.delete(key);
    });
  }
  return loadPromises.get(key);
}
async function loadBwip() {
  if (typeof window !== "undefined" && window.bwipjs) {
    return window.bwipjs;
  }
  return memoLoad("bwip-js", async () => {
    const prefix = getVendorPrefix();
    const sources = [
      `${prefix}js/vendor/bwip-js-min.js?v=4.11.4`,
      "https://cdn.jsdelivr.net/npm/bwip-js@4.11.4/dist/bwip-js-min.js",
      "https://unpkg.com/bwip-js@4.11.4/dist/bwip-js-min.js"
    ];
    await injectScript(sources, 3e4, "bwip-js");
    if (!window.bwipjs) {
      throw new EngineLoadError("bwip-js script loaded but window.bwipjs is undefined", { engine: "bwip-js" });
    }
    return window.bwipjs;
  });
}
async function loadQRCodeStyling() {
  if (typeof window !== "undefined" && window.QRCodeStyling) {
    return window.QRCodeStyling;
  }
  return memoLoad("qr-code-styling", async () => {
    const prefix = getVendorPrefix();
    const sources = [
      `${prefix}js/vendor/qr-code-styling.js?v=1.9.2`,
      "https://cdn.jsdelivr.net/npm/qr-code-styling@1.9.2/lib/qr-code-styling.js",
      "https://unpkg.com/qr-code-styling@1.9.2/lib/qr-code-styling.js"
    ];
    await injectScript(sources, 2e4, "qr-code-styling");
    if (!window.QRCodeStyling) {
      throw new EngineLoadError("qr-code-styling script loaded but window.QRCodeStyling is undefined", { engine: "qr-code-styling" });
    }
    return window.QRCodeStyling;
  });
}

// js/core/engine.js
var CodeDrawError = class extends Error {
  constructor(message, { cause, tooLong = false } = {}) {
    super(message, { cause });
    this.name = "CodeDrawError";
    this.tooLong = tooLong;
  }
};
var TOO_LONG = /TooMuchData|TooLong|NoValidSymbol|insufficientCapacity|Maximum length|code length overflow/i;
function plainDrawError(err) {
  const tooLong = TOO_LONG.test(String(err?.message || err));
  return new CodeDrawError(tooLong ? "That is too much text for one code. Shorten it, or split it into several codes." : "This code could not be made. Check the text and the settings, then try again.", { cause: err, tooLong });
}
var EAN_UPC_BCIDS = /* @__PURE__ */ new Set(["ean13", "ean8", "upca", "upce", "isbn", "ismn", "issn"]);
var UNITS_PER_MODULE = { datamatrix: 2, gs1datamatrix: 2, azteccode: 2 };
var paddingUnits = (bwipOptions) => {
  const modules = bwipOptions.padding !== void 0 ? Number(bwipOptions.padding) : bwipOptions.paddingwidth !== void 0 ? Number(bwipOptions.paddingwidth) : 10;
  return modules * (UNITS_PER_MODULE[bwipOptions.bcid] || 1);
};
function toQrByteString(text) {
  const str = String(text ?? "");
  if (!/[^\x00-\x7F]/.test(str)) return str;
  let out = "";
  for (const byte of new TextEncoder().encode(str)) out += String.fromCharCode(byte);
  return out;
}
var QR_BORDER = 4;
function snapQrToMargin(instance, squares, minPx = 0, codeAreaPx = 300, dotScale = 1) {
  const count = instance?._qr?.getModuleCount?.();
  if (!count) return null;
  const dot = Math.max(1, Math.floor(codeAreaPx / count)) * dotScale;
  const margin = Math.max(Math.round(squares * dot), Math.round(minPx));
  const size = count * dot + 2 * margin;
  instance.update({ width: size, height: size, margin });
  return size;
}
function cornerSafeInset(radiusPx) {
  const r = Number(radiusPx) || 0;
  return r > 0 ? Math.ceil(r * (1 - Math.SQRT1_2)) + 1 : 0;
}
function svgWithRoundedCorners(svgString, radius) {
  if (!radius || radius <= 0 || !svgString) return svgString;
  const vbMatch = svgString.match(/viewBox=["']\s*([0-9.-]+)\s+([0-9.-]+)\s+([0-9.-]+)\s+([0-9.-]+)\s*["']/i);
  let x = 0, y = 0, width = 0, height = 0;
  if (vbMatch) {
    x = parseFloat(vbMatch[1]);
    y = parseFloat(vbMatch[2]);
    width = parseFloat(vbMatch[3]);
    height = parseFloat(vbMatch[4]);
  } else {
    const wMatch = svgString.match(/width=["']([0-9.]+)["']/i);
    const hMatch = svgString.match(/height=["']([0-9.]+)["']/i);
    if (wMatch && hMatch) {
      width = parseFloat(wMatch[1]);
      height = parseFloat(hMatch[1]);
    }
  }
  if (!width || !height) return svgString;
  const r = Math.min(radius, width / 2, height / 2);
  const clipId = `ucm-rounded-corners-${Date.now().toString(36)}`;
  const clipDef = `<defs><clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" ry="${r}" /></clipPath></defs>`;
  const svgOpenTagStart = svgString.search(/<svg[\s>]/);
  if (svgOpenTagStart === -1) return svgString;
  const svgOpenTagEnd = svgString.indexOf(">", svgOpenTagStart);
  if (svgOpenTagEnd === -1) return svgString;
  const openTag = svgString.slice(0, svgOpenTagEnd + 1);
  const closingTagIndex = svgString.lastIndexOf("</svg>");
  if (closingTagIndex === -1) return svgString;
  const innerContent = svgString.slice(svgOpenTagEnd + 1, closingTagIndex);
  return `${openTag}
${clipDef}
<g clip-path="url(#${clipId})">
${innerContent}
</g>
</svg>`;
}
function qrStylingConfig(styling = {}, { data = "", image = "", scale = 1, type = "canvas" } = {}) {
  const hasLogo = Boolean(image && String(image).trim().length > 0);
  const dotsOptions = {
    type: styling.dotsType || "rounded",
    color: styling.dotsColor || "#0f172a",
    ...styling.dotsOptions
  };
  if (styling.gradientEnabled) {
    const rotationRad = (Number(styling.gradientRotation) || 45) * Math.PI / 180;
    dotsOptions.gradient = {
      type: styling.gradientType || "linear",
      rotation: rotationRad,
      colorStops: [
        { offset: 0, color: styling.gradientColor1 || "#06b6d4" },
        { offset: 1, color: styling.gradientColor2 || "#3b82f6" }
      ]
    };
  }
  const cornerRadius = Number(styling.cornerRadius) || 0;
  const squares = styling.padding !== void 0 ? Number(styling.padding) : QR_BORDER;
  const minMargin = cornerSafeInset(cornerRadius * scale);
  const logoMargin = (styling.imageMargin !== void 0 ? Number(styling.imageMargin) : 4) * scale;
  return {
    squares,
    minMargin,
    scale,
    config: {
      width: 320 * scale,
      height: 320 * scale,
      margin: 10 * scale,
      // replaced by snapQrToMargin() once the number of squares is known
      type,
      data: toQrByteString(data || "https://example.com"),
      image: hasLogo ? image : "",
      imageOptions: {
        hideBackgroundDots: true,
        imageSize: styling.imageSize || 0.28,
        margin: logoMargin,
        crossOrigin: "anonymous",
        ...styling.imageOptions
      },
      dotsOptions,
      cornersSquareOptions: {
        color: styling.cornerColor || "#0f172a",
        type: styling.cornerType || "extra-rounded",
        ...styling.cornersSquareOptions
      },
      cornersDotOptions: {
        color: styling.cornerDotColor || styling.cornerColor || "#06b6d4",
        type: styling.cornerDotType || "dot",
        ...styling.cornersDotOptions
      },
      backgroundOptions: {
        color: styling.transparentBg ? "transparent" : styling.backgroundColor || "#ffffff",
        ...styling.backgroundOptions
      },
      qrOptions: {
        errorCorrectionLevel: hasLogo ? "H" : styling.errorCorrectionLevel || "M",
        ...styling.qrOptions
      }
    }
  };
}
function setCanvasCssRadius(canvas, radius) {
  if (!canvas) return;
  const r = Number(radius) || 0;
  if (r <= 0 || !canvas.width || !canvas.height) {
    canvas.style.borderRadius = "0px";
    return;
  }
  const clamped = Math.min(r, canvas.width / 2, canvas.height / 2);
  canvas.style.borderRadius = `${clamped / canvas.width * 100}% / ${clamped / canvas.height * 100}%`;
}
function applyCanvasCornerRadius(canvas, radius) {
  if (!canvas || !radius || radius <= 0) return;
  const width = canvas.width;
  const height = canvas.height;
  if (!width || !height) return;
  const r = Math.min(radius, width / 2, height / 2);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.save();
  ctx.globalCompositeOperation = "destination-in";
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(0, 0, width, height, r);
  } else {
    ctx.moveTo(r, 0);
    ctx.lineTo(width - r, 0);
    ctx.quadraticCurveTo(width, 0, width, r);
    ctx.lineTo(width, height - r);
    ctx.quadraticCurveTo(width, height, width - r, height);
    ctx.lineTo(r, height);
    ctx.quadraticCurveTo(0, height, 0, height - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
  }
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();
}
var BarcodeEngine = class {
  constructor() {
    this.bwip = null;
    this.QRCodeStyling = null;
    this.currentQrInstance = null;
  }
  /**
   * Initializes the engine dependencies
   */
  async init() {
    const [bwip, qrcs] = await Promise.all([
      loadBwip(),
      loadQRCodeStyling()
    ]);
    this.bwip = bwip;
    this.QRCodeStyling = qrcs;
    return true;
  }
  /**
   * Validates a payload against a generator schema
   * @param {object} generator - The generator plugin
   * @param {string} payload - The input string
   * @returns {{ valid: boolean, error: string | null }}
   */
  validate(generator, payload) {
    if (!generator || !generator.schema) {
      return { valid: true, error: null };
    }
    const { regex, errorMessage, required = true } = generator.schema;
    if (!payload && required) {
      return { valid: false, error: "Input payload is required." };
    }
    if (regex && !regex.test(payload)) {
      return {
        valid: false,
        error: errorMessage || "Payload does not match required format."
      };
    }
    if (typeof generator.schema.validate === "function") {
      const problem2 = generator.schema.validate(payload);
      if (problem2) return { valid: false, error: problem2 };
    }
    return { valid: true, error: null };
  }
  /**
   * Renders a barcode to an HTML5 Canvas using bwip-js
   * @param {HTMLCanvasElement} canvas - Target canvas element
   * @param {object} bwipOptions - Options for bwip-js
   */
  async renderBwipCanvas(canvas, bwipOptions) {
    if (!this.bwip) {
      this.bwip = await loadBwip();
    }
    const config = this.bwipConfig(bwipOptions);
    const cornerRadius = Number(bwipOptions.cornerRadius) || 0;
    try {
      this.bwip.toCanvas(canvas, config);
      if (cornerRadius > 0) applyCanvasCornerRadius(canvas, cornerRadius);
      setCanvasCssRadius(canvas, cornerRadius);
      return { success: true };
    } catch (err) {
      throw plainDrawError(err);
    }
  }
  /**
   * Generates pure SVG string using bwip-js
   * @param {object} bwipOptions - Options for bwip-js
   * @returns {Promise<string>} SVG XML string
   */
  async renderBwipSVG(bwipOptions) {
    return (await this.renderBwipVector(bwipOptions)).svg;
  }
  /** SVG plus the bwip-js scale it was drawn at (the EPS export needs the scale for true size). */
  async renderBwipVector(bwipOptions) {
    if (!this.bwip) {
      this.bwip = await loadBwip();
    }
    const config = this.bwipConfig(bwipOptions);
    try {
      return { svg: this.bwip.toSVG(config), scale: Number(config.scale) || 3 };
    } catch (err) {
      throw plainDrawError(err);
    }
  }
  /** bwip-js options for every barcode drawing: preview, PNG, SVG and EPS. */
  bwipConfig(bwipOptions) {
    const is2DCode = ["datamatrix", "gs1datamatrix", "azteccode", "qrcode", "pdf417", "micropdf417", "maxicode", "dotcode", "hanxin", "gridmatrix"].includes(bwipOptions.bcid);
    const isTransparent = bwipOptions.transparentBg === true || bwipOptions.backgroundcolor === "transparent";
    const cornerRadius = Number(bwipOptions.cornerRadius) || 0;
    const requestedPad = paddingUnits(bwipOptions);
    const minSafePad = Math.ceil(cornerSafeInset(cornerRadius) / (Number(bwipOptions.scale) || 3));
    const finalPad = Math.max(requestedPad, minSafePad);
    const config = {
      scale: 3,
      includetext: true,
      ...!EAN_UPC_BCIDS.has(bwipOptions.bcid) && { textxalign: "center", textsize: 13 },
      ...!is2DCode && { height: 35 },
      ...bwipOptions,
      paddingwidth: finalPad,
      paddingheight: finalPad
    };
    if (isTransparent) {
      delete config.backgroundcolor;
    } else if (!config.backgroundcolor) {
      config.backgroundcolor = "FFFFFF";
    } else {
      config.backgroundcolor = String(config.backgroundcolor).replace("#", "");
    }
    if (config.barcolor) {
      config.barcolor = String(config.barcolor).replace("#", "");
    } else {
      config.barcolor = "000000";
    }
    config.bordercolor = config.barcolor;
    config.textcolor = String(config.textcolor || config.barcolor).replace("#", "");
    return config;
  }
  /** The QR library works out the size here, so text that does not fit fails here. */
  newQr(config) {
    try {
      return new this.QRCodeStyling(config);
    } catch (err) {
      throw plainDrawError(err);
    }
  }
  /**
   * Renders a styled QR Code using qr-code-styling into a container element
   * @param {HTMLElement} container - DOM element to render inside
   * @param {object} stylingOptions - Configuration for QRCodeStyling
   * @returns {Promise<object>} The active QRCodeStyling instance
   */
  /** The QR library fills its canvas a moment after it is on the page. Resolves when that is done; at once for any other canvas. */
  async qrDrawn(canvas) {
    if (!canvas || this.currentQrInstance?._domCanvas !== canvas) return;
    await this.currentQrInstance._canvasDrawingPromise;
  }
  async renderQRCode(container, stylingOptions) {
    if (!this.QRCodeStyling) {
      this.QRCodeStyling = await loadQRCodeStyling();
    }
    const cornerRadius = Number(stylingOptions.cornerRadius) || 0;
    const { config: options, squares, minMargin } = qrStylingConfig(stylingOptions, {
      data: stylingOptions.data,
      image: stylingOptions.image
    });
    container.innerHTML = "";
    this.currentQrInstance = this.newQr(options);
    snapQrToMargin(this.currentQrInstance, squares, minMargin);
    this.currentQrInstance.append(container);
    container.style.overflow = "visible";
    const qrCanvas = container.querySelector("canvas");
    container.style.borderRadius = "0px";
    if (qrCanvas) {
      if (cornerRadius > 0) applyCanvasCornerRadius(qrCanvas, cornerRadius);
      setCanvasCssRadius(qrCanvas, cornerRadius);
    }
    return this.currentQrInstance;
  }
  /**
   * Styled QR for exports (PNG, PDF sheet, batch): same settings, geometry and corners as the
   * preview, at `scale` × the preview size.
   * @returns {Promise<Blob|string>} PNG Blob, or SVG text when format is 'svg'
   */
  async renderStyledQr(styling, { data, image = "", scale = 1, format = "png" } = {}) {
    if (!this.QRCodeStyling) {
      this.QRCodeStyling = await loadQRCodeStyling();
    }
    const { config, squares, minMargin } = qrStylingConfig(styling, { data, image, scale, type: format === "svg" ? "svg" : "canvas" });
    const instance = this.newQr(config);
    snapQrToMargin(instance, squares, minMargin, 300, scale);
    const radius = Math.round((Number(styling.cornerRadius) || 0) * scale);
    if (format === "svg") {
      const svg = await (await instance.getRawData("svg")).text();
      return radius > 0 ? svgWithRoundedCorners(svg, radius) : svg;
    }
    const blob = await instance.getRawData("png");
    if (radius <= 0) return blob;
    const img = new Image();
    const url = URL.createObjectURL(blob);
    try {
      img.src = url;
      await img.decode();
    } finally {
      URL.revokeObjectURL(url);
    }
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    canvas.getContext("2d").drawImage(img, 0, 0);
    applyCanvasCornerRadius(canvas, radius);
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }
  /**
   * Universal rendering gateway: delegates to the specific generator's render() implementation
   * @param {object} generator - The generator plugin
   * @param {string} payload - Input payload
   * @param {object} options - UI control options
   * @param {object} targets - { canvas: HTMLCanvasElement, container: HTMLElement }
   */
  async render(generator, payload, options, targets) {
    if (!generator) {
      throw new Error("No generator specified.");
    }
    const validation = this.validate(generator, payload);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
    return generator.render(targets, payload, options, this.engineUtilsFor(options));
  }
  /**
   * Renders a 1D/2D barcode to an SVG string through the generator's own render()
   * (its bcid, checksum completion, text, height, columns, addon...), with the same
   * colours and padding as the preview. Every SVG/PDF/batch export goes through here,
   * so exports can't drift from the preview.
   * @returns {Promise<string>} SVG markup
   */
  async renderSVG(generator, payload, options = {}) {
    if (!generator) throw new Error("No generator specified.");
    if (generator.id === "qr-code") throw new Error("Use the QR instance for QR SVG export.");
    const validation = this.validate(generator, payload);
    if (!validation.valid) throw new Error(validation.error);
    const utils = this.engineUtilsFor(options);
    utils.renderBwip = (_canvas, opts) => utils.renderBwipSVG(opts);
    return generator.render({}, payload, options, utils);
  }
  /** Like renderSVG, but returns { svg, scale } for exports that need the drawing scale (EPS). */
  async renderVector(generator, payload, options = {}) {
    if (!generator) throw new Error("No generator specified.");
    if (generator.id === "qr-code") throw new Error("Vector EPS is available for barcodes; use SVG for QR codes.");
    const validation = this.validate(generator, payload);
    if (!validation.valid) throw new Error(validation.error);
    const utils = this.engineUtilsFor(options);
    utils.renderBwip = (_canvas, opts) => utils.renderBwipVector(opts);
    return generator.render({}, payload, options, utils);
  }
  /** Helpers passed to generator.render(); studio-wide options (colours, padding, corners) are merged in. */
  engineUtilsFor(options) {
    const shared = (opts) => ({
      ...options.barcolor ? { barcolor: options.barcolor } : {},
      ...options.textcolor ? { textcolor: options.textcolor } : {},
      ...options.backgroundcolor !== void 0 ? { backgroundcolor: options.backgroundcolor } : {},
      ...options.transparentBg !== void 0 ? { transparentBg: options.transparentBg } : {},
      ...options.cornerRadius !== void 0 ? { cornerRadius: options.cornerRadius } : {},
      ...options.padding !== void 0 ? { padding: options.padding } : {},
      ...opts
    });
    return {
      renderBwip: (canvas, opts) => this.renderBwipCanvas(canvas, shared(opts)),
      renderBwipSVG: (opts) => this.renderBwipSVG(shared(opts)),
      renderBwipVector: (opts) => this.renderBwipVector(shared(opts)),
      renderQRCode: (container, opts) => this.renderQRCode(container, {
        ...options.cornerRadius !== void 0 ? { cornerRadius: options.cornerRadius } : {},
        ...options.padding !== void 0 ? { padding: options.padding } : {},
        ...opts
      }),
      bwip: this.bwip,
      QRCodeStyling: this.QRCodeStyling
    };
  }
};
var engine = new BarcodeEngine();

// js/core/checksums.js
function calculateMod10(digits) {
  if (typeof digits !== "string" || !/^\d+$/.test(digits)) {
    throw new Error("Input must be a numeric string");
  }
  let sum = 0;
  for (let i = digits.length - 1, weight = 3; i >= 0; i--, weight = weight === 3 ? 1 : 3) {
    sum += parseInt(digits[i], 10) * weight;
  }
  const remainder = sum % 10;
  return remainder === 0 ? 0 : 10 - remainder;
}
function validateMod10(fullCode) {
  if (typeof fullCode !== "string" || !/^\d+$/.test(fullCode) || fullCode.length < 2) {
    return false;
  }
  const payload = fullCode.slice(0, -1);
  const expectedCheckDigit = parseInt(fullCode.slice(-1), 10);
  return calculateMod10(payload) === expectedCheckDigit;
}
function computeEan13(eanInput) {
  const clean = (eanInput || "").replace(/\D/g, "");
  if (clean.length === 12) {
    return clean + calculateMod10(clean);
  }
  if (clean.length === 13) {
    const base = clean.slice(0, 12);
    return base + calculateMod10(base);
  }
  throw new Error("EAN-13 requires exactly 12 or 13 digits");
}
function computeUpcA(upcInput) {
  const clean = (upcInput || "").replace(/\D/g, "");
  if (clean.length === 11) {
    return clean + calculateMod10(clean);
  }
  if (clean.length === 12) {
    const base = clean.slice(0, 11);
    return base + calculateMod10(base);
  }
  throw new Error("UPC-A requires exactly 11 or 12 digits");
}
function computeItf14(itfInput) {
  const clean = (itfInput || "").replace(/\D/g, "");
  if (clean.length === 13) {
    return clean + calculateMod10(clean);
  }
  if (clean.length === 14) {
    const base = clean.slice(0, 13);
    return base + calculateMod10(base);
  }
  throw new Error("ITF-14 requires exactly 13 or 14 digits");
}

// js/core/gs1-text.js
var GTIN_LENGTHS = [8, 12, 13, 14];
var MAX_TEXT = 20;
var ALLOWED = /^[!"%&'*+,\-./0-9:;<=>?A-Z_a-z]+$/;
var PARTS = /^(?:\(\d{2,4}\)[^()]+)+$/;
var wrongDigit = (digits) => `The last digit of the GTIN should be ${calculateMod10(digits.slice(0, -1))}, not ${digits.slice(-1)}. Check the number.`;
function textProblem(name, value) {
  if (value.length > MAX_TEXT) return `The ${name} can be up to ${MAX_TEXT} characters. This one has ${value.length}.`;
  if (/[()]/.test(value)) return `The ${name} can't have brackets here, because brackets separate the parts of the code.`;
  if (/\s/.test(value)) return `The ${name} can't have spaces. GS1 codes don't allow them.`;
  if (!ALLOWED.test(value)) return `The ${name} has a character GS1 codes don't allow. Use letters A to Z, digits and simple signs such as - . / _`;
  return "";
}
function buildGs1Text({ gtin = "", expiry = "", batch = "", serial = "" }, thisYear = (/* @__PURE__ */ new Date()).getFullYear()) {
  const digits = gtin.replace(/[\s-]/g, "");
  if (!digits) return { field: "gtin", error: "Enter the GTIN, the product number under the barcode." };
  if (!/^\d+$/.test(digits)) return { field: "gtin", error: "A GTIN has digits only." };
  if (!GTIN_LENGTHS.includes(digits.length)) return { field: "gtin", error: `A GTIN has 8, 12, 13 or 14 digits. This one has ${digits.length}.` };
  if (!validateMod10(digits)) return { field: "gtin", error: wrongDigit(digits) };
  let text = `(01)${digits.padStart(14, "0")}`;
  if (expiry) {
    const [, year, month, day] = /^(\d{4})-(\d\d)-(\d\d)$/.exec(expiry) || [];
    if (Number(year) < thisYear - 49 || Number(year) > thisYear + 50) return { field: "expiry", error: "Check the year of the expiry date." };
    if (!year || new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).toISOString().slice(0, 10) !== expiry) return { field: "expiry", error: "That expiry date does not exist." };
    text += `(17)${year.slice(2)}${month}${day}`;
  }
  for (const [field, name, ai, value] of [["batch", "batch number", "10", batch.trim()], ["serial", "serial number", "21", serial.trim()]]) {
    if (!value) continue;
    const error = textProblem(name, value);
    if (error) return { field, error };
    text += `(${ai})${value}`;
  }
  return { text, padded: digits.length < 14 };
}
function gs1TextProblem(text) {
  if (!text.startsWith("(")) return "Start with a GS1 number in brackets, for example (01) and then the 14-digit GTIN.";
  if (!PARTS.test(text)) return "Write each part as a GS1 number in brackets, then its value, for example (10)ABC123. Values can't have brackets in them.";
  const gtin = /\(01\)([^(]*)/.exec(text)?.[1];
  if (gtin !== void 0 && !/^\d{14}$/.test(gtin)) return "After (01), the GTIN needs 14 digits. Put zeros in front of a shorter one.";
  if (gtin !== void 0 && !validateMod10(gtin)) return wrongDigit(gtin);
  return null;
}
var DRAW_PROBLEMS = [
  [/GS1badChecksum/, (part) => `The check digit after ${part} is wrong.`],
  [/GS1valueTooShort/, (part) => `The value after ${part} is too short.`],
  [/GS1valueTooLong/, (part) => `The value after ${part} is too long.`],
  [/GS1bad(Month|Day)/, (part) => `The date after ${part} does not exist. Dates are written YYMMDD, for example 271231.`],
  [/GS1unknownAI/, (part) => `${part} is not a GS1 number this tool knows.`],
  [/GS1missingAIs/, (part) => `${part} can't be used without another part. Most need the GTIN, (01), in the same code.`],
  [/GS1badCSET\d+character/, (part) => `The value after ${part} has a character GS1 codes don't allow, such as a space.`],
  [/GS1repeatedDifferingAIs/, () => "The same GS1 number is in the text twice with different values."],
  [/GS1exclusiveAIs/, (part) => `${part} can't be in the same code as one of the other parts.`],
  [/GS1/, (part) => `The value after ${part} does not follow the GS1 rules.`]
];
function gs1DrawProblem(err) {
  const message = String(err?.message || err);
  const ai = /AIs? \(?(\d{2,4})\b/.exec(message)?.[1];
  const found = DRAW_PROBLEMS.find(([pattern]) => pattern.test(message));
  return found ? found[1](ai ? `(${ai})` : "one of the brackets") : null;
}

// js/generators/2d/gs1-data-matrix.js
var gs1_data_matrix_default = {
  id: "gs1-data-matrix",
  name: "GS1 Data Matrix",
  category: "2d",
  specStandards: "GS1 General Specifications (Data Matrix: ISO/IEC 16022)",
  quietZone: "1 module on every side",
  // One small square prints 0.495 mm wide, GS1's target size for shop and pharmacy tills (js/core/print-size.js).
  // Half of it here, because bwip-js draws a square 2 units wide.
  moduleMm: 0.495 / 2,
  description: "Data Matrix with a GTIN, expiry date, batch or serial number that GS1 scanners can tell apart.",
  schema: {
    inputType: "text",
    placeholder: "e.g. (01)09506000134352(17)271231(10)ABC123",
    regex: /\S/,
    errorMessage: "GS1 Data Matrix payload cannot be empty.",
    defaultPayload: "(01)09506000134352(17)271231(10)ABC123",
    autoChecksum: false,
    validate: gs1TextProblem
  },
  // Batch window (js/v2-studio.js).
  batch: {
    list: ["(01)09506000134352(21)0001", "(01)09506000134352(21)0002", "(01)09506000134352(21)0003"],
    prefix: "(01)09506000134352(21)",
    hint: "The 14 digits after (01) are a sample product number (GTIN), so put yours there. The number that counts up becomes the serial number, (21)."
  },
  controls: dataMatrixControls,
  async render(targets, payload, options, engineUtils) {
    try {
      return await drawDataMatrix("gs1datamatrix", targets, payload, options, engineUtils);
    } catch (err) {
      const problem2 = gs1DrawProblem(err?.cause);
      throw problem2 ? new CodeDrawError(problem2, { cause: err.cause }) : err;
    }
  }
};

// js/generators/2d/aztec.js
var aztec_default = {
  id: "aztec",
  name: "Aztec Code",
  category: "2d",
  specStandards: "ISO/IEC 24778",
  quietZone: "None required (1 module helps some scanners)",
  description: "2D code with a bullseye in the centre; needs no blank margin around it. Used on tickets.",
  schema: {
    inputType: "textarea",
    placeholder: "e.g. M1DESMARAIS/LUC   E123456 YULFRALH 0432 123Y012A0001",
    regex: /\S/,
    // any non-blank text; line breaks allowed
    errorMessage: "Aztec Code payload cannot be empty.",
    defaultPayload: "BOARDING_PASS_ETKT_987654321_GATE_B12",
    autoChecksum: false
  },
  controls: [
    {
      id: "scale",
      type: "slider",
      label: "Size",
      min: 2,
      max: 8,
      default: 4
    },
    {
      id: "padding",
      type: "slider",
      label: "Space around the code",
      min: 0,
      max: 40,
      // 5 modules: the same margin the earlier half-module padding drew at 10 (UCM-DM-02).
      default: 5,
      unit: "x"
      // modules; js/core/engine.js converts to bwip-js units (2 per module for this format)
    }
  ],
  async render(targets, payload, options, engineUtils) {
    if (targets.canvas) targets.canvas.style.display = "block";
    if (targets.container) targets.container.style.display = "none";
    return engineUtils.renderBwip(targets.canvas, {
      bcid: "azteccode",
      text: payload,
      scale: options.scale || 4,
      paddingwidth: options.padding !== void 0 ? options.padding : 5,
      paddingheight: options.padding !== void 0 ? options.padding : 5
    });
  }
};

// js/generators/2d/pdf417.js
var pdf417_default = {
  id: "pdf417",
  name: "PDF417 (Stacked 2D)",
  category: "2d",
  specStandards: "ISO/IEC 15438",
  quietZone: "2 modules on every side",
  description: "Stacked linear 2D barcode format for multi-line text and structured records. This tool encodes the text you provide; it does not create application-specific data formats.",
  schema: {
    inputType: "textarea",
    placeholder: "e.g. ORDER:10482\nBATCH:2026-10\nZONE:A3",
    regex: /\S/,
    // any non-blank text; line breaks are preserved
    errorMessage: "PDF417 payload cannot be empty.",
    defaultPayload: "ORDER:10482\nBATCH:2026-10\nZONE:A3",
    autoChecksum: false
  },
  controls: [
    {
      id: "scale",
      type: "slider",
      label: "Size",
      min: 1,
      max: 5,
      default: 3
    },
    {
      // 0 = Auto. The studio narrows the range per payload via controlHints() below.
      id: "columns",
      type: "slider",
      label: "Data Columns",
      min: 0,
      max: 30,
      default: 0,
      autoValue: 0
    },
    {
      id: "padding",
      type: "slider",
      label: "Space around the code",
      min: 0,
      max: 40,
      default: 10,
      unit: "x"
      // modules (bar widths): bwip-js padding is in points = modules
    }
  ],
  /**
   * Useful column range for this payload, measured with bwip-js (size only, no drawing).
   * Fewer columns = more rows, so 1 column turns a short payload into a tall block.
   *  - min: fewest columns that keep the symbol at least as wide as it is tall
   *  - max: columns beyond this add width without removing any rows
   *  - auto: the column count bwip-js picks when none is given
   * Cached per payload; returns null if bwip-js isn't loaded or the payload can't encode at all.
   */
  columnLayout(payload, bwip) {
    if (!bwip || typeof bwip.raw !== "function" || !payload) return null;
    if (this._layoutCache && this._layoutCache.payload === payload) return this._layoutCache.layout;
    const size = (columns) => {
      try {
        const sym = bwip.raw({ bcid: "pdf417", text: payload, ...columns ? { columns } : {} })[0];
        return { w: sym.pixx, h: sym.pixy };
      } catch (e) {
        return null;
      }
    };
    let layout = null;
    const sizes = [];
    for (let c = 1; c <= 30; c++) sizes[c] = size(c);
    const fits = (c) => sizes[c] !== null;
    const widest = sizes[30] || [...sizes].reverse().find(Boolean);
    const auto = size(0);
    if (widest && auto) {
      let min = 30;
      for (let c = 1; c <= 30; c++) {
        if (fits(c) && sizes[c].h <= sizes[c].w) {
          min = c;
          break;
        }
      }
      let max = 30;
      for (let c = min; c <= 30; c++) {
        if (fits(c) && sizes[c].h === widest.h) {
          max = c;
          break;
        }
      }
      const autoCols = Math.round((auto.w - 69) / 17);
      layout = { min, max: Math.max(max, min), auto: Math.min(Math.max(autoCols, 1), 30) };
    }
    this._layoutCache = { payload, layout };
    return layout;
  },
  /** Slider range and Auto value for the studio (see renderDynamicControls / applyControlHints). */
  controlHints(payload, options, bwip) {
    const layout = this.columnLayout(payload, bwip);
    if (!layout) return null;
    return { columns: { min: layout.min, max: layout.max, autoValue: layout.auto } };
  },
  async render(targets, payload, options, engineUtils) {
    if (targets.canvas) targets.canvas.style.display = "block";
    if (targets.container) targets.container.style.display = "none";
    const renderOpts = {
      bcid: "pdf417",
      text: payload,
      scale: options.scale || 3,
      paddingwidth: options.padding !== void 0 ? options.padding : 10,
      paddingheight: options.padding !== void 0 ? options.padding : 10
    };
    if (options.columns && Number(options.columns) > 0) {
      const layout = this.columnLayout(payload, engineUtils.bwip);
      const wanted = Number(options.columns);
      renderOpts.columns = layout ? Math.min(Math.max(wanted, layout.min), layout.max) : wanted;
    }
    return engineUtils.renderBwip(targets.canvas, renderOpts);
  }
};

// js/core/print-size.js
var POINT_MM = 25.4 / 72;
function moduleMmOf(generator) {
  return Number(generator?.moduleMm) || POINT_MM;
}
function bwipHeightMm(mm2, moduleMm) {
  return Number(mm2) * POINT_MM / (Number(moduleMm) || POINT_MM);
}
function pngDpiFor(generator, scale) {
  return 25.4 * (Number(scale) || 3) / moduleMmOf(generator);
}
function svgWithPrintSize(svg, generator, scale) {
  const vb = /viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"/.exec(svg);
  const start = svg.indexOf("<svg");
  if (!vb || start < 0) return svg;
  const mmPerUnit = moduleMmOf(generator) / (Number(scale) || 3);
  const w = +(Number(vb[1]) * mmPerUnit).toFixed(3);
  const h = +(Number(vb[2]) * mmPerUnit).toFixed(3);
  const end = svg.indexOf(">", start);
  const tag = svg.slice(start, end).replace(/\s(width|height)="[^"]*"/g, "");
  return svg.slice(0, start) + `${tag} width="${w}mm" height="${h}mm"` + svg.slice(end);
}
var crcTable = null;
function crc32(bytes) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 4294967295;
  for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 255] ^ crc >>> 8;
  return (crc ^ 4294967295) >>> 0;
}
function pngBytesWithDpi(bytes, dpi) {
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  if (bytes.length < 33 || sig.some((b, i) => bytes[i] !== b)) return bytes;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks = [];
  let o = 8;
  while (o + 12 <= bytes.length) {
    const len = view.getUint32(o);
    const type = String.fromCharCode(bytes[o + 4], bytes[o + 5], bytes[o + 6], bytes[o + 7]);
    if (type !== "pHYs") chunks.push({ type, start: o, end: o + 12 + len });
    o += 12 + len;
    if (type === "IEND") break;
  }
  if (!chunks.length || chunks[0].type !== "IHDR") return bytes;
  const ppm = Math.round(Number(dpi) / 0.0254);
  const phys = new Uint8Array(21);
  const pv = new DataView(phys.buffer);
  pv.setUint32(0, 9);
  phys.set([112, 72, 89, 115], 4);
  pv.setUint32(8, ppm);
  pv.setUint32(12, ppm);
  phys[16] = 1;
  pv.setUint32(17, crc32(phys.subarray(4, 17)));
  const parts = [bytes.subarray(0, 8), bytes.subarray(chunks[0].start, chunks[0].end), phys];
  for (const c of chunks.slice(1)) parts.push(bytes.subarray(c.start, c.end));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
function pngDataUrlWithDpi(dataUrl, dpi) {
  const base64 = dataUrl.split(",")[1] || "";
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const out = pngBytesWithDpi(bytes, dpi);
  let s = "";
  for (let i = 0; i < out.length; i += 32768) s += String.fromCharCode.apply(null, out.subarray(i, i + 32768));
  return "data:image/png;base64," + btoa(s);
}

// js/generators/retail/ean-13.js
var ean_13_default = {
  id: "ean-13",
  name: "EAN-13 (International Retail)",
  category: "retail",
  specStandards: "GS1 General Specifications",
  quietZone: "11x left, 7x right",
  moduleMm: 0.33,
  // GS1 recommended X-dimension (100% size) (js/core/print-size.js)
  description: "Thirteen-digit retail GTIN format with a GS1 prefix, company and item references, and a Mod-10 check digit. The prefix does not identify a product's country of origin.",
  schema: {
    inputType: "text",
    placeholder: "e.g. 590123412345 (12 or 13 digits)",
    regex: /^[0-9]{12,13}$/,
    errorMessage: "EAN-13 requires exactly 12 digits (check digit will be computed) or 13 valid digits.",
    defaultPayload: "590123412345",
    autoChecksum: true,
    computeChecksum: (val) => computeEan13(val),
    // A full-length code must carry the correct GS1 check digit; never encode a wrong one.
    validate: (val) => {
      if (val.length !== 13) return null;
      const correct = computeEan13(val.slice(0, 12));
      return correct === val ? null : `Wrong check digit: the 13th digit should be ${correct.slice(-1)}, not ${val.slice(-1)}.`;
    }
  },
  // Batch window (js/v2-studio.js).
  batch: { digits: 12, hint: "The number GS1 gave your company." },
  controls: [
    {
      id: "includetext",
      type: "toggle",
      label: "Show the text under the bars",
      default: true
    },
    {
      id: "height",
      type: "slider",
      label: "Bar Height",
      min: 20,
      max: 70,
      step: 0.05,
      default: 22.85,
      // GS1 nominal bar height at 100% size (General Specifications R26.0, 5.2.3.2)
      unit: "mm",
      warnBelow: { value: 22.85, text: "Below GS1's minimum bar height (22.85 mm at 100% size). GS1 allows shorter (truncated) bars only when a full-height barcode cannot fit; they lose omnidirectional scanning at the checkout." }
    },
    {
      id: "scale",
      type: "slider",
      label: "Size",
      min: 1,
      max: 5,
      default: 3
    },
    {
      id: "padding",
      type: "slider",
      label: "Space around the code",
      min: 0,
      max: 40,
      default: 10,
      unit: "x"
      // modules (bar widths): bwip-js padding is in points = modules
    }
  ],
  async render(targets, payload, options, engineUtils) {
    if (targets.canvas) targets.canvas.style.display = "block";
    if (targets.container) targets.container.style.display = "none";
    let finalPayload = payload;
    if (payload.length === 12) {
      finalPayload = computeEan13(payload);
    }
    return engineUtils.renderBwip(targets.canvas, {
      bcid: "ean13",
      text: finalPayload,
      scale: options.scale || 3,
      height: bwipHeightMm(options.height || 22.85, this.moduleMm),
      // bars print this many mm tall
      includetext: options.includetext !== false,
      guardwhitespace: options.includetext !== false,
      // ">" quiet-zone marker only alongside the digits
      barcolor: options.barcolor,
      backgroundcolor: options.backgroundcolor,
      transparentBg: options.transparentBg,
      paddingwidth: options.padding !== void 0 ? options.padding : 10,
      paddingheight: options.padding !== void 0 ? options.padding : 10
    });
  }
};

// js/generators/retail/upc-a.js
var upc_a_default = {
  id: "upc-a",
  name: "UPC-A (North American Retail)",
  category: "retail",
  specStandards: "GS1 General Specifications",
  quietZone: "9x left, 9x right",
  moduleMm: 0.33,
  // GS1 recommended X-dimension (100% size) (js/core/print-size.js)
  description: "12-digit retail barcode used mainly in the United States and Canada.",
  schema: {
    inputType: "text",
    placeholder: "e.g. 01234567890 (11 or 12 digits)",
    regex: /^[0-9]{11,12}$/,
    errorMessage: "UPC-A requires exactly 11 digits (check digit will be computed) or 12 valid digits.",
    defaultPayload: "01234567890",
    autoChecksum: true,
    computeChecksum: (val) => computeUpcA(val),
    // A full-length code must carry the correct GS1 check digit; never encode a wrong one.
    validate: (val) => {
      if (val.length !== 12) return null;
      const correct = computeUpcA(val.slice(0, 11));
      return correct === val ? null : `Wrong check digit: the 12th digit should be ${correct.slice(-1)}, not ${val.slice(-1)}.`;
    }
  },
  // Batch window (js/v2-studio.js).
  batch: { digits: 11, hint: "The company number GS1 gave you for UPC barcodes." },
  controls: [
    {
      id: "includetext",
      type: "toggle",
      label: "Show the text under the bars",
      default: true
    },
    {
      id: "height",
      type: "slider",
      label: "Bar Height",
      min: 20,
      max: 70,
      step: 0.05,
      default: 22.85,
      // GS1 nominal bar height at 100% size (General Specifications R26.0, 5.2.3.2)
      unit: "mm",
      warnBelow: { value: 22.85, text: "Below GS1's minimum bar height (22.85 mm at 100% size). GS1 allows shorter (truncated) bars only when a full-height barcode cannot fit; they lose omnidirectional scanning at the checkout." }
    },
    {
      id: "scale",
      type: "slider",
      label: "Size",
      min: 1,
      max: 5,
      default: 3
    },
    {
      id: "padding",
      type: "slider",
      label: "Space around the code",
      min: 0,
      max: 40,
      default: 10,
      unit: "x"
      // modules (bar widths): bwip-js padding is in points = modules
    }
  ],
  async render(targets, payload, options, engineUtils) {
    if (targets.canvas) targets.canvas.style.display = "block";
    if (targets.container) targets.container.style.display = "none";
    let finalPayload = payload;
    if (payload.length === 11) {
      finalPayload = computeUpcA(payload);
    }
    return engineUtils.renderBwip(targets.canvas, {
      bcid: "upca",
      text: finalPayload,
      scale: options.scale || 3,
      height: bwipHeightMm(options.height || 22.85, this.moduleMm),
      // bars print this many mm tall
      includetext: options.includetext !== false,
      // No ">" quiet-zone marker: UPC-A prints its check digit outside the right guard, exactly where
      // bwip-js draws the marker, so the two overlapped (owner phone test 2026-12-11).
      guardwhitespace: false,
      barcolor: options.barcolor,
      backgroundcolor: options.backgroundcolor,
      transparentBg: options.transparentBg,
      paddingwidth: options.padding !== void 0 ? options.padding : 10,
      paddingheight: options.padding !== void 0 ? options.padding : 10
    });
  }
};

// js/generators/retail/isbn.js
function readIsbn(val) {
  const text = String(val).trim();
  const count = text.replace(/\D/g, "").length;
  const addon = count >= 17 ? /\s+([0-9]{5})$/.exec(text) : null;
  const typed = addon ? text.slice(0, addon.index) : text;
  const digits = typed.replace(/\D/g, "");
  if (digits.length !== 12 && digits.length !== 13) return null;
  const check = String(calculateMod10(digits.slice(0, 12)));
  return {
    typed,
    digits,
    check,
    addon: addon ? addon[1] : "",
    // bwip-js "isbn" (the "ISBN ..." line) takes only full hyphenation, with or without the last digit.
    hyphenated: /^97[89](?:-[0-9]+){3}$/.test(typed) && digits.length === 12 || /^97[89](?:-[0-9]+){3}-[0-9]$/.test(typed) && digits.length === 13
  };
}
var isbn_default = {
  id: "isbn",
  name: "ISBN-13 (Book Publishing)",
  category: "retail",
  specStandards: "ISBN: ISO 2108; drawn as EAN-13 (GS1)",
  quietZone: "11x left, 7x right",
  moduleMm: 0.33,
  // GS1 recommended X-dimension (100% size; ISBN is an EAN-13) (js/core/print-size.js)
  description: "Book number (978 or 979) drawn as an EAN-13 barcode, with an optional 5-digit price add-on.",
  schema: {
    inputType: "text",
    placeholder: "e.g. 978-0-306-40615-7 or 9780306406157",
    regex: /^(?:97[89][-\s]?[0-9]{1,5}[-\s]?[0-9]{1,7}[-\s]?[0-9]{1,6}[-\s]?[0-9]|97[89][0-9]{10})(?:\s+[0-9]{5})?$/,
    errorMessage: "Enter a valid 13-digit ISBN starting with 978 or 979 (hyphens allowed, optional 5-digit price addon).",
    defaultPayload: "978-0-306-40615-7",
    autoChecksum: true,
    // Reject a wrong length or a wrong ISBN-13 check digit instead of encoding it.
    validate(val) {
      const isbn = readIsbn(val);
      if (!isbn) return this.errorMessage;
      const last = isbn.digits[12];
      return !last || last === isbn.check ? null : `Wrong ISBN check digit: the last digit should be ${isbn.check}, not ${last}.`;
    },
    /** The ISBN as printed: with the calculated last digit when it was left off. */
    completeNumber(val) {
      const isbn = readIsbn(val);
      if (!isbn || isbn.digits.length === 13) return val;
      const separators = isbn.typed.match(/[-\s]/g) || [];
      return `${isbn.typed}${separators.length === 3 ? separators[2] : ""}${isbn.check}${isbn.addon ? ` ${isbn.addon}` : ""}`;
    },
    /** The 5-digit price code typed after the ISBN, or ''. */
    typedAddon: (val) => readIsbn(val)?.addon || "",
    /** Whether the "ISBN ..." line can be printed above the bars (it needs the agency's hyphens). */
    hasIsbnLine: (val) => Boolean(readIsbn(val)?.hyphenated)
  },
  // Batch window (js/v2-studio.js).
  batch: { list: ["978-3-16-148410-0", "978-0-306-40615-7"], listOnly: true },
  controls: [
    {
      id: "addon",
      type: "isbn-price",
      // menu, price box and locked code box: js/core/isbn-price.js
      label: "Price barcode",
      default: ""
    },
    {
      // GS1 General Specifications: the add-on stays out of the 7-module margin and no more than 12 modules away.
      id: "addongap",
      // shown only while there is a price barcode (js/core/isbn-price.js)
      type: "slider",
      label: "Gap to the price barcode",
      min: 7,
      max: 12,
      default: 9,
      unit: "x",
      warnAbove: { value: 10, text: "Some scanners, including the one on this site, miss the price barcode when the gap is wider than 10." }
    },
    {
      id: "includetext",
      type: "toggle",
      label: "Show the text under the bars",
      default: true
    },
    {
      id: "height",
      type: "slider",
      label: "Bar Height",
      min: 20,
      max: 60,
      step: 0.05,
      default: 22.85,
      // GS1 nominal bar height at 100% size (ISBN is an EAN-13)
      unit: "mm",
      warnBelow: { value: 22.85, text: "Below GS1's minimum bar height (22.85 mm at 100% size). GS1 allows shorter (truncated) bars only when a full-height barcode cannot fit; they lose omnidirectional scanning at the checkout." }
    },
    {
      id: "scale",
      type: "slider",
      label: "Size",
      min: 1,
      max: 5,
      default: 3
    },
    {
      id: "padding",
      type: "slider",
      label: "Space around the code",
      min: 0,
      max: 40,
      default: 10,
      unit: "x"
      // modules (bar widths): bwip-js padding is in points = modules
    }
  ],
  async render(targets, payload, options, engineUtils) {
    if (targets.canvas) targets.canvas.style.display = "block";
    if (targets.container) targets.container.style.display = "none";
    const isbn = readIsbn(payload);
    if (!isbn) throw new Error(this.schema.errorMessage);
    if (!isbn.addon && options.addonError) throw new Error(options.addonError);
    const fromControl = /^[0-9]{5}$/.test((options.addon || "").trim()) ? options.addon.trim() : "";
    const addon = isbn.addon || fromControl;
    const unHyphenated = !isbn.hyphenated;
    const number = unHyphenated ? isbn.digits.slice(0, 12) + isbn.check : isbn.typed;
    const cleanText = addon ? `${number} ${addon}` : number;
    return engineUtils.renderBwip(targets.canvas, {
      bcid: unHyphenated ? "ean13" : "isbn",
      text: cleanText,
      // "ISBN [addon]" — both bcids take the add-on after a space
      scale: options.scale || 3,
      height: bwipHeightMm(options.height || 22.85, this.moduleMm),
      // bars print this many mm tall
      includetext: options.includetext !== false,
      ...addon ? { addongap: options.addongap || 9 } : {},
      // "ISBN 978-…" line above the barcode: 9 point or larger (BISG Barcoding Guidelines, updated Aug 2025).
      // bwip-js sizes text in points of a 1-point module; our module is 0.330 mm (0.935 pt), so the default
      // 8.5 printed at about 7.9 pt. 9.7 gives about 9.07 pt at 100% (owner option 1, 2026-12-01).
      ...unHyphenated ? {} : { isbntextsize: 9.7 },
      guardwhitespace: options.includetext !== false,
      // ">" quiet-zone marker only alongside the digits
      paddingwidth: options.padding !== void 0 ? options.padding : 10,
      paddingheight: options.padding !== void 0 ? options.padding : 10
    });
  }
};

// js/generators/logistics/code-128.js
var code_128_default = {
  id: "code-128",
  name: "Code 128 (Logistics & Inventory)",
  category: "logistics",
  specStandards: "ISO/IEC 15417",
  quietZone: "10x narrow bar, each side",
  description: "Linear barcode for letters, digits and symbols (all 128 ASCII characters). Common on shipping and inventory labels.",
  schema: {
    inputType: "text",
    placeholder: "e.g. SHIP-TRACK-889912",
    regex: /^[\x20-\x7E]+$/,
    errorMessage: "Code 128 supports printable ASCII characters.",
    defaultPayload: "LOGISTICS-2026-X99",
    autoChecksum: false
  },
  controls: [
    {
      id: "includetext",
      type: "toggle",
      label: "Show the text under the bars",
      default: true
    },
    {
      id: "height",
      type: "slider",
      label: "Bar Height",
      min: 15,
      max: 80,
      default: 35,
      unit: "mm"
    },
    {
      id: "textheight",
      type: "slider",
      label: "Text size",
      min: 2,
      // GS1's advice for the text next to a barcode: at least 2 mm high (General Specifications 26.0, 4.14)
      max: 5.5,
      step: 0.1,
      default: 3.1,
      unit: "mm"
    },
    {
      id: "scale",
      type: "slider",
      label: "Size",
      min: 1,
      max: 5,
      default: 3
    },
    {
      id: "padding",
      type: "slider",
      label: "Space around the code",
      min: 0,
      max: 40,
      default: 10,
      unit: "x"
      // modules (bar widths): bwip-js padding is in points = modules
    }
  ],
  async render(targets, payload, options, engineUtils) {
    if (targets.canvas) targets.canvas.style.display = "block";
    if (targets.container) targets.container.style.display = "none";
    return engineUtils.renderBwip(targets.canvas, {
      bcid: "code128",
      text: payload,
      scale: options.scale || 3,
      height: options.height || 35,
      includetext: options.includetext !== false,
      textsize: 13 * (options.textheight || 3.1) / 3.1,
      // 13 points print 3.1 mm high
      textyoffset: Math.min(0, (3.1 - (options.textheight || 3.1)) / 2),
      // larger text moves down, clear of the bars
      textxalign: "center",
      guardwhitespace: true,
      paddingwidth: options.padding !== void 0 ? options.padding : 10,
      paddingheight: options.padding !== void 0 ? options.padding : 10
    });
  }
};

// js/generators/logistics/itf-14.js
var itf_14_default = {
  id: "itf-14",
  name: "ITF-14 (Shipping Outer Case)",
  category: "logistics",
  specStandards: "GS1 General Specifications (ITF: ISO/IEC 16390)",
  quietZone: "10x narrow bar, inside the bearer bars",
  moduleMm: 0.495,
  // GS1 minimum and recommended X-dimension for ITF-14 (js/core/print-size.js)
  description: "14-digit barcode (GTIN-14) with a frame of bearer bars, for outer cartons and cases.",
  schema: {
    inputType: "text",
    placeholder: "e.g. 1001234567890 (13 or 14 digits)",
    regex: /^[0-9]{13,14}$/,
    errorMessage: "ITF-14 requires exactly 13 digits (check digit will be computed) or 14 valid digits.",
    defaultPayload: "1001234567890",
    autoChecksum: true,
    computeChecksum: (val) => computeItf14(val),
    // A full-length code must carry the correct GS1 check digit; never encode a wrong one.
    validate: (val) => {
      if (val.length !== 14) return null;
      const correct = computeItf14(val.slice(0, 13));
      return correct === val ? null : `Wrong check digit: the 14th digit should be ${correct.slice(-1)}, not ${val.slice(-1)}.`;
    }
  },
  // Batch window (js/v2-studio.js).
  batch: { digits: 13, hint: "A packaging digit from 1 to 8, then the number GS1 gave your company." },
  controls: [
    {
      id: "includetext",
      type: "toggle",
      label: "Show the text under the bars",
      default: true
    },
    {
      id: "height",
      type: "slider",
      label: "Bar Height",
      min: 25,
      max: 80,
      default: 40,
      unit: "mm",
      warnBelow: { value: 31.75, text: "Below GS1's minimum bar height for ITF-14 in general distribution (31.75 mm)." }
    },
    {
      id: "textheight",
      type: "slider",
      label: "Text size",
      min: 2,
      // GS1's advice for the text next to a barcode: at least 2 mm high (General Specifications 26.0, 4.14)
      max: 8,
      step: 0.1,
      default: 4.3,
      unit: "mm"
    },
    {
      id: "scale",
      type: "slider",
      label: "Size",
      min: 1,
      max: 5,
      default: 3
    },
    {
      id: "padding",
      type: "slider",
      label: "Space around the code",
      min: 0,
      max: 40,
      default: 10,
      unit: "x"
      // modules (bar widths): bwip-js padding is in points = modules
    }
  ],
  async render(targets, payload, options, engineUtils) {
    if (targets.canvas) targets.canvas.style.display = "block";
    if (targets.container) targets.container.style.display = "none";
    let finalPayload = payload;
    if (payload.length === 13) {
      finalPayload = computeItf14(payload);
    }
    return engineUtils.renderBwip(targets.canvas, {
      bcid: "itf14",
      text: finalPayload,
      scale: options.scale || 3,
      height: bwipHeightMm(options.height || 40, this.moduleMm),
      // bars print this many mm tall
      includetext: options.includetext !== false,
      textsize: 13 * (options.textheight || 4.3) / 4.3,
      // 13 points print 4.3 mm high
      textxalign: "center",
      textyoffset: -5,
      // GS1 5.3.2.2: at least 1.02 mm between the frame and the number
      guardwhitespace: true,
      paddingwidth: options.padding !== void 0 ? options.padding : 10,
      paddingheight: options.padding !== void 0 ? options.padding : 10
    });
  }
};

// js/generators/logistics/code-39.js
var code_39_default = {
  id: "code-39",
  name: "Code 39 (Asset & Inventory)",
  category: "logistics",
  specStandards: "ISO/IEC 16388",
  quietZone: "10x narrow bar, each side",
  description: "Linear barcode for uppercase letters, digits and a few symbols (- . $ / + % and space). Common on asset tags and older inventory systems.",
  schema: {
    inputType: "text",
    placeholder: "e.g. ASSET-998812",
    regex: /^[0-9A-Z\-\.\ \$\/\+\%]+$/,
    errorMessage: "Code 39 supports uppercase A–Z, digits 0–9, and symbols (- . $ / + % space).",
    defaultPayload: "ASSET-100294",
    autoChecksum: false
  },
  controls: [
    {
      id: "includetext",
      type: "toggle",
      label: "Show the text under the bars",
      default: true
    },
    {
      id: "includecheck",
      type: "toggle",
      label: "Include Mod-43 Check Digit",
      default: false
    },
    {
      id: "height",
      type: "slider",
      label: "Bar Height",
      min: 15,
      max: 80,
      default: 35,
      unit: "mm"
    },
    {
      id: "textheight",
      type: "slider",
      label: "Text size",
      min: 2,
      // GS1's advice for the text next to a barcode: at least 2 mm high (General Specifications 26.0, 4.14)
      max: 5.5,
      step: 0.1,
      default: 3.1,
      unit: "mm"
    },
    {
      id: "scale",
      type: "slider",
      label: "Size",
      min: 1,
      max: 5,
      default: 3
    },
    {
      id: "padding",
      type: "slider",
      label: "Space around the code",
      min: 0,
      max: 40,
      default: 10,
      unit: "x"
      // modules (bar widths): bwip-js padding is in points = modules
    }
  ],
  async render(targets, payload, options, engineUtils) {
    if (targets.canvas) targets.canvas.style.display = "block";
    if (targets.container) targets.container.style.display = "none";
    return engineUtils.renderBwip(targets.canvas, {
      bcid: "code39",
      text: payload.toUpperCase(),
      scale: options.scale || 3,
      height: options.height || 35,
      includetext: options.includetext !== false,
      textsize: 13 * (options.textheight || 3.1) / 3.1,
      // 13 points print 3.1 mm high
      textyoffset: Math.min(0, (3.1 - (options.textheight || 3.1)) / 2),
      // larger text moves down, clear of the bars
      includecheck: Boolean(options.includecheck),
      includecheckintext: Boolean(options.includecheck),
      textxalign: "center",
      guardwhitespace: true,
      paddingwidth: options.padding !== void 0 ? options.padding : 10,
      paddingheight: options.padding !== void 0 ? options.padding : 10
    });
  }
};

// js/generators/registry.js
var registry = /* @__PURE__ */ new Map();
function registerGenerator(plugin) {
  if (!plugin || !plugin.id) {
    throw new Error("Invalid generator plugin: missing id");
  }
  registry.set(plugin.id, plugin);
}
function getGenerator(id) {
  return registry.get(id);
}
registerGenerator(qr_code_default);
registerGenerator(data_matrix_default);
registerGenerator(gs1_data_matrix_default);
registerGenerator(aztec_default);
registerGenerator(pdf417_default);
registerGenerator(ean_13_default);
registerGenerator(upc_a_default);
registerGenerator(isbn_default);
registerGenerator(code_128_default);
registerGenerator(itf_14_default);
registerGenerator(code_39_default);

// js/export/image-exporter.js
function applySvgCornerRadius(svgString, radius) {
  return svgWithRoundedCorners(svgString, radius);
}
var KEEP_FILE_MS = 6e4;
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), KEEP_FILE_MS);
}
function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
async function exportHighResPng({ generator, payload, options, scaleFactor = 1, logoDataUrl = "" }) {
  if (!generator || !payload) {
    throw new Error("Generator and payload are required for export.");
  }
  const filename = `${generator.id}-${scaleFactor}x-${Date.now()}.png`;
  const cornerRadius = Number(options.cornerRadius) || 0;
  if (generator.id === "qr-code") {
    const blob = await engine.renderStyledQr(options, { data: payload, image: logoDataUrl, scale: scaleFactor });
    downloadBlob(blob, filename);
    return { success: true, filename };
  }
  const offscreenCanvas = document.createElement("canvas");
  const baseScale = Number(options.scale) || 3;
  const is2DCode = generator.category === "2d";
  const scaledOptions = {
    ...options,
    scale: baseScale * scaleFactor,
    cornerRadius: cornerRadius * scaleFactor
  };
  if (!is2DCode && options.height !== void 0) {
    scaledOptions.height = Number(options.height);
  }
  await engine.render(generator, payload, scaledOptions, { canvas: offscreenCanvas });
  const dataUrl = pngDataUrlWithDpi(offscreenCanvas.toDataURL("image/png"), pngDpiFor(generator, scaledOptions.scale));
  downloadDataUrl(dataUrl, filename);
  return { success: true, filename };
}
async function exportVectorSvg({ generator, payload, options, logoDataUrl = "" }) {
  if (!generator || !payload) {
    throw new Error("Generator and payload are required for SVG export.");
  }
  const filename = `${generator.id}-${Date.now()}.svg`;
  const cornerRadius = Number(options.cornerRadius) || 0;
  if (generator.id === "qr-code") {
    if (engine.currentQrInstance) {
      const blob2 = await engine.currentQrInstance.getRawData("svg");
      if (cornerRadius > 0) {
        const rawSvg = await blob2.text();
        const roundedSvg = applySvgCornerRadius(rawSvg, cornerRadius);
        const roundedBlob = new Blob([roundedSvg], { type: "image/svg+xml;charset=utf-8" });
        downloadBlob(roundedBlob, filename);
        return { success: true, filename };
      }
      downloadBlob(blob2, filename);
      return { success: true, filename };
    }
  }
  let svgString = await engine.renderSVG(generator, payload, options);
  if (cornerRadius > 0) {
    svgString = applySvgCornerRadius(svgString, cornerRadius);
  }
  svgString = svgWithPrintSize(svgString, generator, Number(options.scale) || 3);
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  downloadBlob(blob, filename);
  return { success: true, filename };
}

// js/core/size-marks.js
var SVG = "http://www.w3.org/2000/svg";
var LINE = "#d92335";
function inkBox(canvas, { all = false, not = false, bar = "#000000" } = {}) {
  const { width, height } = canvas;
  if (!width || !height) return null;
  const px = new Uint32Array(canvas.getContext("2d").getImageData(0, 0, width, height).data.buffer);
  const probe = document.createElement("canvas").getContext("2d");
  probe.fillStyle = bar;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  const ink = (x, y) => {
    const v = px[y * width + x];
    if (v >>> 24 < 128) return false;
    const same = Math.abs((v & 255) - r) + Math.abs((v >>> 8 & 255) - g) + Math.abs((v >>> 16 & 255) - b) < 60;
    return same !== not;
  };
  if (all) {
    const box = { left: width, right: 0, top: height, bottom: 0 };
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (!ink(x, y)) continue;
        box.left = Math.min(box.left, x);
        box.right = Math.max(box.right, x + 1);
        box.top = Math.min(box.top, y);
        box.bottom = y + 1;
      }
    }
    return box.right ? box : null;
  }
  let best = { from: 0, length: 0 };
  let from = 0;
  const hasInk = (y) => {
    for (let x = 0; x < width; x++) if (ink(x, y)) return true;
    return false;
  };
  const sameAsAbove = (y) => {
    for (let x = 0; x < width; x++) if (ink(x, y) !== ink(x, y - 1)) return false;
    return true;
  };
  for (let y = 1; y <= height; y++) {
    if (y < height && sameAsAbove(y)) continue;
    if (y - from > best.length && hasInk(from)) best = { from, length: y - from };
    from = y;
  }
  if (!best.length) return null;
  const row = best.from + (best.length >> 1);
  const spans = /* @__PURE__ */ new Map();
  let left = -1;
  let right = 0;
  for (let x = 0; x < width; x++) {
    if (!ink(x, row)) continue;
    if (left < 0) left = x;
    right = x + 1;
    let top2 = row;
    let bottom2 = row + 1;
    while (top2 > 0 && ink(x, top2 - 1)) top2--;
    while (bottom2 < height && ink(x, bottom2)) bottom2++;
    const key = `${top2} ${bottom2}`;
    spans.set(key, (spans.get(key) || 0) + 1);
  }
  const [top, bottom] = [...spans].sort((a, b2) => b2[1] - a[1])[0][0].split(" ").map(Number);
  return { left, right, top, bottom };
}
var mm = (value) => value.toFixed(1);
var inch = (value) => (value / 25.4).toFixed(2);
function mountSizeMarks({ stage, button }) {
  if (!stage || !button) return { draw() {
  }, clear() {
  } };
  let on = false;
  let shown2 = null;
  const layer = document.createElementNS(SVG, "svg");
  layer.setAttribute("class", "size-marks");
  layer.setAttribute("aria-hidden", "true");
  layer.setAttribute("pointer-events", "none");
  const list = document.createElement("div");
  list.className = "size-list";
  list.hidden = true;
  stage.after(list);
  const add = (name, attributes, text) => {
    const node = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text) node.textContent = text;
    layer.append(node);
  };
  const line = (x1, y1, x2, y2, stroke, faint) => add("line", { x1, y1, x2, y2, stroke, "stroke-width": faint ? 1 : 1.5, ...faint ? { "stroke-dasharray": "3 3" } : {} });
  const words = (x, y, text, upright) => add("text", {
    x,
    y,
    "text-anchor": "middle",
    fill: "currentColor",
    "font-size": 12,
    "font-weight": 700,
    ...upright ? { transform: `rotate(-90 ${x} ${y})` } : {}
  }, text);
  const across = (left, right, y, to, size, stroke, below) => {
    for (const x of [left, right]) {
      line(x, y, x, to, stroke, true);
      line(x, y - 5, x, y + 5, stroke);
    }
    line(left, y, right, y, stroke);
    words((left + right) / 2, below ? y + 18 : y - 9, `${mm(size)} mm`);
  };
  const down = (top, bottom, x, to, size, stroke, after) => {
    for (const y of [top, bottom]) {
      line(x, y, to, y, stroke, true);
      line(x - 5, y, x + 5, y, stroke);
    }
    line(x, top, x, bottom, stroke);
    words(after ? x + 18 : x - 9, (top + bottom) / 2, `${mm(size)} mm`, true);
  };
  function paint() {
    layer.replaceChildren();
    layer.remove();
    const visible = Boolean(on && shown2);
    stage.classList.toggle("size-marks-on", visible);
    list.hidden = !visible;
    if (!visible) return;
    const { canvas, box, sizes } = shown2;
    stage.append(layer);
    const k = canvas.clientWidth / canvas.width;
    const x0 = canvas.offsetLeft;
    const y0 = canvas.offsetTop;
    const x1 = x0 + canvas.clientWidth;
    const y1 = y0 + canvas.clientHeight;
    const [left, right, top, bottom] = [x0 + box.left * k, x0 + box.right * k, y0 + box.top * k, y0 + box.bottom * k];
    const [code] = sizes;
    const whole = sizes.at(-1);
    across(left, right, y0 - 9, top, code.wide, LINE);
    down(top, bottom, x0 - 9, left, code.tall, LINE);
    across(x0, x1, y1 + 9, y1, whole.wide, "currentColor", true);
    down(y0, y1, x1 + 9, x1, whole.tall, "currentColor", true);
  }
  function describe(sizes) {
    const title = document.createElement("p");
    title.textContent = "Size when printed at 100%, width × height";
    const rows = document.createElement("dl");
    for (const { name, wide, tall } of sizes) {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const value = document.createElement("dd");
      const inches = document.createElement("span");
      term.textContent = name;
      value.textContent = `${mm(wide)} × ${mm(tall)} mm `;
      inches.textContent = `(${inch(wide)} × ${inch(tall)} in)`;
      value.append(inches);
      row.append(term, value);
      rows.append(row);
    }
    list.replaceChildren(title, rows);
  }
  new ResizeObserver(() => {
    if (on && shown2) paint();
  }).observe(stage);
  button.addEventListener("click", () => {
    on = !on;
    button.setAttribute("aria-pressed", String(on));
    button.classList.toggle("active", on);
    paint();
  });
  return {
    /** Measure the barcode that `canvas` shows now. */
    draw(canvas, generator, { scale, height, includetext, barcolor = "#000000", backgroundcolor }) {
      const hex = (colour) => `#${String(colour).replace("#", "")}`;
      const flat = generator.category === "2d";
      const box = inkBox(canvas, { all: flat, bar: hex(barcolor) });
      button.hidden = false;
      button.disabled = false;
      shown2 = null;
      if (box) {
        const perPixel = moduleMmOf(generator) / (Number(scale) || 3);
        const sizeOf = (name, b) => ({ name, wide: (b.right - b.left) * perPixel, tall: (b.bottom - b.top) * perPixel });
        const code = sizeOf(flat ? "Code" : generator.id === "itf-14" ? "Black frame" : "Bars", box);
        if (!flat && Math.abs(code.tall - Number(height)) < 2.5 * perPixel) code.tall = Number(height);
        const sizes = [code];
        if (!flat && includetext !== false) {
          const clear = !backgroundcolor || backgroundcolor === "transparent";
          sizes.push(sizeOf(["code-128", "code-39"].includes(generator.id) ? "With the text" : "With the numbers", inkBox(canvas, { all: true, not: true, bar: clear ? "#01fe02" : hex(backgroundcolor) })));
        }
        sizes.push(sizeOf("Whole image", { left: 0, top: 0, right: canvas.width, bottom: canvas.height }));
        shown2 = { canvas, box, sizes };
        describe(sizes);
      }
      paint();
    },
    /** Nothing to measure: no preview yet, or a QR code (`hideButton`), which has no set size. */
    clear(hideButton = false) {
      shown2 = null;
      button.hidden = hideButton;
      button.disabled = true;
      paint();
    }
  };
}

// js/core/isbn-price.js
var NO_PRICE_CODE = "90000";
var CURRENCIES = {
  usd: { sign: "US$", prefix: /^(?:US\s*\$|USD|\$)\s*/i, digit: "5", max: 9998 },
  cad: { sign: "CA$", prefix: /^(?:CA?\s*\$|CAD|\$)\s*/i, digit: "6", max: 9999 }
};
var OR_NO_PRICE = 'Choose the "no price" barcode instead.';
var inMoney = (cents) => `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
var problem = (error) => ({ code: "", note: "", error });
var needsPrice = (choice) => Object.hasOwn(CURRENCIES, choice);
function isbnPriceCode(choice, typed = "") {
  if (choice === NO_PRICE_CODE) return { code: NO_PRICE_CODE, note: "90000 tells shops that the barcode holds no price.", error: "" };
  if (!needsPrice(choice)) return { code: "", note: "", error: "" };
  const { sign, prefix, digit, max } = CURRENCIES[choice];
  const text = String(typed).trim().replace(prefix, "");
  if (!text) return { code: "", note: "Type the price printed on the cover, for example 19.99.", error: "" };
  const parts = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(text);
  if (!parts) return problem("Type the price as a number, for example 19.99.");
  const cents = Number(parts[1]) * 100 + Number((parts[2] || "").padEnd(2, "0"));
  if (cents === 0) return problem('Type a price above zero, or choose the "no price" barcode.');
  if (cents <= max) {
    const note = `${sign}${inMoney(cents)}: ${digit} stands for ${choice === "usd" ? "US" : "Canadian"} dollars, then the price without the dot.`;
    return { code: digit + String(cents).padStart(4, "0"), note: choice === "cad" ? `${note} Few Canadian shops use this code, so ask yours first.` : note, error: "" };
  }
  if (!parts[2] && /^[569]\d{4}$/.test(parts[1])) return problem("That looks like a finished price code. Type the price itself, for example 19.99.");
  if (choice === "cad") return problem(`Prices above CA$99.99 have no code. ${OR_NO_PRICE}`);
  if (cents === 9999) return problem(`US$99.99 has no code: the highest below $100 is $99.98. ${OR_NO_PRICE}`);
  if (cents > 49999) return problem(`Prices above US$499.99 have no code. ${OR_NO_PRICE}`);
  return { code: String(cents), note: `US$${inMoney(cents)}: from $100 the code is the price without the dot, with no 5 in front.`, error: "" };
}
function mountIsbnPrice({ choice, price, priceRow, code, codeRow, note, gapRow }, typedCode, onChange) {
  const read = () => {
    const typed = typedCode();
    if (typed) return { code: typed, error: "", missing: false, note: `The code ${typed} typed after the ISBN is used. Remove it there to choose a price here.` };
    const result = isbnPriceCode(choice.value, price.value);
    return { ...result, missing: needsPrice(choice.value) && !result.code && !result.error };
  };
  const refresh = () => {
    const result = read();
    priceRow.hidden = !needsPrice(choice.value);
    codeRow.hidden = !result.code && !needsPrice(choice.value);
    if (gapRow) gapRow.hidden = !result.code;
    code.value = result.code;
    note.textContent = result.error || result.note;
    note.hidden = !note.textContent;
    note.classList.toggle("isbn-price-error", Boolean(result.error));
    if (result.error) price.setAttribute("aria-invalid", "true");
    else price.removeAttribute("aria-invalid");
  };
  const changed = () => {
    refresh();
    onChange();
  };
  choice.addEventListener("change", changed);
  price.addEventListener("input", changed);
  refresh();
  return { read, refresh };
}

// js/core/gs1-fields.js
var EXAMPLE = { gtin: "9506000134352", expiry: "2027-12-31", batch: "ABC123", serial: "" };
function mountGs1Fields({ gtin, expiry, batch, serial, print, printText, copy }, onChange) {
  const fields = { gtin, expiry, batch, serial };
  const boxes = Object.values(fields);
  const copyLabel = copy.textContent;
  let shown2 = "";
  let timer = 0;
  for (const box of [expiry, batch, serial]) box.addEventListener("input", onChange);
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shown2);
      copy.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(printText);
      copy.textContent = "Selected: press Ctrl+C";
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      copy.textContent = copyLabel;
    }, 2e3);
  });
  return {
    boxes,
    /** { text, padded }, or { error } with the box at fault marked and focused. */
    read() {
      for (const box of boxes) box.removeAttribute("aria-invalid");
      const values = Object.fromEntries(Object.entries(fields).map(([name, box]) => [name, box.value]));
      let result = buildGs1Text(values);
      if (expiry.validity.badInput && result.field !== "gtin") {
        result = { field: "expiry", error: "Finish the expiry date, or clear it. It needs a real day, month and year." };
      }
      if (result.error) {
        fields[result.field].setAttribute("aria-invalid", "true");
        fields[result.field].focus();
      }
      return result;
    },
    show(text) {
      shown2 = text;
      printText.replaceChildren(...text.match(/\([^(]+/g).map((part) => {
        const span = document.createElement("span");
        span.textContent = part;
        return span;
      }));
      print.hidden = false;
    },
    clear() {
      for (const box of boxes) box.removeAttribute("aria-invalid");
      shown2 = "";
      print.hidden = true;
      copy.textContent = copyLabel;
    },
    example() {
      for (const [name, value] of Object.entries(EXAMPLE)) fields[name].value = value;
    }
  };
}

// js/reader/decoder.js
var VENDOR_URL = new URL("../vendor/zxing-wasm-3.1.4/", import.meta.url);
var READER_OPTIONS = Object.freeze({
  formats: [],
  tryHarder: true,
  tryRotate: true,
  tryInvert: true,
  tryDownscale: true,
  eanAddOnSymbol: "Read",
  // the small price barcode beside an ISBN
  maxNumberOfSymbols: 8
});
var LEGACY_FORMAT_NAMES = {
  "EAN-13": "EAN13",
  "EAN-8": "EAN8",
  "UPC-A": "UPCA",
  "UPC-E": "UPCE",
  rMQRCode: "RMQRCode",
  DataBarExpanded: "DataBarExp",
  DataBarLimited: "DataBarLtd"
};
var normaliseFormat = (format) => LEGACY_FORMAT_NAMES[format] || format;
var decoderPromise = null;
var decoderReady = false;
var isDecoderReady = () => decoderReady;
function loadDecoder() {
  if (decoderPromise) return decoderPromise;
  decoderPromise = new Promise((resolve, reject) => {
    if (window.ZXingWASM) return resolve(window.ZXingWASM);
    const script = document.createElement("script");
    script.src = new URL("zxing-reader.iife.js", VENDOR_URL).href;
    script.async = true;
    script.onload = () => window.ZXingWASM ? resolve(window.ZXingWASM) : reject(new Error("Reader did not initialise"));
    script.onerror = () => reject(new Error("Could not load the reader"));
    document.head.appendChild(script);
  }).then(async (zx) => {
    const wasmUrl = new URL("zxing_reader.wasm", VENDOR_URL).href;
    await zx.prepareZXingModule({
      overrides: { locateFile: (path, prefix) => path.endsWith(".wasm") ? wasmUrl : prefix + path },
      fireImmediately: true
    });
    decoderReady = true;
    return zx;
  }).catch((err) => {
    decoderPromise = null;
    throw err;
  });
  return decoderPromise;
}
function withoutAddOn(r) {
  const format = normaliseFormat(r.format);
  const main = { EAN13: 13, ISBN: 13, UPCA: 12, EAN8: 8, UPCE: 8 }[format];
  const extra = main && /^\d+$/.test(r.text) ? r.text.length - main : 0;
  if (extra !== 2 && extra !== 5) return r;
  return { ...r, isValid: r.isValid, format: r.format, text: r.text.slice(0, main), addOn: r.text.slice(main) };
}
function asUpcA(r) {
  if (normaliseFormat(r.format) === "EAN13" && /^0\d{12}$/.test(r.text)) {
    return { ...r, isValid: r.isValid, format: "UPCA", text: r.text.slice(1) };
  }
  return r;
}
async function decodeImageData(imageData, options = READER_OPTIONS) {
  const zx = await loadDecoder();
  const results = (await zx.readBarcodes(imageData, options)).map(withoutAddOn).map(asUpcA).sort((a, b) => Boolean(b.addOn) - Boolean(a.addOn));
  const seen = /* @__PURE__ */ new Set();
  return results.filter((r) => {
    if (!r.isValid) return false;
    const key = r.format + "\0" + r.text;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function toImageData(source, width, height, maxSide, scaleUp = 1, crop = null) {
  let scale = Math.min(1, maxSide / Math.max(width, height)) * scaleUp;
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = scaleUp <= 1;
  if (crop) ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, w, h);
  else ctx.drawImage(source, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

// js/reader/scan-check.js
var MAX_SIDE = 2400;
var SHOWN_CHARS = 120;
var MESSAGES = Object.freeze({
  loading: "Loading the reader…",
  reading: "Reading it back…",
  match: "It matches what you entered.",
  different: "This is different from what you entered.",
  unreadable: "Could not read it. Try more contrast between code and background, a larger size, or fewer effects.",
  failed: "The reader could not load. Check your connection and try again.",
  note: "Checked by the reader in your browser. Printers and phone cameras differ, so scan a test print too."
});
function expectedScanText(generatorId, payload) {
  const digits = String(payload).replace(/\D/g, "");
  const withCheck = (n) => digits.length === n ? digits + calculateMod10(digits) : digits;
  switch (generatorId) {
    case "ean-13":
      return withCheck(12);
    case "upc-a":
      return withCheck(11);
    case "itf-14":
      return withCheck(13);
    // ISBN-13 is printed as EAN-13; an optional 5-digit add-on is a separate symbol.
    // 12 (or 17 with the add-on) means the last digit was left off and calculated.
    case "isbn":
      return digits.length === 12 || digits.length === 17 ? digits.slice(0, 12) + calculateMod10(digits.slice(0, 12)) : digits.slice(0, 13);
    case "code-39":
      return String(payload).toUpperCase();
    // the studio draws Code 39 in capitals
    default:
      return String(payload);
  }
}
function normaliseRead(generatorId, text) {
  if (["ean-13", "upc-a", "itf-14", "isbn"].includes(generatorId)) {
    let d = String(text).replace(/\D/g, "");
    if (generatorId === "upc-a" && d.length === 13 && d.startsWith("0")) d = d.slice(1);
    return d;
  }
  return String(text).replace(/\r\n/g, "\n");
}
function readMatches(generatorId, read, expected) {
  if (read === expected) return true;
  return generatorId === "code-39" && read.length === expected.length + 1 && read.startsWith(expected);
}
async function checkScan(source, generatorId, payload) {
  const width = source.naturalWidth || source.width;
  const height = source.naturalHeight || source.height;
  const readerOptions = generatorId === "code-39" ? { ...READER_OPTIONS, formats: ["Code39Std"] } : READER_OPTIONS;
  const results = await decodeImageData(toImageData(source, width, height, MAX_SIDE), readerOptions);
  if (!results.length) return { status: "unreadable", text: "" };
  const expected = normaliseRead(generatorId, expectedScanText(generatorId, payload));
  const isGs1 = generatorId === "gs1-data-matrix";
  const same = results.find((r) => (!isGs1 || r.contentType === "GS1") && readMatches(generatorId, normaliseRead(generatorId, r.text), expected));
  return same ? { status: "match", text: same.text } : { status: "different", text: results[0].text };
}
var shown = (text) => text.length > SHOWN_CHARS ? `${text.slice(0, SHOWN_CHARS)}…` : text;
function mountScanCheck({ button, output, getSubject }) {
  let run = 0;
  let busy = false;
  const show = (main, kind) => {
    const line = document.createElement("span");
    line.className = "scan-check-main";
    line.textContent = main;
    const note = document.createElement("span");
    note.className = "scan-check-note";
    note.textContent = MESSAGES.note;
    output.replaceChildren(line, note);
    output.dataset.kind = kind;
    output.hidden = false;
  };
  const reset = () => {
    run++;
    output.hidden = true;
    output.replaceChildren();
    delete output.dataset.kind;
    if (busy) {
      busy = false;
      button.disabled = false;
    }
  };
  button.addEventListener("click", async () => {
    const subject = getSubject();
    if (!subject) return;
    const current = ++run;
    busy = true;
    button.disabled = true;
    output.hidden = false;
    output.dataset.kind = "busy";
    output.textContent = isDecoderReady() ? MESSAGES.reading : MESSAGES.loading;
    try {
      const { status, text } = await checkScan(subject.source, subject.generatorId, subject.payload);
      if (current !== run) return;
      if (status === "unreadable") show(MESSAGES.unreadable, "error");
      else show(`Read back: ${shown(text).replace(/[.\u2026]?$/, (end) => end || ".")} ${status === "match" ? MESSAGES.match : MESSAGES.different}`, status === "match" ? "ok" : "error");
    } catch {
      if (current !== run) return;
      output.textContent = MESSAGES.failed;
      output.dataset.kind = "error";
    } finally {
      if (current === run) {
        busy = false;
        button.disabled = false;
      }
    }
  });
  reset();
  return reset;
}

// js/barcode-onpage.js
var DEFAULTS = Object.freeze({ scale: 3, height: 22.85, padding: 10, includetext: true, barcolor: "#000000", backgroundcolor: "#ffffff" });
function setup(section) {
  const generator = getGenerator(section.dataset.generator);
  if (!generator) return;
  const p = section.dataset.prefix;
  const name = section.dataset.name;
  const fullLength = Number(section.dataset.fullLength);
  const startHint = section.dataset.startHint;
  const options = section.dataset.height ? { ...DEFAULTS, height: Number(section.dataset.height) } : DEFAULTS;
  const isText = section.dataset.kind === "text";
  const isLine = section.dataset.kind === "line";
  const insideBox = section.querySelector(`#${p}-inside-box`);
  const inside = section.querySelector(`#${p}-inside`);
  const el = (id) => section.querySelector(`#${p}-${id}`);
  const form = el("form");
  const input = el("number");
  const status = el("status");
  const preview = el("preview");
  const generateButton = el("generate");
  const exampleButton = el("example");
  const downloads = [...section.querySelectorAll("[data-bc-export]")];
  let revision = 0;
  let readyPayload = "";
  let isExample = false;
  const checkButton = el("check");
  const checkResult = el("check-result");
  const resetCheck = checkButton && checkResult ? mountScanCheck({
    button: checkButton,
    output: checkResult,
    getSubject: () => {
      const canvas = preview.querySelector("canvas");
      return readyPayload && canvas ? { source: canvas, generatorId: section.dataset.generator, payload: readyPayload } : null;
    }
  }) : () => {
  };
  const gs1 = el("gs1-print") && mountGs1Fields({ gtin: input, expiry: el("expiry"), batch: el("batch"), serial: el("serial"), print: el("gs1-print"), printText: el("gs1-text"), copy: el("gs1-copy") }, () => changed());
  const sizeMarks = mountSizeMarks({ stage: preview, button: el("size") });
  const disableDownloads = () => {
    resetCheck();
    downloads.forEach((button) => {
      button.disabled = true;
    });
    if (checkButton) checkButton.disabled = true;
  };
  const clearPreview = (message = "Your barcode will appear here.") => {
    const hint = document.createElement("p");
    hint.textContent = message;
    sizeMarks.clear();
    preview.replaceChildren(hint);
  };
  const fullNumber = (payload) => {
    if (generator.schema.completeNumber) return generator.schema.completeNumber(payload);
    const digits = payload.replace(/\s+/g, "");
    return generator.schema.computeChecksum && /^\d+$/.test(digits) && digits.length === fullLength - 1 ? generator.schema.computeChecksum(digits) : payload;
  };
  function changed() {
    revision++;
    readyPayload = "";
    isExample = false;
    input.removeAttribute("aria-invalid");
    gs1?.clear();
    disableDownloads();
    clearPreview();
    if (insideBox) insideBox.hidden = true;
    status.textContent = input.value ? `${isText || isLine ? "Text" : "Number"} changed. Generate to check it and update the preview.` : startHint;
    generateButton.disabled = false;
    preview.removeAttribute("aria-busy");
  }
  const priceChoice = el("price-choice");
  const priceInput = el("price");
  const price = priceChoice && mountIsbnPrice(
    { choice: priceChoice, price: priceInput, priceRow: el("price-row"), code: el("price-code"), codeRow: el("price-code-row"), note: el("price-note") },
    () => generator.schema.typedAddon(input.value),
    changed
  );
  async function generate() {
    const current = ++revision;
    readyPayload = "";
    disableDownloads();
    clearPreview();
    if (insideBox) insideBox.hidden = true;
    const typed = gs1?.read();
    if (typed?.error) {
      status.textContent = typed.error;
      return;
    }
    let payload = typed ? typed.text : input.value.trim();
    const validation = engine.validate(generator, payload);
    if (!validation.valid) {
      input.setAttribute("aria-invalid", "true");
      status.textContent = isText || isLine && !payload ? "Enter the text to encode." : section.dataset.wrongCharacters || validation.error;
      input.focus();
      return;
    }
    input.removeAttribute("aria-invalid");
    const addon = price?.read();
    if (addon && (addon.error || addon.missing)) {
      status.textContent = addon.error || 'Type the price on the cover, or choose "No price barcode".';
      priceInput.focus();
      return;
    }
    if (addon?.code && !generator.schema.typedAddon(payload)) payload = `${payload} ${addon.code}`;
    generateButton.disabled = true;
    preview.setAttribute("aria-busy", "true");
    status.textContent = "Generating your barcode…";
    try {
      const canvas = document.createElement("canvas");
      await engine.render(generator, payload, options, { canvas });
      if (current !== revision) return;
      canvas.setAttribute("role", "img");
      preview.replaceChildren(canvas);
      sizeMarks.draw(canvas, generator, options);
      readyPayload = payload;
      if (gs1) {
        canvas.setAttribute("aria-label", `${name} code: ${payload}`);
        gs1.show(payload);
        status.textContent = `${isExample ? "Demonstration only. " : ""}${typed.padded ? "Zeros were put in front of the GTIN to make 14 digits. " : ""}Ready to download.`;
      } else if (isText) {
        canvas.setAttribute("aria-label", `${name} code`);
        inside.textContent = payload;
        insideBox.hidden = false;
        status.textContent = `${isExample ? "Demonstration only. " : ""}Ready to download.`;
      } else if (isLine) {
        canvas.setAttribute("aria-label", `${name} barcode: ${payload}`);
        status.textContent = `${isExample ? "Demonstration only. " : ""}Ready to download.`;
      } else {
        const printed = fullNumber(payload);
        const calculated = printed !== payload;
        canvas.setAttribute("aria-label", `${name} barcode: ${printed}`);
        const isbnNoHyphens = section.dataset.generator === "isbn" && !generator.schema.hasIsbnLine(payload);
        status.textContent = `${isExample ? "Demonstration only. " : ""}${printed} — ${calculated ? "last digit calculated" : "check digit valid"}. Ready to download.${isbnNoHyphens ? ' To print the "ISBN …" line above the barcode, type the ISBN with the hyphens your ISBN agency gave you.' : ""}`;
      }
      downloads.forEach((button) => {
        button.disabled = false;
      });
      if (checkButton) checkButton.disabled = false;
    } catch (err) {
      if (current !== revision) return;
      clearPreview("Preview unavailable.");
      if (err?.tooLong) input.setAttribute("aria-invalid", "true");
      status.textContent = err?.tooLong ? err.message : "Could not generate the barcode. Check your connection and try Generate barcode again, or use the full studio below.";
    } finally {
      if (current === revision) {
        generateButton.disabled = false;
        preview.removeAttribute("aria-busy");
      }
    }
  }
  input.addEventListener("input", () => {
    price?.refresh();
    changed();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void generate();
  });
  exampleButton.addEventListener("click", () => {
    if (gs1) gs1.example();
    else input.value = section.dataset.example || generator.schema.defaultPayload;
    price?.refresh();
    changed();
    isExample = true;
    void generate();
  });
  downloads.forEach((button) => button.addEventListener("click", async () => {
    if (!readyPayload) return;
    const payload = readyPayload;
    const previousMessage = status.textContent;
    downloads.forEach((item) => {
      item.disabled = true;
    });
    const boxes = gs1 ? gs1.boxes : [input, priceChoice, priceInput].filter(Boolean);
    boxes.forEach((box) => {
      box.disabled = true;
    });
    generateButton.disabled = exampleButton.disabled = true;
    status.textContent = "Preparing your download…";
    try {
      if (button.dataset.bcExport === "svg") await exportVectorSvg({ generator, payload, options });
      else await exportHighResPng({ generator, payload, options, scaleFactor: button.dataset.bcExport === "png4" ? 4 : 2 });
      status.textContent = previousMessage;
    } catch {
      status.textContent = "Could not prepare the download. Try the download again or open the full studio below.";
    } finally {
      boxes.forEach((box) => {
        box.disabled = false;
      });
      generateButton.disabled = exampleButton.disabled = false;
      downloads.forEach((item) => {
        item.disabled = false;
      });
    }
  }));
  generateButton.disabled = exampleButton.disabled = false;
  el("startup").hidden = true;
}
document.querySelectorAll("[data-bc-onpage]").forEach(setup);

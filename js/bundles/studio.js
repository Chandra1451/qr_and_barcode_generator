// COMBINED FILE: do not edit. Built by tools/build-bundles.mjs; edit the source files below and build again.
// entry js/v2-studio.js
// source js/core/checksums.js fe9ee566de6a75f1e5ec3e9c2f447284de65a4f0404fbb422ec6c4566593a95b
// source js/core/control-inputs.js e920d37000f2a6179144ccfe883df59e7fbcc0b04400cd571a36d848f0418da9
// source js/core/dynamic-loader.js b42cb67c5413eb2f987dd56449a2c5fc0be8202f6cebc43e5ed315c4fb4d9fad
// source js/core/engine.js d6bca63675df00879aba6d3aa94945a99718dbe3b0de087656a98ebbae391b9a
// source js/core/gs1-text.js f4b134edaacd6ce17888a1cf2ec813d5bc12ea0a5d5f720a511732988fc46604
// source js/core/guide-links.js 611345b63cadce2b2e6e25ee9ff0573aca3953da3807adddd01ea8ec2f75215f
// source js/core/isbn-price.js 20938bf214257c35291d18816aae658ab05c59afdb50c075c5b7abfce26eac53
// source js/core/logo-presets.js 9bc79c194ffb427d06c47f3d0d13abb4613ea37362eff4e478381b7b0446d07c
// source js/core/mini-preview.js 44b5702e99a59313d156465636172c95747e16e25a6b12974ec1f4041c757148
// source js/core/print-size.js 3ff57bfc80a2497652d710e56f58abedb64f3addb2918a4648861fb883c3cd5c
// source js/core/saved-look.js d588bd14e9fab8763c1f4dcb474337f380f5a4dc267f8aaeb677d4dbed78c655
// source js/core/size-marks.js ea86b750b2d2186ca62d3831ab09e3a0ab2f9c02fc2bb381c5cb88994b9f0a8c
// source js/export/batch-exporter.js c05195ee1c97690a5412b8f8ddbee7b2cd68a7bd2626bd6bc1da2f181c065504
// source js/export/csv-reader.js 0658335c95cc1bc8ebc257c31bfccbbf90e16e4a00e462df140160303bea87ec
// source js/export/eps-exporter.js b5f8e1dd05e8ce8ecce242f229d425bad9d667915168f3b4864f98d2820e57f0
// source js/export/image-exporter.js 6a21e42b3257e7fba3df24af44f3e8cad537a8738a04950297603dcdcad91982
// source js/export/label-maker.js 3d561da89a015e13716f3e02e11af2df2b54a7da50b652afe31ef284a8a4ee97
// source js/export/pdf-exporter.js a3859316cea7f9309250ca6e50d14690eaf4679df91c75d73b10341bce570616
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
// source js/v2-studio.js 450ac7105a2b08382caf0a764f57f8f96c1897452fa0161574044db97aa212da
// source js/wizards/qr-wizards.js b27532f5541a6e2b8c0d3a4fc601c1ed7714f41a5e0530e583d42256e92624e5
// code d764e70b22928a880287e717f35d2ec80f2e47dd481b81ad20dae456ff286699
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
async function loadJsPdf() {
  if (typeof window !== "undefined") {
    if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
    if (window.jsPDF) return window.jsPDF;
  }
  return memoLoad("jspdf", async () => {
    const prefix = getVendorPrefix();
    const sources = [
      `${prefix}js/vendor/jspdf.umd.min.js?v=4.2.1`,
      "https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js",
      "https://unpkg.com/jspdf@4.2.1/dist/jspdf.umd.min.js"
    ];
    await injectScript(sources, 2e4, "jspdf");
    const jsPdfClass = window.jspdf && window.jspdf.jsPDF || window.jsPDF;
    if (!jsPdfClass) {
      throw new EngineLoadError("jsPDF script loaded but window.jspdf.jsPDF is undefined", { engine: "jspdf" });
    }
    return jsPdfClass;
  });
}
async function loadJsZip() {
  if (typeof window !== "undefined" && window.JSZip) {
    return window.JSZip;
  }
  return memoLoad("jszip", async () => {
    const prefix = getVendorPrefix();
    const sources = [
      `${prefix}js/vendor/jszip.min.js?v=3.10.1`,
      "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js",
      "https://unpkg.com/jszip@3.10.1/dist/jszip.min.js"
    ];
    await injectScript(sources, 2e4, "jszip");
    if (!window.JSZip) {
      throw new EngineLoadError("JSZip script loaded but window.JSZip is undefined", { engine: "jszip" });
    }
    return window.JSZip;
  });
}
function prefetchEngines() {
  if (typeof window === "undefined") return;
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(() => {
      loadQRCodeStyling().catch(() => {
      });
    });
  } else {
    setTimeout(() => {
      loadQRCodeStyling().catch(() => {
      });
    }, 500);
  }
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
var isDataMatrix = (generatorId) => generatorId === "data-matrix" || generatorId === "gs1-data-matrix";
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
var PARTS = /^(?:\(\d{2,4}\)[^()]+)+$/;
var wrongDigit = (digits) => `The last digit of the GTIN should be ${calculateMod10(digits.slice(0, -1))}, not ${digits.slice(-1)}. Check the number.`;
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
function epsPtPerUnit(generator, scale) {
  return moduleMmOf(generator) / POINT_MM / (Number(scale) || 3);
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
async function pngBlobWithDpi(blob, dpi) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return new Blob([pngBytesWithDpi(bytes, dpi)], { type: "image/png" });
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
function getAllGenerators() {
  return Array.from(registry.values());
}
function getGeneratorsByCategory(category) {
  if (!category || category === "all") {
    return getAllGenerators();
  }
  return getAllGenerators().filter((g) => g.category === category);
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

// js/wizards/qr-wizards.js
function escapeField(str = "") {
  return str.replace(/([\\;,:"])/g, "\\$1");
}
function escapeText(str = "") {
  return String(str).replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
}
function phoneProblem(value) {
  const v = String(value || "").trim();
  if (/[^\d\s+().\/\-\u2010-\u2015\u200b-\u200f\u202a-\u202e\u2060-\u2069]/.test(v)) return "Use digits only. Letters and extensions can't go into this code.";
  return /\d.*\+/.test(v) ? "Enter one phone number, with the + only at the start." : "";
}
function ethToWei(amount) {
  const m = String(amount).trim().match(/^(\d*)(?:\.(\d*))?$/);
  if (!m || !m[1] && !m[2]) return "";
  const whole = BigInt(m[1] || "0");
  const frac = BigInt((m[2] || "").slice(0, 18).padEnd(18, "0"));
  return (whole * 10n ** 18n + frac).toString();
}
function getDefaultEventDateTimes(now = /* @__PURE__ */ new Date()) {
  const start = new Date(now);
  start.setDate(start.getDate() + 7);
  start.setHours(9, 0, 0, 0);
  const end = new Date(start);
  end.setHours(17, 0, 0, 0);
  const toLocalInputValue = (date) => {
    const pad = (value) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };
  return {
    start: toLocalInputValue(start),
    end: toLocalInputValue(end)
  };
}
var DEFAULT_EVENT_DATE_TIMES = getDefaultEventDateTimes();
var ONE_HOUR = 60 * 60 * 1e3;
function eventTimes(data) {
  const read = (value) => {
    const date = new Date(value || NaN);
    return isNaN(date.getTime()) ? null : date;
  };
  const typedStart = read(data.startDate);
  const typedEnd = read(data.endDate);
  const start = typedStart || new Date(DEFAULT_EVENT_DATE_TIMES.start);
  return { start, end: typedEnd || new Date(start.getTime() + ONE_HOUR), noStart: !typedStart, noEnd: !typedEnd };
}
var QR_WIZARDS = {
  url: {
    id: "url",
    name: "Website URL",
    icon: "🌐",
    description: "Direct link to any website, portfolio, or landing page.",
    fields: [
      {
        id: "url",
        label: "Website URL",
        type: "url",
        placeholder: "https://example.com",
        default: "https://universalcodemaker.com",
        required: true
      }
    ],
    compile(data) {
      let url = (data.url || "").trim();
      if (url && !/^https?:\/\//i.test(url)) {
        url = "https://" + url;
      }
      return url || "https://example.com";
    }
  },
  wifi: {
    id: "wifi",
    name: "Wi-Fi Network",
    icon: "📶",
    description: "Instant zero-password scan-to-connect for iOS and Android devices.",
    fields: [
      {
        id: "ssid",
        label: "Network Name (SSID)",
        type: "text",
        placeholder: "e.g. Office_Guest_5G",
        default: "CoffeeShop_Wi-Fi",
        required: true
      },
      {
        id: "password",
        label: "Wi-Fi Password",
        type: "text",
        placeholder: "Enter network password",
        default: "SecretPassword123"
      },
      {
        id: "encryption",
        label: "Security / Encryption",
        type: "select",
        options: [
          { label: "WPA / WPA2 / WPA3 (Default)", value: "WPA" },
          { label: "WEP (Legacy)", value: "WEP" },
          { label: "None / Open Network", value: "nopass" }
        ],
        default: "WPA"
      },
      {
        id: "hidden",
        label: "Hidden Network",
        type: "checkbox",
        default: false
      }
    ],
    compile(data) {
      const ssid = escapeField(data.ssid || "Wi-Fi");
      const type = data.encryption || "WPA";
      const pass = type === "nopass" ? "" : escapeField(data.password || "");
      const hidden = data.hidden ? "true" : "false";
      return `WIFI:S:${ssid};T:${type};P:${pass};H:${hidden};;`;
    }
  },
  vcard: {
    id: "vcard",
    name: "vCard Contact",
    icon: "👤",
    description: "Digital business card that adds contacts directly to address books.",
    fields: [
      { id: "firstName", label: "First Name", type: "text", placeholder: "Jane", default: "Jane" },
      { id: "lastName", label: "Last Name", type: "text", placeholder: "Doe", default: "Doe" },
      { id: "organization", label: "Company / Organization", type: "text", placeholder: "Acme Corp", default: "Acme Inc" },
      { id: "title", label: "Job Title", type: "text", placeholder: "Product Director", default: "Director of Design" },
      { id: "phone", label: "Phone Number", type: "tel", placeholder: "+1 (555) 019-2834", default: "+1-555-019-2834" },
      { id: "email", label: "Email Address", type: "email", placeholder: "jane@example.com", default: "jane.doe@example.com" },
      { id: "website", label: "Website", type: "url", placeholder: "https://example.com", default: "https://example.com" },
      { id: "address", label: "Street Address & City", type: "text", placeholder: "123 Market St, San Francisco, CA", default: "12 Example Street, Example City" }
    ],
    compile(data) {
      const fn = `${data.firstName || ""} ${data.lastName || ""}`.trim() || "Contact";
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeText(data.lastName || "")};${escapeText(data.firstName || "")};;;`,
        `FN:${escapeText(fn)}`
      ];
      if (data.organization) lines.push(`ORG:${escapeText(data.organization)}`);
      if (data.title) lines.push(`TITLE:${escapeText(data.title)}`);
      if (data.phone) lines.push(`TEL;TYPE=WORK,VOICE:${data.phone}`);
      if (data.email) lines.push(`EMAIL;TYPE=PREF,INTERNET:${data.email}`);
      if (data.website) lines.push(`URL:${data.website}`);
      if (data.address) lines.push(`ADR;TYPE=WORK:;;${escapeText(data.address)};;;;`);
      lines.push("END:VCARD");
      return lines.join("\n");
    }
  },
  email: {
    id: "email",
    name: "Email (mailto)",
    icon: "✉️",
    description: "Pre-addressed email draft with subject line and body text.",
    fields: [
      { id: "email", label: "Recipient Email", type: "email", placeholder: "support@example.com", default: "hello@example.com", required: true },
      { id: "subject", label: "Subject Line", type: "text", placeholder: "Project Inquiry", default: "Inquiry from QR Code" },
      { id: "body", label: "Message Body", type: "textarea", placeholder: "Write message...", default: "Hello,\n\nI scanned your QR code and would like to learn more." }
    ],
    compile(data) {
      const to = (data.email || "").trim();
      const params = [];
      if (data.subject) params.push(`subject=${encodeURIComponent(data.subject)}`);
      if (data.body) params.push(`body=${encodeURIComponent(data.body)}`);
      return `mailto:${to}${params.length ? "?" + params.join("&") : ""}`;
    }
  },
  sms: {
    id: "sms",
    name: "SMS Message",
    icon: "💬",
    description: "Pre-filled text message to a specific mobile number.",
    fields: [
      { id: "phone", label: "Phone Number", type: "tel", placeholder: "+1 555 019 2834", default: "+15550192834", required: true },
      { id: "message", label: "Text Message", type: "textarea", placeholder: "Pre-filled message...", default: "YES RSVP" }
    ],
    check: (data) => phoneProblem(data.phone),
    compile(data) {
      const phone = (data.phone || "").replace(/[^0-9+]/g, "");
      const msg = data.message || "";
      return `smsto:${phone}:${msg}`;
    }
  },
  phone: {
    id: "phone",
    name: "Phone Call",
    icon: "📞",
    description: "One-tap direct dial telephone number.",
    fields: [
      { id: "phone", label: "Phone Number", type: "tel", placeholder: "+1 800 555 0199", default: "+18005550199", required: true }
    ],
    check: (data) => phoneProblem(data.phone),
    compile(data) {
      const phone = (data.phone || "").replace(/[^0-9+]/g, "");
      return `tel:${phone}`;
    }
  },
  crypto: {
    id: "crypto",
    name: "Crypto Payment",
    icon: "🪙",
    description: "Scan-to-pay wallet address for Bitcoin, Ethereum and Solana.",
    fields: [
      {
        id: "currency",
        label: "Cryptocurrency",
        type: "select",
        options: [
          { label: "Bitcoin (BTC)", value: "bitcoin" },
          { label: "Ethereum (ETH)", value: "ethereum" },
          { label: "Solana (SOL)", value: "solana" }
          // USDT removed 2026-10-11: it produced a non-standard `usdt:` link that wallets may not recognise.
        ],
        default: "bitcoin"
      },
      { id: "address", label: "Wallet Address", type: "text", placeholder: "Enter public wallet address...", default: "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa", required: true },
      { id: "amount", label: "Requested Amount (Optional)", type: "number", placeholder: "e.g. 0.05", default: "" }
    ],
    compile(data) {
      const curr = data.currency || "bitcoin";
      const addr = (data.address || "").trim();
      const amt = data.amount ? String(data.amount).trim() : "";
      if (curr === "ethereum") {
        const wei = amt ? ethToWei(amt) : "";
        return `ethereum:${addr}${wei ? `?value=${wei}` : ""}`;
      }
      if (curr === "solana") {
        return `solana:${addr}${amt ? `?amount=${amt}` : ""}`;
      }
      return `bitcoin:${addr}${amt ? `?amount=${amt}` : ""}`;
    }
  },
  event: {
    id: "event",
    name: "Calendar Event",
    icon: "📅",
    description: "Add an event with date, time, and location to phone calendars.",
    fields: [
      { id: "title", label: "Event Title", type: "text", placeholder: "Annual Tech Conference", default: "Global AI & Web Summit 2026", required: true },
      { id: "location", label: "Event Location", type: "text", placeholder: "Convention Center, Room 101", default: "Moscone Center, San Francisco" },
      { id: "startDate", label: "Start Date & Time", type: "datetime-local", default: DEFAULT_EVENT_DATE_TIMES.start },
      { id: "endDate", label: "End Date & Time", type: "datetime-local", default: DEFAULT_EVENT_DATE_TIMES.end },
      { id: "description", label: "Notes / Description", type: "textarea", placeholder: "Details about the event...", default: "Keynote sessions and workshops." }
    ],
    // Advice under the form. Unlike check, it never stops the code or a download (owner rule, 2027-01-02).
    advise(data) {
      const { start, end, noStart, noEnd } = eventTimes(data);
      const notes = [];
      if (noStart) notes.push("No start is set, so the code uses a week from today at 9 am.");
      if (noEnd) notes.push("No end is set, so the code uses one hour after the start.");
      if (end < start) notes.push("The end is before the start. Check your dates.");
      return notes.join(" ");
    },
    compile(data) {
      const formatDT = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      const { start, end } = eventTimes(data);
      return [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "BEGIN:VEVENT",
        `SUMMARY:${escapeText(data.title || "Event")}`,
        data.location ? `LOCATION:${escapeText(data.location)}` : "",
        `DTSTART:${formatDT(start)}`,
        `DTEND:${formatDT(end)}`,
        data.description ? `DESCRIPTION:${escapeText(data.description)}` : "",
        "END:VEVENT",
        "END:VCALENDAR"
      ].filter(Boolean).join("\n");
    }
  },
  location: {
    id: "location",
    name: "Geolocation & Maps",
    icon: "📍",
    description: "Opens the place in Google Maps (the app if installed, otherwise the browser).",
    fields: [
      { id: "query", label: "Place Name or Address", type: "text", placeholder: "e.g. Eiffel Tower, Paris", default: "Eiffel Tower, Paris" },
      { id: "latitude", label: "Latitude (optional, overrides the place)", type: "text", placeholder: "48.858370", default: "" },
      { id: "longitude", label: "Longitude (optional, overrides the place)", type: "text", placeholder: "2.294481", default: "" }
    ],
    // Google's documented, key-free Maps URL (developers.google.com/maps/documentation/urls).
    // Coordinates win when both are valid; otherwise the place name or address is searched.
    // (The old maps.google.com/?q=lat,lng(label) form is undocumented, and Maps URLs have no label for coordinates.)
    compile(data) {
      const base = "https://www.google.com/maps/search/?api=1&query=";
      const lat = String(data.latitude || "").trim();
      const lng = String(data.longitude || "").trim();
      const isNum = (v) => /^-?\d{1,3}(\.\d+)?$/.test(v);
      if (isNum(lat) && isNum(lng) && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180) {
        return `${base}${lat}%2C${lng}`;
      }
      const place = String(data.query || "").trim();
      return place ? `${base}${encodeURIComponent(place)}` : "https://www.google.com/maps";
    }
  },
  text: {
    id: "text",
    name: "Plain Text",
    icon: "📝",
    description: "Raw unformatted text, notes, serial numbers, or code snippets.",
    fields: [
      { id: "text", label: "Text Content", type: "textarea", placeholder: "Type or paste any text here...", default: "Pump 4. Close the valve before cleaning.", required: true }
    ],
    compile(data) {
      return data.text || "";
    }
  },
  google_review: {
    id: "google_review",
    name: "Google Review",
    icon: "⭐",
    description: "Opens your Google review box so customers can leave a review.",
    fields: [
      {
        id: "reviewUrl",
        label: "Google Review Link or Place ID",
        type: "text",
        placeholder: "https://g.page/r/.../review or Place ID (ChIJ...)",
        default: "https://g.page/r/CbG9Z_test_review/review",
        required: true
      }
    ],
    compile(data) {
      let input = (data.reviewUrl || "").trim();
      if (!input) return "https://search.google.com";
      if (/^https?:\/\//i.test(input)) {
        return input;
      }
      if (/^ChIJ/i.test(input)) {
        return `https://search.google.com/local/writereview?placeid=${input}`;
      }
      return `https://${input}`;
    }
  },
  whatsapp: {
    id: "whatsapp",
    name: "WhatsApp",
    icon: "💬",
    description: "Instant click-to-chat QR code with pre-filled greeting message for orders & support.",
    fields: [
      {
        id: "phone",
        label: "Phone Number (with Country Code)",
        type: "tel",
        placeholder: "e.g. 15551234567 or 919876543210 (digits only)",
        default: "15551234567",
        required: true
      },
      {
        id: "message",
        label: "Pre-filled Greeting Message (Optional)",
        type: "textarea",
        placeholder: "e.g. Hello! I would like more information on your services.",
        default: "Hello! I scanned your QR code."
      }
    ],
    check: (data) => phoneProblem(data.phone),
    compile(data) {
      const cleanPhone = (data.phone || "").replace(/[^0-9]/g, "");
      const msg = (data.message || "").trim();
      if (!cleanPhone) return "https://wa.me/";
      return msg ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}` : `https://wa.me/${cleanPhone}`;
    }
  },
  upi: {
    id: "upi",
    name: "UPI Pay",
    icon: "₹",
    description: "Scan-to-pay QR code for Google Pay, PhonePe, Paytm & BHIM with preset amount.",
    fields: [
      {
        id: "vpa",
        label: "Merchant / Payee UPI ID (VPA)",
        type: "text",
        placeholder: "e.g. merchant@okhdfcbank or yourname@upi",
        default: "store@upi",
        required: true
      },
      {
        id: "payeeName",
        label: "Payee / Business Name",
        type: "text",
        placeholder: "e.g. Corner Grocery & Bakery",
        default: "Merchant Store"
      },
      {
        id: "amount",
        label: "Preset Amount (Optional, INR ₹)",
        type: "text",
        placeholder: "e.g. 150.00 (leave blank for any amount)",
        default: ""
      },
      {
        id: "note",
        label: "Payment Note / Reference",
        type: "text",
        placeholder: "e.g. Table 4 Order",
        default: "Universal Code Maker Payment"
      }
    ],
    compile(data) {
      const vpa = (data.vpa || "").trim();
      if (!vpa) return "upi://pay";
      const name = encodeURIComponent((data.payeeName || "").trim());
      const amount = (data.amount || "").trim().replace(/[^0-9.]/g, "");
      const note = encodeURIComponent((data.note || "").trim());
      let uri = `upi://pay?pa=${encodeURIComponent(vpa)}&pn=${name || "Merchant"}&cu=INR`;
      if (amount) uri += `&am=${amount}`;
      if (note) uri += `&tn=${note}`;
      return uri;
    }
  }
};
function getAllWizards() {
  return Object.values(QR_WIZARDS);
}
function getWizard(id) {
  return QR_WIZARDS[id] || QR_WIZARDS.url;
}

// js/core/logo-presets.js
function svgToDataUrl(svgString) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString.trim())}`;
}
var LOGO_PRESETS = [
  {
    id: "none",
    name: "None",
    icon: "🚫",
    dataUrl: ""
  },
  {
    id: "wifi",
    name: "Wi-Fi",
    icon: "📶",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
        <circle cx="24" cy="24" r="23" fill="#0284c7"/>
        <path d="M 18.8 28.8 A 7.5 7.5 0 0 1 29.2 28.8 M 14.6 24.3 A 13.5 13.5 0 0 1 33.4 24.3 M 10.4 20.0 A 19.5 19.5 0 0 1 37.6 20.0" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="24" cy="34" r="2.6" fill="#ffffff"/>
      </svg>
    `)
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    icon: "💬",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
        <circle cx="24" cy="24" r="23" fill="#25D366"/>
        <path fill="#ffffff" transform="translate(8.4, 8.4) scale(1.3)" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
      </svg>
    `)
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: "📸",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
        <defs>
          <radialGradient id="ig" cx="30%" cy="107%" r="150%">
            <stop offset="0%" stop-color="#fdf497"/>
            <stop offset="5%" stop-color="#fdf497"/>
            <stop offset="45%" stop-color="#fd5949"/>
            <stop offset="60%" stop-color="#d6249f"/>
            <stop offset="90%" stop-color="#285AEB"/>
          </radialGradient>
        </defs>
        <rect width="46" height="46" x="1" y="1" rx="12" fill="url(#ig)"/>
        <rect width="26" height="26" x="11" y="11" rx="7" fill="none" stroke="#ffffff" stroke-width="3"/>
        <circle cx="24" cy="24" r="6.5" fill="none" stroke="#ffffff" stroke-width="3"/>
        <circle cx="31.5" cy="16.5" r="1.5" fill="#ffffff"/>
      </svg>
    `)
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: "💼",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
        <rect width="46" height="46" x="1" y="1" rx="10" fill="#0A66C2"/>
        <path fill="#ffffff" transform="translate(7.8, 7.8) scale(1.35)" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z"/>
      </svg>
    `)
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: "▶️",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
        <circle cx="24" cy="24" r="23" fill="#FF0000"/>
        <path d="M34.5 19.2c-.3-1.2-1.3-2.1-2.5-2.4C29.8 16.2 24 16.2 24 16.2s-5.8 0-8 .6c-1.2.3-2.2 1.2-2.5 2.4C13 21.4 13 24 13 24s0 2.6.5 4.8c.3 1.2 1.3 2.1 2.5 2.4 2.2.6 8 .6 8 .6s5.8 0 8-.6c1.2-.3 2.2-1.2 2.5-2.4.5-2.2.5-4.8.5-4.8s0-2.6-.5-4.8z" fill="#ffffff"/>
        <polygon points="21,20.5 28.5,24 21,27.5" fill="#FF0000"/>
      </svg>
    `)
  },
  {
    id: "bitcoin",
    name: "Bitcoin",
    icon: "₿",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
        <circle cx="24" cy="24" r="23" fill="#F7931A"/>
        <path fill="#ffffff" transform="translate(4.8, 4.8) scale(1.2)" d="M23.189 14.02c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783L15.596 6l-.708 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.533 2.147-4.148.986-5.32.695l.95-3.805c1.172.293 4.929.872 4.37 3.11zm.535-5.569c-.487 1.953-3.495.96-4.47.717l.86-3.45c.975.243 4.118.696 3.61 2.733z"/>
      </svg>
    `)
  },
  {
    id: "paypal",
    name: "PayPal",
    icon: "💳",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
        <circle cx="24" cy="24" r="23" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>
        <g transform="translate(13.4, 10.9) scale(0.137)">
          <g transform="translate(898.192, 276.071)">
            <path d="M-837.663-237.968a5.49 5.49 0 0 0-5.423 4.633l-9.013 57.15-8.281 52.514-.005.044.01-.044 8.281-52.514c.421-2.669 2.719-4.633 5.42-4.633h26.404c26.573 0 49.127-19.387 53.246-45.658.314-1.996.482-3.973.52-5.924v-.003h-.003c-6.753-3.543-14.683-5.565-23.372-5.565z" fill="#00457C"/>
            <path d="M-766.506-232.402c-.037 1.951-.207 3.93-.52 5.926-4.119 26.271-26.673 45.658-53.246 45.658h-26.404c-2.701 0-4.999 1.964-5.42 4.633l-8.281 52.514-5.197 32.947a4.46 4.46 0 0 0 4.405 5.153h28.66a5.49 5.49 0 0 0 5.423-4.633l7.55-47.881c.423-2.669 2.722-4.636 5.423-4.636h16.876c26.573 0 49.124-19.386 53.243-45.655 2.924-18.649-6.46-35.614-22.511-44.026z" fill="#0079C1"/>
            <path d="M-870.225-276.071a5.49 5.49 0 0 0-5.423 4.636l-22.489 142.608a4.46 4.46 0 0 0 4.405 5.156h33.351l8.281-52.514 9.013-57.15a5.49 5.49 0 0 1 5.423-4.633h47.782c8.691 0 16.621 2.025 23.375 5.563.46-23.917-19.275-43.666-46.412-43.666z" fill="#003087"/>
          </g>
        </g>
      </svg>
    `)
  },
  {
    id: "location",
    name: "Location Pin",
    icon: "📍",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
        <circle cx="24" cy="24" r="23" fill="#EA4335"/>
        <path d="M24 11c-5.5 0-10 4.5-10 10 0 7.5 10 17 10 17s10-9.5 10-17c0-5.5-4.5-10-10-10zm0 13.5c-1.9 0-3.5-1.6-3.5-3.5s1.6-3.5 3.5-3.5 3.5 1.6 3.5 3.5-1.6 3.5-3.5 3.5z" fill="#ffffff"/>
      </svg>
    `)
  }
];

// js/core/control-inputs.js
var COLOR_HELP = "That is not a colour code. Try #1e3a8a or rgb(30, 58, 138).";
function parseColorCode(text) {
  let code = String(text ?? "").trim().replace(/;$/, "");
  if (/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(code)) code = `#${code}`;
  else if (/^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/.test(code)) code = `rgb(${code})`;
  if (/^#[0-9a-f]{6}$/i.test(code)) return code.toLowerCase();
  if (!code || /var\(|currentcolor/i.test(code) || !CSS.supports("color", code)) return null;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "rgba(0, 0, 0, 0)";
  ctx.fillStyle = code;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  if (a !== 255) return null;
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}
var DARK_COLOURS = [["Black", "#0f1117"], ["Dark grey", "#1f2937"], ["Navy", "#003366"], ["Dark blue", "#1e3a8a"], ["Dark green", "#14532d"], ["Dark teal", "#134e4a"]];
var LIGHT_COLOURS = [["White", "#ffffff"], ["Pale blue", "#f0f7ff"], ["Pale green", "#f0fdf4"], ["Pale pink", "#fef2f2"], ["Pale yellow", "#fefce8"], ["Light grey", "#f3f4f6"]];
function markBasicColour(picker) {
  picker.closest(".color-picker-row")?.parentElement.querySelectorAll(".basic-colour").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.colour === picker.value.toLowerCase())));
}
function addBasicColours(root = document) {
  for (const picker of root.querySelectorAll('.color-picker-row input[type="color"]')) {
    const row = picker.closest(".color-picker-row");
    if (row.parentElement.querySelector(".basic-colours")) continue;
    const list = document.createElement("div");
    list.className = "basic-colours";
    list.setAttribute("role", "group");
    list.setAttribute("aria-label", `Basic colours: ${document.querySelector(`label[for="${picker.id}"]`)?.textContent || "colour"}`);
    for (const [name, colour] of /background|bgcolor/i.test(picker.id) ? LIGHT_COLOURS : DARK_COLOURS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "basic-colour";
      btn.dataset.colour = colour;
      btn.style.backgroundColor = colour;
      btn.title = name;
      btn.setAttribute("aria-label", name);
      btn.addEventListener("click", () => apply(picker, colour));
      list.append(btn);
    }
    row.after(list);
    markBasicColour(picker);
  }
}
function showControlValue(id, text) {
  const box = document.getElementById(`val-${id}`);
  if (!box) return;
  box.dataset.shown = text;
  if (!("typing" in box.dataset)) {
    box.value = text;
    setColorError(box, "");
  }
  const control = controlOf(box);
  if (control?.type === "color") markBasicColour(control);
  syncStepButtons();
}
function syncStepButtons(root = document) {
  for (const btn of root.querySelectorAll("[data-step-for]")) {
    const slider = document.getElementById(`ctrl-${btn.dataset.stepFor}`);
    if (!slider) continue;
    btn.onclick = () => {
      if (btn.getAttribute("aria-disabled") !== "true") stepSlider(slider, Number(btn.dataset.dir));
    };
    const atEnd = Number(btn.dataset.dir) < 0 ? Number(slider.value) <= Number(slider.min) : Number(slider.value) >= Number(slider.max);
    btn.setAttribute("aria-disabled", String(atEnd));
  }
}
function sliderRow(id, label, sliderHtml) {
  const button = (dir, word, path) => `<button type="button" class="slider-step-btn" data-step-for="${id}" data-dir="${dir}" aria-label="${word} ${label}"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg></button>`;
  return `<div class="slider-step-row">${button(-1, "Decrease", "M2 7h10")}${sliderHtml}${button(1, "Increase", "M2 7h10M7 2v10")}</div>`;
}
function setColorError(box, message) {
  const row = box.closest(".color-picker-row");
  if (!row) return;
  let note = document.getElementById(`err-${box.id}`);
  if (!note) {
    if (!message) return;
    note = document.createElement("p");
    note.id = `err-${box.id}`;
    note.className = "control-warning";
    note.setAttribute("role", "status");
    row.after(note);
    box.setAttribute("aria-describedby", note.id);
  }
  note.textContent = message;
  note.hidden = !message;
  box.toggleAttribute("aria-invalid", Boolean(message));
  if (message) box.setAttribute("aria-invalid", "true");
}
var controlOf = (box) => document.getElementById(box.id.replace(/^val-/, "ctrl-"));
function apply(control, value) {
  control.value = value;
  control.dispatchEvent(new Event("input", { bubbles: true }));
}
function stepSlider(slider, dir) {
  const step = Number(slider.dataset.nudge) || Math.max(Number(slider.step) || 1, 1);
  const next = Number((Number(slider.value) + dir * step).toFixed(2));
  apply(slider, Math.min(Math.max(next, Number(slider.min)), Number(slider.max)));
}
function restore(box) {
  delete box.dataset.typing;
  box.value = box.dataset.shown ?? box.defaultValue;
  setColorError(box, "");
}
function commit(box) {
  if (!("typing" in box.dataset)) return;
  const control = controlOf(box);
  const text = box.value.trim();
  if (control.type === "color") {
    const code = parseColorCode(text);
    if (!code && text) {
      delete box.dataset.typing;
      setColorError(box, COLOR_HELP);
      return;
    }
    restore(box);
    if (code) apply(control, code);
    return;
  }
  const auto = document.querySelector(`[data-auto-for="${control.dataset.id}"]`);
  const number = text.replace(",", ".").match(/-?\d+(\.\d+)?/);
  restore(box);
  if (auto && /^auto\b/i.test(text)) auto.click();
  else if (number) apply(control, number[0]);
}
function bindControlInputs(root = document) {
  syncStepButtons(root);
  addBasicColours(root);
  const isBox = (el) => el.classList?.contains("control-value-input");
  root.addEventListener("focusin", (e) => {
    if (isBox(e.target)) e.target.select();
  });
  root.addEventListener("input", (e) => {
    const box = e.target;
    if (!isBox(box)) return;
    box.dataset.typing = "";
    setColorError(box, "");
    const control = controlOf(box);
    if (control.type === "color" && /^(#?[0-9a-f]{6}|(rgb|hsl)\(.+\))$/i.test(box.value.trim())) {
      const code = parseColorCode(box.value);
      if (code) apply(control, code);
    }
  });
  root.addEventListener("focusout", (e) => {
    if (isBox(e.target)) commit(e.target);
  });
  root.addEventListener("keydown", (e) => {
    const box = e.target;
    if (!isBox(box)) return;
    if (e.key === "Enter") {
      e.preventDefault();
      commit(box);
      if (!box.hasAttribute("aria-invalid")) box.select();
    } else if (e.key === "Escape" && "typing" in box.dataset) {
      restore(box);
    } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && controlOf(box).type === "range") {
      e.preventDefault();
      commit(box);
      stepSlider(controlOf(box), e.key === "ArrowUp" ? 1 : -1);
    }
  });
}

// js/core/mini-preview.js
var HEIGHT = 64;
var MAX_WIDTH = 170;
function mountMiniPreview({ stage, deck }) {
  const bar = document.getElementById("mini-preview");
  const button = document.getElementById("mini-preview-btn");
  const canvas = document.getElementById("mini-preview-canvas");
  const text = document.getElementById("mini-preview-text");
  if (!bar || !button || !canvas || !text || !stage || !deck) return { draw() {
  }, setProblem() {
  } };
  const oneColumn = window.matchMedia("(max-width: 1080px)");
  const deckTitle = deck.querySelector(".tactile-header") || deck;
  let source = null;
  let radius = 0;
  let label = "";
  let queued = false;
  let latest = 0;
  const paint = () => {
    if (!source?.width || !source.height || bar.hidden) return;
    const scale = Math.min(HEIGHT / source.height, MAX_WIDTH / source.width);
    const width = Math.max(1, Math.round(source.width * scale));
    const height = Math.max(1, Math.round(source.height * scale));
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    setCanvasCssRadius(canvas, radius * (canvas.width / source.width));
  };
  const place = () => {
    queued = false;
    const top = parseFloat(getComputedStyle(bar).top) || 0;
    const show = oneColumn.matches && stage.getBoundingClientRect().bottom < top && deckTitle.getBoundingClientRect().bottom < top && deck.getBoundingClientRect().bottom > top + 2 * HEIGHT;
    if (show === !bar.hidden) return;
    bar.hidden = !show;
    if (show) paint();
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(place);
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  oneColumn.addEventListener("change", queue);
  button.addEventListener("click", () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.focus({ preventScroll: true });
    stage.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
  });
  return {
    /** Copy the drawing that the main preview now shows. */
    async draw(from, name, cornerRadius) {
      const turn = ++latest;
      await engine.qrDrawn(from);
      if (turn !== latest) return;
      source = from;
      radius = cornerRadius;
      label = name;
      text.textContent = label;
      bar.classList.remove("mini-preview-stale");
      paint();
      queue();
    },
    /** The last good code is still drawn: fade it here too, and say so. */
    setProblem() {
      latest++;
      text.textContent = "Check what you typed";
      bar.classList.add("mini-preview-stale");
    }
  };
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
    const same2 = Math.abs((v & 255) - r) + Math.abs((v >>> 8 & 255) - g) + Math.abs((v >>> 16 & 255) - b) < 60;
    return same2 !== not;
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

// js/core/guide-links.js
var GUIDES = {
  "ean-13": ["EAN-13", "pages/ean-13-barcode-generator.html#what-the-13-digits-mean"],
  "upc-a": ["UPC-A", "pages/upc-a-barcode-generator.html#guide-title"],
  isbn: ["ISBN", "pages/isbn-book-barcode-generator.html#guide-title"],
  "itf-14": ["ITF-14", "pages/itf-14-barcode-generator.html#guide-title"],
  "code-128": ["Code 128", "pages/code-128-barcode-generator.html#guide-title"],
  "code-39": ["Code 39", "pages/code-39-barcode-generator.html#fit-title"],
  "data-matrix": ["Data Matrix", "pages/data-matrix-generator.html#guide-title"],
  "gs1-data-matrix": ["GS1 Data Matrix", "pages/gs1-data-matrix-generator.html#guide-title"],
  aztec: ["Aztec", "pages/aztec-code-generator.html#fit-title"],
  pdf417: ["PDF417", "pages/pdf417-barcode-generator.html#guide-title"]
};
var QR_GUIDES = {
  wifi: ["Wi-Fi QR", "pages/wifi-qr-code-generator.html#guide-title"],
  vcard: ["vCard QR", "pages/vcard-qr-code-generator.html#guide-title"],
  email: ["email QR", "pages/email-qr-code-generator.html#fit-title"],
  sms: ["SMS QR", "pages/sms-qr-code-generator.html#fit-title"],
  phone: ["phone call QR", "pages/phone-call-qr-code-generator.html#fit-title"],
  crypto: ["crypto QR", "pages/crypto-qr-code-generator.html#fit-title"],
  event: ["calendar QR", "pages/calendar-event-qr-code-generator.html"],
  location: ["Google Maps QR", "pages/google-maps-location-qr-code-generator.html#guide-title"],
  text: ["plain text QR", "pages/plain-text-qr-code-generator.html#fit-title"],
  google_review: ["Google reviews QR", "pages/google-reviews-qr-code-generator.html#fit-title"],
  whatsapp: ["WhatsApp QR", "pages/whatsapp-qr-code-generator.html#guide"],
  upi: ["UPI QR", "pages/upi-qr-code-generator.html#guide-title"]
};
function showGuide(link, guide) {
  if (!link) return;
  link.hidden = !guide;
  if (!guide) return;
  link.querySelector(".guide-name").textContent = `Read the ${guide[0]} guide`;
  link.href = guide[1];
}

// js/core/saved-look.js
var KEY = "ucm_last_look";
var VERSION = 2;
var squaresFromPixels = (px) => px === "10" ? "4" : String(Math.round(Number(px) / 11));
var SHARED = ["cornerRadius"];
var LOOKS = {
  qr: [
    "dotsType",
    "dotsColor",
    "backgroundColor",
    "qrPadding",
    "transparentBg",
    "gradientEnabled",
    "gradientColor1",
    "gradientColor2",
    "gradientRotation",
    "cornerType",
    "cornerColor",
    "cornerDotType",
    "cornerDotColor",
    ...SHARED
  ],
  barcode: ["barcodeColor", "barcodeBgColor", "barcodeTransparentBg", "barcodeTextMatch", "barcodeTextColor", ...SHARED]
};
var controlOf2 = (id) => document.getElementById(`ctrl-${id}`);
var valueOf = (el) => el.type === "checkbox" ? el.checked : el.value;
var startValueOf = (el) => {
  if (el.type === "checkbox") return el.defaultChecked;
  if (el.tagName === "SELECT") return ([...el.options].find((o) => o.defaultSelected) || el.options[0]).value;
  return el.defaultValue;
};
var lookOf = (kind, read) => Object.fromEntries(LOOKS[kind].map((id) => [id, controlOf2(id)]).filter(([, el]) => el).map(([id, el]) => [id, read(el)]));
var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function isUsable(el, value) {
  if (el.type === "checkbox") return typeof value === "boolean";
  if (typeof value !== "string") return false;
  if (el.tagName === "SELECT") return [...el.options].some((o) => o.value === value);
  if (el.type === "color") return /^#[0-9a-f]{6}$/i.test(value);
  return value !== "" && Number(value) >= Number(el.min) && Number(value) <= Number(el.max);
}
function setLook(look) {
  for (const [id, value] of Object.entries(look)) {
    const el = controlOf2(id);
    if (!el || valueOf(el) === value) continue;
    if (el.type === "checkbox") el.checked = value;
    else el.value = value;
    el.dispatchEvent(new Event(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  }
}
function readStored() {
  const looks = {};
  try {
    const stored = JSON.parse(localStorage.getItem(KEY)) || {};
    if (stored.version !== VERSION && typeof stored.qr?.qrPadding === "string") stored.qr.qrPadding = squaresFromPixels(stored.qr.qrPadding);
    for (const kind of Object.keys(LOOKS)) {
      const start = lookOf(kind, startValueOf);
      const kept = Object.entries(stored[kind] || {}).filter(([id, value]) => LOOKS[kind].includes(id) && controlOf2(id) && isUsable(controlOf2(id), value));
      const look = { ...start, ...Object.fromEntries(kept) };
      if (!same(look, start)) looks[kind] = look;
    }
  } catch {
  }
  return looks;
}
function mountSavedLook({ kind, takeRest, putRest, resetRest }) {
  const useBtn = document.getElementById("btn-use-last-look");
  const startBtn = document.getElementById("btn-start-again");
  const note = document.getElementById("look-note");
  const noteText = document.getElementById("look-note-text");
  const undoBtn = document.getElementById("btn-undo-look");
  const deck = startBtn?.closest(".options-deck");
  if (!useBtn || !deck || !note || !noteText || !undoBtn) return { refresh() {
  } };
  const offered = readStored();
  let before = null;
  let busy = false;
  let timer = 0;
  let changedKind = "";
  const refresh = () => {
    const look = offered[kind()];
    useBtn.hidden = !look || same(look, lookOf(kind(), valueOf));
  };
  const closeNote = () => {
    note.hidden = true;
    before = null;
  };
  const save = (changed) => {
    timer = 0;
    const look = lookOf(changed, valueOf);
    if (same(look, lookOf(changed, startValueOf))) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ version: VERSION, ...readStored(), [changed]: look }));
    } catch {
    }
  };
  const change = (message, action) => {
    const now = { kind: kind(), look: lookOf(kind(), valueOf), rest: takeRest() };
    busy = true;
    action(now);
    busy = false;
    before = now;
    noteText.textContent = message;
    note.hidden = false;
    refresh();
  };
  useBtn.addEventListener("click", () => {
    change("Your last look is back.", () => setLook(offered[kind()]));
    startBtn.focus({ preventScroll: true });
  });
  startBtn.addEventListener("click", () => {
    change("Back to the starting look. What you typed is still there.", (now) => {
      const start = lookOf(now.kind, startValueOf);
      if (!same(now.look, start)) offered[now.kind] = now.look;
      setLook(start);
      resetRest();
    });
  });
  undoBtn.addEventListener("click", () => {
    if (!before) return;
    busy = true;
    setLook(before.look);
    putRest(before.rest);
    busy = false;
    closeNote();
    refresh();
    startBtn.focus({ preventScroll: true });
  });
  const onChange = (e) => {
    if (busy || !e.target.id?.startsWith("ctrl-")) return;
    closeNote();
    refresh();
    clearTimeout(timer);
    changedKind = kind();
    timer = setTimeout(save, 600, changedKind);
  };
  deck.addEventListener("input", onChange);
  deck.addEventListener("change", onChange);
  window.addEventListener("pagehide", () => {
    if (!timer) return;
    clearTimeout(timer);
    save(changedKind);
  });
  return {
    refresh() {
      closeNote();
      refresh();
    }
  };
}

// js/core/isbn-price.js
var NO_PRICE_CODE = "90000";
var PRICE_CHOICES = [
  { value: "", label: "No price barcode" },
  { value: "usd", label: "US dollars" },
  { value: "cad", label: "Canadian dollars" },
  { value: NO_PRICE_CODE, label: 'Price barcode that says "no price"' }
];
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
  const same2 = results.find((r) => (!isGs1 || r.contentType === "GS1") && readMatches(generatorId, normaliseRead(generatorId, r.text), expected));
  return same2 ? { status: "match", text: same2.text } : { status: "different", text: results[0].text };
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

// js/export/eps-exporter.js
var NUM = (n) => {
  const s = (Math.round(n * 1e3) / 1e3).toFixed(3);
  return s.replace(/\.?0+$/, "") || "0";
};
function parseAttrs(tag) {
  const attrs = {};
  for (const m of tag.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) attrs[m[1]] = m[2];
  return attrs;
}
function epsColor(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) throw new Error(`Unsupported colour for EPS: ${hex}`);
  const v = m[1].toUpperCase();
  if (v === "000000") return "0 0 0 1 setcmykcolor";
  if (v === "FFFFFF") return "0 0 0 0 setcmykcolor";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
  return `${NUM(r)} ${NUM(g)} ${NUM(b)} setrgbcolor`;
}
function pathToPs(d) {
  const tokens = d.match(/[MLQZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
  const out = [];
  let cx = 0, cy = 0, sx = 0, sy = 0;
  let i = 0;
  const num = () => {
    const v = Number(tokens[i++]);
    if (!Number.isFinite(v)) throw new Error("Malformed SVG path data");
    return v;
  };
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "M") {
      cx = num();
      cy = num();
      sx = cx;
      sy = cy;
      out.push(`${NUM(cx)} ${NUM(cy)} m`);
    } else if (cmd === "L") {
      cx = num();
      cy = num();
      out.push(`${NUM(cx)} ${NUM(cy)} l`);
    } else if (cmd === "Q") {
      const qx = num(), qy = num(), x = num(), y = num();
      const c1x = cx + 2 / 3 * (qx - cx), c1y = cy + 2 / 3 * (qy - cy);
      const c2x = x + 2 / 3 * (qx - x), c2y = y + 2 / 3 * (qy - y);
      out.push(`${NUM(c1x)} ${NUM(c1y)} ${NUM(c2x)} ${NUM(c2y)} ${NUM(x)} ${NUM(y)} c`);
      cx = x;
      cy = y;
    } else if (cmd === "Z" || cmd === "z") {
      out.push("z");
      cx = sx;
      cy = sy;
    } else {
      throw new Error(`Unsupported SVG path command for EPS: ${cmd}`);
    }
  }
  return out;
}
function roundedRectOps(w, h, r) {
  const k = r * 0.5522847498;
  const P = (...n) => n.map(NUM).join(" ");
  return [
    `${P(r, 0)} m`,
    `${P(w - r, 0)} l`,
    `${P(w - r + k, 0, w, r - k, w, r)} c`,
    `${P(w, h - r)} l`,
    `${P(w, h - r + k, w - r + k, h, w - r, h)} c`,
    `${P(r, h)} l`,
    `${P(r - k, h, 0, h - r + k, 0, h - r)} c`,
    `${P(0, r)} l`,
    `${P(0, r - k, r - k, 0, r, 0)} c`,
    "z"
  ];
}
function wrap(ops) {
  const lines = [];
  let line = "";
  for (const op of ops) {
    if (line && line.length + op.length + 1 > 200) {
      lines.push(line);
      line = op;
    } else {
      line = line ? `${line} ${op}` : op;
    }
  }
  if (line) lines.push(line);
  return lines;
}
function dscText(s) {
  return String(s || "").replace(/[^\x20-\x7E]/g, "?").slice(0, 120);
}
function svgToEps(svg, { ptPerUnit = 1, cornerRadius = 0, title = "Barcode" } = {}) {
  const vb = /viewBox="\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*"/.exec(svg);
  if (!vb) throw new Error("SVG has no viewBox");
  const [vx, vy, vw, vh] = vb.slice(1).map(Number);
  if (vx !== 0 || vy !== 0 || !(vw > 0) || !(vh > 0)) throw new Error("Unexpected SVG viewBox");
  const r = Math.min(Number(cornerRadius) || 0, vw / 2, vh / 2);
  const body = [];
  for (const m of svg.matchAll(/<(\w+)([^>]*)\/?>/g)) {
    const [, tag, rest] = m;
    if (tag === "svg") continue;
    const a = parseAttrs(rest);
    if (tag === "rect") {
      if (a.width !== "100%" || a.height !== "100%") throw new Error("Unexpected <rect> in barcode SVG");
      if (a.fill && a.fill !== "none") {
        body.push(epsColor(a.fill), ...r > 0 ? ["newpath", ...wrap(roundedRectOps(vw, vh, r)), "fill"] : [`0 0 ${NUM(vw)} ${NUM(vh)} rectfill`]);
      }
    } else if (tag === "path") {
      const ops = pathToPs(a.d || "");
      if (!ops.length) continue;
      if (a.fill && a.fill !== "none") {
        body.push(epsColor(a.fill), "newpath", ...wrap(ops), a["fill-rule"] === "evenodd" ? "eofill" : "fill");
      }
      if (a.stroke && a.stroke !== "none") {
        body.push(epsColor(a.stroke), `${NUM(Number(a["stroke-width"]) || 1)} setlinewidth`, "newpath", ...wrap(ops), "stroke");
      }
    } else {
      throw new Error(`Unsupported SVG element for EPS: <${tag}>`);
    }
  }
  const wPt = vw * ptPerUnit;
  const hPt = vh * ptPerUnit;
  return [
    "%!PS-Adobe-3.0 EPSF-3.0",
    "%%Creator: UniversalCodeMaker.com",
    `%%Title: ${dscText(title)}`,
    `%%CreationDate: ${(/* @__PURE__ */ new Date()).toISOString()}`,
    `%%BoundingBox: 0 0 ${Math.ceil(wPt)} ${Math.ceil(hPt)}`,
    `%%HiResBoundingBox: 0 0 ${NUM(wPt)} ${NUM(hPt)}`,
    "%%LanguageLevel: 2",
    "%%DocumentData: Clean7Bit",
    "%%Pages: 1",
    "%%EndComments",
    "%%BeginProlog",
    "/m {moveto} bind def /l {lineto} bind def /c {curveto} bind def /z {closepath} bind def",
    "%%EndProlog",
    "%%Page: 1 1",
    "gsave",
    // SVG units → points, with the y axis flipped (SVG grows down, PostScript grows up).
    `${ptPerUnit.toFixed(8)} ${ptPerUnit.toFixed(8)} scale 0 ${NUM(vh)} translate 1 -1 scale`,
    "0 setlinecap 0 setlinejoin",
    ...body,
    "grestore",
    "showpage",
    "%%Trailer",
    "%%EOF",
    ""
  ].join("\n");
}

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
async function exportVectorEps({ generator, payload, options }) {
  if (!generator || !payload) {
    throw new Error("Generator and payload are required for EPS export.");
  }
  const { svg, scale } = await engine.renderVector(generator, payload, options);
  const eps = svgToEps(svg, {
    ptPerUnit: epsPtPerUnit(generator, scale),
    cornerRadius: Number(options.cornerRadius) || 0,
    title: `${generator.name} ${payload}`
  });
  const filename = `${generator.id}-${Date.now()}.eps`;
  downloadBlob(new Blob([eps], { type: "application/postscript" }), filename);
  return { success: true, filename };
}
async function copyImageToClipboard({ generator, previewCanvas, qrStyledContainer, cornerRadius = 0 }) {
  if (!navigator.clipboard || !navigator.clipboard.write) {
    throw new Error("Direct clipboard write API is not supported in this browser environment.");
  }
  let blob = null;
  if (generator.id === "qr-code") {
    const qrCanvas = qrStyledContainer?.querySelector("canvas");
    if (qrCanvas) {
      blob = await new Promise((resolve) => qrCanvas.toBlob(resolve, "image/png"));
    } else if (engine.currentQrInstance) {
      blob = await engine.currentQrInstance.getRawData("png");
    }
  } else if (previewCanvas) {
    blob = await new Promise((resolve) => previewCanvas.toBlob(resolve, "image/png"));
  }
  if (!blob) {
    throw new Error("Could not acquire barcode image raster blob for clipboard.");
  }
  if (cornerRadius > 0) {
    try {
      const img = new Image();
      const url = URL.createObjectURL(blob);
      img.src = url;
      await new Promise((r) => {
        img.onload = r;
        img.onerror = r;
      });
      URL.revokeObjectURL(url);
      if (img.width > 0) {
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0);
        applyCanvasCornerRadius(c, cornerRadius);
        blob = await new Promise((resolve) => c.toBlob(resolve, "image/png"));
      }
    } catch (e) {
    }
  }
  await navigator.clipboard.write([
    new ClipboardItem({ "image/png": blob })
  ]);
  return { success: true };
}

// js/export/pdf-exporter.js
var AVERY_TEMPLATES = {
  "avery-5160": {
    id: "avery-5160",
    name: "Avery 5160 / 8160 (Address Labels)",
    description: '30 labels per sheet (3 cols × 10 rows, 2.625" × 1.0")',
    format: "letter",
    unit: "mm",
    pageWidth: 215.9,
    pageHeight: 279.4,
    cols: 3,
    rows: 10,
    perSheet: 30,
    labelWidth: 66.675,
    labelHeight: 25.4,
    marginTop: 12.7,
    marginLeft: 4.76,
    gutterH: 3.175,
    gutterV: 0
  },
  "avery-5163": {
    id: "avery-5163",
    name: "Avery 5163 / 8163 (Shipping Labels)",
    description: '10 labels per sheet (2 cols × 5 rows, 4.0" × 2.0")',
    format: "letter",
    unit: "mm",
    pageWidth: 215.9,
    pageHeight: 279.4,
    cols: 2,
    rows: 5,
    perSheet: 10,
    labelWidth: 101.6,
    labelHeight: 50.8,
    marginTop: 12.7,
    marginLeft: 4,
    gutterH: 4.76,
    gutterV: 0
  },
  "avery-l7160": {
    id: "avery-l7160",
    name: "Avery L7160 / J8160 (A4 European Standard)",
    description: "21 labels per sheet (3 cols × 7 rows, 63.5mm × 38.1mm)",
    format: "a4",
    unit: "mm",
    pageWidth: 210,
    pageHeight: 297,
    cols: 3,
    rows: 7,
    perSheet: 21,
    labelWidth: 63.5,
    labelHeight: 38.1,
    marginTop: 15.1,
    marginLeft: 7.2,
    gutterH: 2.5,
    gutterV: 0
  },
  // A4 sheets for Amazon's A4 FNSKU sizes (UCM-SELL-01 R2). Makers' figures, read 2026-12-11:
  // 24-up Label Planet LP24/63, 27-up LP27/63, 40-up HERMA 8698 (Word template; edge to edge, no margins),
  // 44-up AALabels D044 (PDF template, measured). Source note: 80_growth/sources/a4-label-sheet-layouts.md.
  "a4-24-63x34": {
    id: "a4-24-63x34",
    name: "A4 sheet, 24 per sheet (63.5mm × 33.9mm)",
    description: "24 labels per sheet (3 cols × 8 rows, 63.5mm × 33.9mm)",
    format: "a4",
    unit: "mm",
    pageWidth: 210,
    pageHeight: 297,
    cols: 3,
    rows: 8,
    perSheet: 24,
    labelWidth: 63.5,
    labelHeight: 33.9,
    marginTop: 12.9,
    marginLeft: 7.25,
    gutterH: 2.5,
    gutterV: 0
  },
  "a4-27-63x30": {
    id: "a4-27-63x30",
    name: "A4 sheet, 27 per sheet (63.5mm × 29.6mm)",
    description: "27 labels per sheet (3 cols × 9 rows, 63.5mm × 29.6mm)",
    format: "a4",
    unit: "mm",
    pageWidth: 210,
    pageHeight: 297,
    cols: 3,
    rows: 9,
    perSheet: 27,
    labelWidth: 63.5,
    labelHeight: 29.6,
    marginTop: 15.3,
    marginLeft: 7.25,
    gutterH: 2.5,
    gutterV: 0
  },
  "a4-40-52x30": {
    id: "a4-40-52x30",
    name: "A4 sheet, 40 per sheet (52.5mm × 29.7mm, no margins)",
    description: "40 labels per sheet (4 cols × 10 rows, 52.5mm × 29.7mm), edge to edge",
    format: "a4",
    unit: "mm",
    pageWidth: 210,
    pageHeight: 297,
    cols: 4,
    rows: 10,
    perSheet: 40,
    labelWidth: 52.5,
    labelHeight: 29.7,
    marginTop: 0,
    marginLeft: 0,
    gutterH: 0,
    gutterV: 0
  },
  "a4-44-48x25": {
    id: "a4-44-48x25",
    name: "A4 sheet, 44 per sheet (48.5mm × 25.4mm)",
    description: "44 labels per sheet (4 cols × 11 rows, 48.5mm × 25.4mm)",
    format: "a4",
    unit: "mm",
    pageWidth: 210,
    pageHeight: 297,
    cols: 4,
    rows: 11,
    perSheet: 44,
    labelWidth: 48.5,
    labelHeight: 25.4,
    marginTop: 8.8,
    marginLeft: 3.5,
    gutterH: 3,
    gutterV: 0
  },
  "single-center": {
    id: "single-center",
    name: "Single Centered Display Sign (A4 / Letter)",
    description: "1 large prominent code centered with title and caption",
    format: "a4",
    unit: "mm",
    pageWidth: 210,
    pageHeight: 297,
    cols: 1,
    rows: 1,
    perSheet: 1,
    labelWidth: 160,
    labelHeight: 160,
    marginTop: 45,
    marginLeft: 25,
    gutterH: 0,
    gutterV: 0
  }
};
function calculateLabelPositions(templateId, quantity = 30) {
  const tpl = AVERY_TEMPLATES[templateId] || AVERY_TEMPLATES["avery-5160"];
  const positions = [];
  const maxLabels = Math.min(quantity, tpl.perSheet);
  for (let i = 0; i < maxLabels; i++) {
    const col = i % tpl.cols;
    const row = Math.floor(i / tpl.cols);
    const x = tpl.marginLeft + col * (tpl.labelWidth + tpl.gutterH);
    const y = tpl.marginTop + row * (tpl.labelHeight + tpl.gutterV);
    positions.push({
      index: i,
      col,
      row,
      x,
      y,
      width: tpl.labelWidth,
      height: tpl.labelHeight
    });
  }
  return { template: tpl, positions };
}
async function getCodeImageDataUrl(generator, payload, options, logoDataUrl = "") {
  if (generator.id === "qr-code") {
    const blob = await engine.renderStyledQr(options, { data: payload, image: logoDataUrl, scale: 2 });
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }
  return (await drawBarcode(generator, payload, options)).toDataURL("image/png");
}
async function drawBarcode(generator, payload, options) {
  const canvas = document.createElement("canvas");
  const printScale = (Number(options.scale) || 3) * 2;
  await engine.render(generator, payload, { ...options, scale: printScale }, { canvas });
  return canvas;
}
async function canvasFromDataUrl(dataUrl) {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  canvas.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0);
  return canvas;
}
async function deflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
function packRows(samples, rowBytes, height) {
  const out = new Uint8Array((rowBytes + 1) * height);
  let o = 0;
  let i = 0;
  for (let y = 0; y < height; y++) {
    out[o++] = 2;
    const end = i + rowBytes;
    if (y === 0) while (i < end) out[o++] = samples[i++];
    else for (; i < end; i++) out[o++] = samples[i] - samples[i - rowBytes];
  }
  return deflate(out);
}
var preparedPictures = /* @__PURE__ */ new WeakMap();
function addPictureHook(jsPDF) {
  jsPDF.API.processUCMPICTURE ||= function(bytes, index, alias) {
    const pic = preparedPictures.get(bytes);
    const toText = this.__addimage__.arrayBufferToBinaryString;
    return {
      alias,
      index,
      data: toText(bytes),
      width: pic.width,
      height: pic.height,
      colorSpace: pic.colors === 1 ? "DeviceGray" : "DeviceRGB",
      bitsPerComponent: 8,
      filter: "FlateDecode",
      predictor: 15,
      decodeParameters: `/Predictor 15 /Colors ${pic.colors} /BitsPerComponent 8 /Columns ${pic.width}`,
      ...pic.alpha ? { sMask: toText(pic.alpha) } : {}
    };
  };
}
async function preparePdfPicture(canvas) {
  const { width, height } = canvas;
  const px = canvas.getContext("2d").getImageData(0, 0, width, height).data;
  let grey = true;
  let opaque = true;
  for (let i = 0; i < px.length && (grey || opaque); i += 4) {
    if (px[i] !== px[i + 1] || px[i] !== px[i + 2]) grey = false;
    if (px[i + 3] !== 255) opaque = false;
  }
  const colors = grey ? 1 : 3;
  const samples = new Uint8Array(width * height * colors);
  const alpha = opaque ? null : new Uint8Array(width * height);
  for (let i = 0, o = 0, a = 0; i < px.length; i += 4) {
    samples[o++] = px[i];
    if (!grey) {
      samples[o++] = px[i + 1];
      samples[o++] = px[i + 2];
    }
    if (alpha) alpha[a++] = px[i + 3];
  }
  const data = await packRows(samples, width * colors, height);
  preparedPictures.set(data, { width, height, colors, alpha: alpha && await packRows(alpha, width, height) });
  return { data, format: "UCMPICTURE", aspect: width / height };
}
function placeCodeInCell(doc, pos, image, aspect, caption = "", format = "PNG", alias = void 0, isQr = false) {
  const pad = 2;
  const clear = isQr ? caption ? 1 : 1.5 : 0;
  const captionH = caption ? 3.4 : 0;
  const cellW = pos.width - pad * 2;
  const cellH = pos.height - pad * 2 - captionH;
  const drawW = Math.min(cellW + 2 * clear, (cellH + 2 * clear) * aspect);
  const drawH = drawW / aspect;
  const drawX = pos.x + pad + (cellW - drawW) / 2;
  const drawY = pos.y + pad + (cellH - drawH) / 2;
  doc.addImage(image, format, drawX, drawY, drawW, drawH, alias);
  if (caption) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    let text = caption;
    while (text.length > 1 && doc.getTextWidth(text) > cellW) text = `${text.slice(0, -2)}…`;
    doc.text(text, pos.x + pos.width / 2, pos.y + pos.height - pad - 0.6, { align: "center" });
  }
}
async function generatePdfSheetFromList({
  generator,
  items,
  options = {},
  logoDataUrl = "",
  templateId = "avery-5160",
  showCaption = false,
  onProgress = null,
  download = true
}) {
  if (!generator) throw new Error("A valid generator is required.");
  if (!items || !items.length) throw new Error("No values to print.");
  const tpl = AVERY_TEMPLATES[templateId];
  if (!tpl || !tpl.perSheet || tpl.perSheet < 2) throw new Error("Choose an Avery label sheet template.");
  const jsPDF = await loadJsPdf();
  const canPrepare = typeof CompressionStream === "function";
  if (canPrepare) addPictureHook(jsPDF);
  const doc = new jsPDF({ compress: true, orientation: "portrait", unit: tpl.unit, format: tpl.format });
  const { positions } = calculateLabelPositions(templateId, tpl.perSheet);
  const isSquare = ["qr-code", "aztec"].includes(generator.id);
  const latinOnly = /^[\x20-\x7E\xA0-\xFF]*$/;
  const pictures = /* @__PURE__ */ new Map();
  let captionsSkipped = 0;
  for (let i = 0; i < items.length; i++) {
    if (i > 0 && i % tpl.perSheet === 0) doc.addPage();
    let picture = pictures.get(items[i]);
    if (!picture) {
      const dataUrl = canPrepare && generator.id !== "qr-code" ? "" : await getCodeImageDataUrl(generator, items[i], options, logoDataUrl);
      if (canPrepare) {
        const canvas = dataUrl ? await canvasFromDataUrl(dataUrl) : await drawBarcode(generator, items[i], options);
        picture = { ...await preparePdfPicture(canvas), alias: `code-${pictures.size}` };
      } else {
        picture = { data: dataUrl, format: "PNG", aspect: await imageAspect(dataUrl) };
      }
      pictures.set(items[i], picture);
    }
    const aspect = isSquare ? 1 : picture.aspect;
    let caption = "";
    if (showCaption) {
      if (latinOnly.test(items[i])) caption = items[i];
      else captionsSkipped++;
    }
    placeCodeInCell(doc, positions[i % tpl.perSheet], picture.data, aspect, caption, picture.format, picture.alias, generator.id === "qr-code");
    if (onProgress) onProgress({ current: i + 1, total: items.length, percent: Math.round((i + 1) / items.length * 100) });
    if (i % 4 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  const filename = `${templateId}-${generator.id}-${items.length}-codes-${Date.now()}.pdf`;
  if (download) doc.save(filename);
  doc.filename = filename;
  doc.count = items.length;
  doc.captionsSkipped = captionsSkipped;
  return doc;
}
function imageAspect(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.width && img.height ? img.width / img.height : 3);
    img.onerror = () => resolve(3);
    img.src = dataUrl;
  });
}
async function generatePdfLabelSheet({
  generator,
  payload,
  options = {},
  logoDataUrl = "",
  templateId,
  templateKey,
  quantity = 30,
  sheetTitle = "Barcodes & QR Labels",
  showCaption = true,
  canvasOrDataUrl = null,
  caption = "",
  download = true
}) {
  const jsPDF = await loadJsPdf();
  const effectiveTemplateId = templateId || templateKey || "avery-5160";
  const tpl = AVERY_TEMPLATES[effectiveTemplateId] || AVERY_TEMPLATES["avery-5160"];
  const doc = new jsPDF({
    compress: true,
    // lossless Flate: a 30-label sheet is ~6 KB instead of ~2 MB
    orientation: "portrait",
    unit: tpl.unit,
    format: tpl.format
  });
  let imgDataUrl = "";
  if (canvasOrDataUrl) {
    if (typeof canvasOrDataUrl === "string") {
      imgDataUrl = canvasOrDataUrl;
    } else if (canvasOrDataUrl.toDataURL) {
      imgDataUrl = canvasOrDataUrl.toDataURL("image/png");
    }
  }
  const effectiveGen = generator || { id: "code128", name: "Code 128" };
  const effectivePayload = payload || caption || "SAMPLE";
  if (!imgDataUrl) {
    imgDataUrl = await getCodeImageDataUrl(effectiveGen, effectivePayload, options, logoDataUrl);
  }
  const genId = effectiveGen.id || "code128";
  const isQrOrSquare2D = ["qr-code", "aztec"].includes(genId);
  const aspect = isQrOrSquare2D ? 1 : await imageAspect(imgDataUrl);
  if (effectiveTemplateId === "single-center") {
    if (sheetTitle) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text(sheetTitle, tpl.pageWidth / 2, 32, { align: "center" });
    }
    const isQr = genId === "qr-code";
    const imgSize = isQr ? 148 : isQrOrSquare2D ? 120 : Math.min(150, 120 * aspect);
    const imgHeight = imgSize / aspect;
    const imgX = (tpl.pageWidth - imgSize) / 2;
    const imgY = isQr ? 42 : 55;
    doc.addImage(imgDataUrl, "PNG", imgX, imgY, imgSize, imgHeight);
    if (showCaption) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(14);
      doc.text(effectivePayload, tpl.pageWidth / 2, imgY + imgHeight + 15, { align: "center", maxWidth: 170 });
    }
    const filename2 = `sign-${genId}-${Date.now()}.pdf`;
    if (download) {
      doc.save(filename2);
    }
    doc.filename = filename2;
    doc.count = 1;
    return doc;
  }
  const total = Math.max(1, Math.min(300, Math.floor(Number(quantity) || tpl.perSheet)));
  const { positions: sheetPositions } = calculateLabelPositions(effectiveTemplateId, tpl.perSheet);
  for (let i = 0; i < total; i++) {
    if (i > 0 && i % tpl.perSheet === 0) doc.addPage();
    placeCodeInCell(doc, sheetPositions[i % tpl.perSheet], imgDataUrl, aspect, "", "PNG", void 0, genId === "qr-code");
  }
  const filename = `${effectiveTemplateId}-${genId}-${Date.now()}.pdf`;
  if (download) {
    doc.save(filename);
  }
  doc.filename = filename;
  doc.count = total;
  return doc;
}

// js/export/csv-reader.js
var CSV_FILE_MAX_BYTES = 5 * 1024 * 1024;
var CSV_FILE_ENDINGS = [".csv", ".tsv", ".txt"];
var KNOWN_HEADER_NAMES = ["sku", "barcodes", "barcode", "variant sku", "variant barcode", "gtin", "ean", "upc", "handle", "url handle", "title"];
var BARCODE_COLUMN_NAMES = ["barcodes", "barcode", "variant barcode", "gtin", "ean", "upc"];
var SKU_COLUMN_NAMES = ["sku", "variant sku"];
var RETAIL_FORMAT_IDS = ["ean-13", "upc-a", "isbn", "itf-14"];
var norm = (s) => String(s ?? "").trim().toLowerCase();
function parseDelimited(text) {
  if (typeof text !== "string" || !text) return { rows: [], delimiter: null, error: null };
  const src = text.charCodeAt(0) === 65279 ? text.slice(1) : text;
  const firstLine = src.split(/\r?\n/).find((l) => l.trim()) || "";
  const delimiter = firstLine.includes("	") ? "	" : src.includes(",") ? "," : null;
  if (!delimiter) {
    const rows2 = [];
    src.split(/\r?\n/).forEach((raw, i) => {
      const value = raw.trim();
      if (value) rows2.push({ cells: [value], line: i + 1 });
    });
    return { rows: rows2, delimiter: null, error: null };
  }
  const rows = [];
  let cells = [];
  let cell = "";
  let quoted = false;
  let line = 1;
  let rowLine = 1;
  let quoteLine = 0;
  const endCell = () => {
    cells.push(cell.trim());
    cell = "";
  };
  const endRow = () => {
    endCell();
    if (cells.some((c) => c !== "")) rows.push({ cells, line: rowLine });
    cells = [];
  };
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else {
        if (ch === "\n") line++;
        cell += ch;
      }
      continue;
    }
    if (ch === '"' && cell.trim() === "") {
      quoted = true;
      quoteLine = line;
      cell = "";
      continue;
    }
    if (ch === delimiter) {
      endCell();
      continue;
    }
    if (ch === "\r" && src[i + 1] === "\n") continue;
    if (ch === "\n") {
      endRow();
      line++;
      rowLine = line;
      continue;
    }
    cell += ch;
  }
  if (quoted) return { rows: [], delimiter, error: { line: quoteLine } };
  endRow();
  return { rows, delimiter, error: null };
}
function looksLikeHeader(cells) {
  return Array.isArray(cells) && cells.some((c) => KNOWN_HEADER_NAMES.includes(norm(c)));
}
function columnCount(rows) {
  return rows.reduce((n, r) => Math.max(n, r.cells.length), 0);
}
function columnLabels(rows, hasHeader) {
  const names = hasHeader && rows.length ? rows[0].cells : [];
  return Array.from({ length: columnCount(rows) }, (_, i) => names[i] ? names[i] : `Column ${i + 1}`);
}
function defaultColumnIndex(headerCells, generatorId) {
  const names = (headerCells || []).map(norm);
  const wanted = RETAIL_FORMAT_IDS.includes(generatorId) ? BARCODE_COLUMN_NAMES : SKU_COLUMN_NAMES;
  for (const w of wanted) {
    const i = names.indexOf(w);
    if (i >= 0) return i;
  }
  return 0;
}
function pickColumn(rows, { column = 0, hasHeader = false, limit = Infinity } = {}) {
  const data = hasHeader ? rows.slice(1) : rows;
  const name = hasHeader && rows.length ? norm(rows[0].cells[column]) : "";
  const splitsBarcodes = BARCODE_COLUMN_NAMES.includes(name);
  const entries = [];
  let emptyCells = 0;
  let multiCells = 0;
  for (const { cells, line } of data) {
    let value = (cells[column] ?? "").trim();
    if (splitsBarcodes && value.includes(";")) {
      const parts = value.split(";").map((p) => p.trim()).filter(Boolean);
      if (parts.length > 1) multiCells++;
      value = parts[0] || "";
    }
    if (!value) {
      emptyCells++;
      continue;
    }
    entries.push({ value, line });
  }
  return { entries: entries.slice(0, limit), leftOut: Math.max(0, entries.length - limit), emptyCells, multiCells };
}
function describeColumnCounts({ codes, label, emptyCells = 0, multiCells = 0 }) {
  const unnamed = /^Column \d+$/.test(label);
  const column = unnamed ? label.toLowerCase() : `column ${label}`;
  const cell = unnamed ? `cell in ${column}` : `${label} cell`;
  const parts = [`${codes} code${codes === 1 ? "" : "s"} from ${column}.`];
  if (emptyCells) parts.push(`${emptyCells} row${emptyCells === 1 ? "" : "s"} skipped: the ${cell} was empty.`);
  if (multiCells) parts.push(`${multiCells} cell${multiCells === 1 ? "" : "s"} had more than one barcode; the first was used.`);
  return parts.join(" ");
}
function checkCsvFile(file) {
  const name = String(file?.name || "").toLowerCase();
  if (!CSV_FILE_ENDINGS.some((e) => name.endsWith(e))) return "Choose a .csv, .tsv or .txt file.";
  if (!(file.size <= CSV_FILE_MAX_BYTES)) return "That file is larger than 5 MB. Save only the columns you need in a smaller file, or paste them into the box.";
  return null;
}
function unclosedQuoteMessage(line) {
  return `The quote that starts on line ${line} is never closed, so nothing can be read. Check that line in your file.`;
}

// js/export/batch-exporter.js
function generateSequenceList({
  prefix = "",
  start = 1,
  count = 10,
  padLength = 3,
  suffix = ""
} = {}) {
  const first = parseInt(start, 10);
  const safeStart = Number.isNaN(first) ? 1 : Math.max(0, first);
  const safeCount = Math.min(200, Math.max(1, parseInt(count, 10) || 10));
  const safePad = Math.max(0, Math.min(10, parseInt(padLength, 10) || 0));
  const items = [];
  for (let i = 0; i < safeCount; i++) {
    const num = safeStart + i;
    const numStr = safePad > 0 ? String(num).padStart(safePad, "0") : String(num);
    items.push(`${prefix}${numStr}${suffix}`);
  }
  return items;
}
function generateDigitSequence(generator, { lead, start = 1, count = 10 }) {
  const { digits } = generator.batch;
  const stop = (error) => ({ values: [], error });
  const own = String(lead || "").replace(/[\s-]/g, "");
  if (!own) return stop("Type your starting digits to see the codes.");
  if (!/^[0-9]+$/.test(own)) return stop("Starting digits can only be numbers.");
  const room = digits - own.length;
  if (room < 1) return stop(`Use at most ${digits - 1} starting digits, so there is room for the number that counts up.`);
  const highest = 10 ** room - 1;
  if (start + count - 1 > highest) {
    return stop(`With ${own.length} starting digits, the numbers can only go up to ${highest}. Use a lower start number, fewer codes or fewer starting digits.`);
  }
  const values = Array.from({ length: count }, (_, i) => generator.schema.computeChecksum(own + String(start + i).padStart(room, "0")));
  return { values, error: "" };
}
var BATCH_LIMIT = 200;
function parseCsvOrLinesDetailed(rawText, limit = BATCH_LIMIT, { hasHeader = false, column = 0 } = {}) {
  const { rows, error } = parseDelimited(rawText);
  if (error) return { entries: [], leftOut: 0, emptyCells: 0, multiCells: 0, error };
  return { ...pickColumn(rows, { column, hasHeader, limit }), error: null };
}
function findInvalidBatchItems(generator, entries) {
  const invalid = [];
  for (const { value, line } of entries) {
    const { valid, error } = engine.validate(generator, value);
    if (!valid) invalid.push({ line, value, error });
  }
  return invalid;
}
function sanitizeZipFilename(payload, index, ext) {
  const indexPrefix = String(index + 1).padStart(3, "0");
  const safePayload = payload.replace(/^https?:\/\//i, "").replace(/[^a-zA-Z0-9_\-\.]/g, "_").slice(0, 30);
  return `${indexPrefix}_${safePayload}.${ext}`;
}
async function generateBatchZip({
  generator,
  items,
  format = "png",
  scaleFactor = 2,
  options = {},
  logoDataUrl = "",
  onProgress = null
}) {
  if (!generator) throw new Error("A valid generator is required for batch export.");
  if (!items || !items.length) throw new Error("No items provided for batch generation.");
  const JSZip = await loadJsZip();
  const zip = new JSZip();
  const total = items.length;
  const offscreenCanvas = format === "png" && generator.id !== "qr-code" ? document.createElement("canvas") : null;
  for (let i = 0; i < total; i++) {
    const item = items[i];
    const filename = sanitizeZipFilename(item, i, format);
    if (format === "svg") {
      if (generator.id === "qr-code") {
        const svgText = await engine.renderStyledQr(options, { data: item, image: logoDataUrl, scale: scaleFactor, format: "svg" });
        zip.file(filename, svgText);
      } else {
        let svgString = await engine.renderSVG(generator, item, { ...options, scale: (Number(options.scale) || 3) * scaleFactor, cornerRadius: (Number(options.cornerRadius) || 0) * scaleFactor });
        if (Number(options.cornerRadius) > 0) svgString = applySvgCornerRadius(svgString, Number(options.cornerRadius) * scaleFactor);
        zip.file(filename, svgWithPrintSize(svgString, generator, (Number(options.scale) || 3) * scaleFactor));
      }
    } else {
      if (generator.id === "qr-code") {
        const pngBlob = await engine.renderStyledQr(options, { data: item, image: logoDataUrl, scale: scaleFactor });
        zip.file(filename, pngBlob);
      } else {
        await engine.render(generator, item, { ...options, scale: (Number(options.scale) || 3) * scaleFactor, cornerRadius: (Number(options.cornerRadius) || 0) * scaleFactor }, { canvas: offscreenCanvas });
        const dataUrl = pngDataUrlWithDpi(offscreenCanvas.toDataURL("image/png"), pngDpiFor(generator, (Number(options.scale) || 3) * scaleFactor));
        const base64Data = dataUrl.split(",")[1];
        zip.file(filename, base64Data, { base64: true });
      }
    }
    if (onProgress) {
      const current = i + 1;
      const percent = Math.round(current / total * 100);
      onProgress({ current, total, percent, currentItem: item });
    }
    if (i % 2 === 0) {
      await new Promise((resolve) => setTimeout(resolve, 8));
    }
  }
  const zipBlob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 6 }
  });
  const zipFilename = `batch-${generator.id}-${total}-codes-${Date.now()}.zip`;
  downloadBlob(zipBlob, zipFilename);
  return {
    success: true,
    count: total,
    zipBlob,
    filename: zipFilename
  };
}

// js/export/label-maker.js
var LABEL_PRESETS = {
  "retail-225-125": {
    id: "retail-225-125",
    name: 'Retail Price & Apparel (2.25" × 1.25")',
    category: "thermal",
    widthIn: 2.25,
    heightIn: 1.25,
    widthMm: 57.15,
    heightMm: 31.75,
    description: "Common retail price tag size",
    defaultLayout: "vertical-stack",
    averyTemplateId: "avery-5160"
  },
  "asset-200-100": {
    id: "asset-200-100",
    name: 'Compact Asset / Jewelry (2.0" × 1.0")',
    category: "thermal",
    widthIn: 2,
    heightIn: 1,
    widthMm: 50.8,
    heightMm: 25.4,
    description: "Compact asset barcode & jewelry price tag",
    defaultLayout: "side-by-side",
    averyTemplateId: "avery-5160"
  },
  "bin-300-200": {
    id: "bin-300-200",
    name: 'Warehouse Shelf & Bin (3.0" × 2.0")',
    category: "thermal",
    widthIn: 3,
    heightIn: 2,
    widthMm: 76.2,
    heightMm: 50.8,
    description: "Warehouse rack, bin location & inventory shelf tag",
    defaultLayout: "warehouse-bin",
    averyTemplateId: "avery-5163"
  },
  "shipping-400-600": {
    id: "shipping-400-600",
    name: 'Logistics & Shipping Box (4.0" × 6.0")',
    category: "thermal",
    widthIn: 4,
    heightIn: 6,
    widthMm: 101.6,
    heightMm: 152.4,
    description: "Standard carrier & carton outer shipping label",
    defaultLayout: "vertical-stack",
    averyTemplateId: null
    // bigger than the labels on any sheet here
  },
  "avery-5160": {
    id: "avery-5160",
    name: 'Avery® 5160 / 8160 Compatible (2.625" × 1.0")',
    category: "sheet",
    widthIn: 2.625,
    heightIn: 1,
    widthMm: 66.675,
    heightMm: 25.4,
    description: "30 labels per Letter sheet (Desktop laser / inkjet)",
    defaultLayout: "side-by-side",
    averyTemplateId: "avery-5160"
  },
  "avery-5163": {
    id: "avery-5163",
    name: 'Avery® 5163 / 8163 Compatible (4.0" × 2.0")',
    category: "sheet",
    widthIn: 4,
    heightIn: 2,
    widthMm: 101.6,
    heightMm: 50.8,
    description: "10 labels per Letter sheet (Desktop laser / inkjet)",
    defaultLayout: "vertical-stack",
    averyTemplateId: "avery-5163"
  },
  "avery-l7160": {
    id: "avery-l7160",
    name: "Avery® L7160 Compatible (63.5mm × 38.1mm)",
    category: "sheet",
    widthIn: 2.5,
    heightIn: 1.5,
    widthMm: 63.5,
    heightMm: 38.1,
    description: "21 labels per A4 sheet (European standard)",
    defaultLayout: "vertical-stack",
    averyTemplateId: "avery-l7160"
  },
  "amazon-fnsku-5160": {
    id: "amazon-fnsku-5160",
    name: 'Amazon FBA / FNSKU (1.0" × 2.625" • Avery 5160 / Thermal)',
    category: "fba",
    widthIn: 2.625,
    heightIn: 1,
    widthMm: 66.675,
    heightMm: 25.4,
    description: `Amazon FBA unit label: Code 128 FNSKU, product name, condition, with Amazon's 0.25" / 0.125" white space`,
    defaultLayout: "amazon-fba",
    averyTemplateId: "avery-5160"
  },
  // Amazon's A4 FNSKU sheets (Seller Central's list, UCM-SELL-01 R2). Sizes as Amazon gives them; sheet
  // layouts in pdf-exporter.js. Named by size only: brands' sheets can differ slightly, so users test-print.
  "amazon-fnsku-a4-21": {
    id: "amazon-fnsku-a4-21",
    name: "Amazon FBA / FNSKU (A4, 21 per sheet • 63.5mm × 38.1mm)",
    category: "fba",
    widthIn: 63.5 / 25.4,
    heightIn: 38.1 / 25.4,
    widthMm: 63.5,
    heightMm: 38.1,
    description: `Amazon FBA unit label on an A4 sheet, 21 per sheet, with Amazon's 0.25" / 0.125" white space`,
    defaultLayout: "amazon-fba",
    averyTemplateId: "avery-l7160"
  },
  "amazon-fnsku-a4-24": {
    id: "amazon-fnsku-a4-24",
    name: "Amazon FBA / FNSKU (A4, 24 per sheet • 63.5mm × 33.9mm)",
    category: "fba",
    widthIn: 63.5 / 25.4,
    heightIn: 33.9 / 25.4,
    widthMm: 63.5,
    heightMm: 33.9,
    description: `Amazon FBA unit label on an A4 sheet, 24 per sheet, with Amazon's 0.25" / 0.125" white space`,
    defaultLayout: "amazon-fba",
    averyTemplateId: "a4-24-63x34"
  },
  "amazon-fnsku-a4-27": {
    id: "amazon-fnsku-a4-27",
    name: "Amazon FBA / FNSKU (A4, 27 per sheet • 63.5mm × 29.6mm)",
    category: "fba",
    widthIn: 63.5 / 25.4,
    heightIn: 29.6 / 25.4,
    widthMm: 63.5,
    heightMm: 29.6,
    description: `Amazon FBA unit label on an A4 sheet, 27 per sheet, with Amazon's 0.25" / 0.125" white space`,
    defaultLayout: "amazon-fba",
    averyTemplateId: "a4-27-63x30"
  },
  "amazon-fnsku-a4-40": {
    id: "amazon-fnsku-a4-40",
    name: "Amazon FBA / FNSKU (A4, 40 per sheet • 52.5mm × 29.7mm, no margins)",
    category: "fba",
    widthIn: 52.5 / 25.4,
    heightIn: 29.7 / 25.4,
    widthMm: 52.5,
    heightMm: 29.7,
    description: `Amazon FBA unit label on an A4 sheet, 40 per sheet (no sheet margins), with Amazon's 0.25" / 0.125" white space`,
    defaultLayout: "amazon-fba",
    averyTemplateId: "a4-40-52x30"
  },
  "amazon-fnsku-a4-44": {
    id: "amazon-fnsku-a4-44",
    name: "Amazon FBA / FNSKU (A4, 44 per sheet • 48.5mm × 25.4mm)",
    category: "fba",
    widthIn: 48.5 / 25.4,
    heightIn: 25.4 / 25.4,
    widthMm: 48.5,
    heightMm: 25.4,
    description: `Amazon FBA unit label on an A4 sheet, 44 per sheet, with Amazon's 0.25" / 0.125" white space`,
    defaultLayout: "amazon-fba",
    averyTemplateId: "a4-44-48x25"
  }
};
var LABEL_LAYOUTS = {
  "vertical-stack": {
    id: "vertical-stack",
    name: "Vertical Stack",
    subtitle: "Retail standard: Title, Price, Barcode, SKU",
    iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="7" y1="7" x2="17" y2="7"/><line x1="7" y1="11" x2="13" y2="11"/><rect x="6" y="14" width="12" height="4"/></svg>`
  },
  "side-by-side": {
    id: "side-by-side",
    name: "Side-by-Side",
    subtitle: "Ideal for 2D QR, Data Matrix & compact tags",
    iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="5" y="6" width="6" height="12"/><line x1="14" y1="8" x2="19" y2="8"/><line x1="14" y1="12" x2="19" y2="12"/><line x1="14" y1="16" x2="17" y2="16"/></svg>`
  },
  "warehouse-bin": {
    id: "warehouse-bin",
    name: "Warehouse Bin Tag",
    subtitle: "Location header banner, large barcode & metadata",
    iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="3" y="3" width="18" height="6" fill="currentColor" fill-opacity="0.25"/><rect x="6" y="11" width="12" height="5"/><line x1="6" y1="19" x2="18" y2="19"/></svg>`
  },
  "minimal-price": {
    id: "minimal-price",
    name: "Minimalist Price",
    subtitle: "Prominent price callout with centered barcode",
    iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="7" y1="7" x2="13" y2="7"/><rect x="6" y="11" width="12" height="6"/><line x1="8" y1="19" x2="16" y2="19"/></svg>`
  },
  "amazon-fba": {
    id: "amazon-fba",
    name: "Amazon FBA / FNSKU",
    subtitle: "Amazon's label contents: product name, Code 128 FNSKU, condition",
    iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="6" y1="6" x2="18" y2="6"/><rect x="5" y="9" width="14" height="8"/><line x1="6" y1="20" x2="12" y2="20"/></svg>`
  }
};
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && ctx.measureText(joined).width <= maxWidth) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}
function wrapAnywhere(ctx, text, maxWidth) {
  const fits = (line) => ctx.measureText(line).width <= maxWidth;
  const lines = [""];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    const joined = last ? `${last} ${word}` : word;
    if (fits(joined)) {
      lines[lines.length - 1] = joined;
      continue;
    }
    if (fits(word)) {
      lines.push(word);
      continue;
    }
    let part = last ? `${last} ` : "";
    lines.pop();
    for (const char of word) {
      if (part && !fits(part + char)) {
        lines.push(part.trimEnd());
        part = "";
      }
      part += char;
    }
    lines.push(part);
  }
  return lines;
}
function fitText(ctx, text, { font, size, maxWidth, lineCounts = [1], min = 0.8 }) {
  const clean = String(text || "").trim();
  const smallest = Math.round(size * min);
  for (const count of lineCounts) {
    for (let px = size; px >= smallest; px--) {
      ctx.font = font(px);
      const lines2 = wrapText(ctx, clean, maxWidth);
      if (lines2.length <= count && lines2.every((line) => ctx.measureText(line).width <= maxWidth)) return { lines: lines2, cut: false };
    }
  }
  const most = lineCounts[lineCounts.length - 1];
  const lines = wrapAnywhere(ctx, clean, maxWidth);
  if (lines.length <= most) return { lines, cut: false };
  const kept = lines.slice(0, most);
  let last = Array.from(kept[most - 1]);
  while (last.length && ctx.measureText(`${last.join("").trimEnd()}…`).width > maxWidth) last = last.slice(0, -1);
  kept[most - 1] = `${last.join("").trimEnd()}…`;
  return { lines: kept, cut: true };
}
function drawImageAspect(ctx, img, boxX, boxY, boxW, boxH, align = "center", clear = 0) {
  if (!img) return;
  const [targetX, targetY, targetW, targetH] = [boxX - clear, boxY - clear, boxW + 2 * clear, boxH + 2 * clear];
  const imgW = img.naturalWidth || img.videoWidth || img.width || 1;
  const imgH = img.naturalHeight || img.videoHeight || img.height || 1;
  const aspect = imgW / imgH;
  let drawW = targetW;
  let drawH = drawW / aspect;
  if (drawH > targetH) {
    drawH = targetH;
    drawW = drawH * aspect;
  }
  let drawX = targetX;
  if (align === "center") {
    drawX = targetX + (targetW - drawW) / 2;
  } else if (align === "right") {
    drawX = targetX + (targetW - drawW);
  }
  const drawY = targetY + (targetH - drawH) / 2;
  const smoothing = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.imageSmoothingEnabled = smoothing;
}
function renderLabelToCanvas(canvas, {
  presetId = "retail-225-125",
  layoutId = "vertical-stack",
  title = "Organic Dark Roast Coffee",
  currency = "$",
  price = "14.99",
  isPriceBold = true,
  sku = "SKU: DRK-16OZ",
  footnote = "Store #104 • Best Before 12/26",
  showCutline = false,
  showCodeText = true,
  codeImage = null,
  codeText = "",
  isSquare2D = false,
  isQr = false
} = {}) {
  const preset = LABEL_PRESETS[presetId] || LABEL_PRESETS["retail-225-125"];
  const layout = LABEL_LAYOUTS[layoutId] || LABEL_LAYOUTS["vertical-stack"];
  const DPI = 300;
  const canvasW = Math.round(preset.widthIn * DPI);
  const canvasH = Math.round(preset.heightIn * DPI);
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasW, canvasH);
  const padX = Math.round(canvasW * 0.05);
  const padY = Math.round(canvasH * 0.06);
  const innerW = canvasW - padX * 2;
  const innerH = canvasH - padY * 2;
  if (showCutline) {
    ctx.save();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(6, 6, canvasW - 12, canvasH - 12);
    ctx.restore();
  }
  let formattedPrice = "";
  if (price && price.trim().length > 0) {
    const symbol = currency === "none" ? "" : currency || "$";
    formattedPrice = `${symbol}${price.trim()}`;
  }
  ctx.fillStyle = "#0f172a";
  ctx.textBaseline = "top";
  const GROTESK = '"Space Grotesk", -apple-system, sans-serif';
  const titleFace = (px) => `bold ${px}px ${GROTESK}`;
  const semiFace = (px) => `600 ${px}px ${GROTESK}`;
  const priceFace = (px) => `${isPriceBold ? 800 : 600} ${px}px ${GROTESK}`;
  const monoFace = (px) => `700 ${px}px "JetBrains Mono", monospace`;
  const noteFace = (px) => `500 ${px}px "Nunito", -apple-system, sans-serif`;
  const shortened = /* @__PURE__ */ new Set();
  const fit = (field, text, how) => {
    const { lines, cut } = fitText(ctx, text, how);
    if (cut) shortened.add(field);
    return lines;
  };
  const linesFor = (codeH, lineH) => codeH - lineH >= innerH * 0.45 ? [1, 2] : [1];
  if (layout.id === "vertical-stack") {
    let currentY = padY;
    let priceWidth = 0;
    let priceText = "";
    let priceFont = "";
    if (formattedPrice) {
      priceText = fit("price", formattedPrice, { font: priceFace, size: isPriceBold ? 32 : 28, maxWidth: innerW / 2, min: 0.6 })[0];
      priceFont = ctx.font;
      priceWidth = ctx.measureText(priceText).width + 16;
    }
    const titleLines = fit("title", title, { font: titleFace, size: 22, maxWidth: innerW - priceWidth, lineCounts: [2] });
    const titleLineH = 26;
    titleLines.forEach((line, idx) => ctx.fillText(line, padX, currentY + idx * titleLineH));
    if (priceText) {
      ctx.font = priceFont;
      ctx.textAlign = "right";
      ctx.fillText(priceText, padX + innerW, currentY);
      ctx.textAlign = "left";
    }
    const headerHeight = Math.max(titleLines.length * titleLineH, formattedPrice ? 36 : 24);
    currentY += headerHeight + 8;
    const hasSku = Boolean(sku && sku.trim());
    const hasFootnote = Boolean(footnote && footnote.trim());
    let availableCodeH = padY + innerH - currentY - 8 - (hasSku ? 22 : 0) - (hasFootnote ? 18 : 0);
    let skuLines = [];
    let skuFont = "";
    if (hasSku) {
      skuLines = fit("sku", sku, { font: monoFace, size: 18, maxWidth: innerW, lineCounts: linesFor(availableCodeH, 22) });
      skuFont = ctx.font;
      availableCodeH -= (skuLines.length - 1) * 22;
    }
    let noteLines = [];
    let noteFont = "";
    if (hasFootnote) {
      noteLines = fit("footnote", footnote, { font: noteFace, size: 14, maxWidth: innerW, lineCounts: linesFor(availableCodeH, 18) });
      noteFont = ctx.font;
      availableCodeH -= (noteLines.length - 1) * 18;
    }
    if (codeImage && availableCodeH > 30) {
      drawImageAspect(ctx, codeImage, padX, currentY, innerW, availableCodeH, "center", isQr ? 8 : 0);
    }
    let footerY = padY + innerH - skuLines.length * 22 - noteLines.length * 18;
    ctx.textAlign = "center";
    ctx.font = skuFont || ctx.font;
    for (const line of skuLines) {
      ctx.fillText(line, padX + innerW / 2, footerY);
      footerY += 22;
    }
    ctx.font = noteFont || ctx.font;
    ctx.fillStyle = "#64748b";
    for (const line of noteLines) {
      ctx.fillText(line, padX + innerW / 2, footerY);
      footerY += 18;
    }
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "left";
  } else if (layout.id === "side-by-side") {
    const splitRatio = isSquare2D ? 0.44 : 0.48;
    const leftW = Math.round(innerW * splitRatio);
    const rightX = padX + leftW + 16;
    const rightW = innerW - leftW - 16;
    if (codeImage) {
      drawImageAspect(ctx, codeImage, padX, padY, leftW, innerH, "center", isQr ? Math.min(padX, padY, 16) : 0);
    }
    let rightY = padY + 4;
    if (title && title.trim()) {
      for (const line of fit("title", title, { font: titleFace, size: 22, maxWidth: rightW, lineCounts: [2] })) {
        ctx.fillText(line, rightX, rightY);
        rightY += 26;
      }
      rightY += 6;
    }
    if (formattedPrice) {
      ctx.fillText(fit("price", formattedPrice, { font: priceFace, size: isPriceBold ? 36 : 30, maxWidth: rightW, min: 0.6 })[0], rightX, rightY);
      rightY += 40;
    }
    if (sku && sku.trim()) {
      for (const line of fit("sku", sku, { font: monoFace, size: 17, maxWidth: rightW, lineCounts: [1, 2] })) {
        ctx.fillText(line, rightX, rightY);
        rightY += 24;
      }
    }
    if (footnote && footnote.trim()) {
      ctx.fillStyle = "#64748b";
      for (const line of fit("footnote", footnote, { font: noteFace, size: 13, maxWidth: rightW, lineCounts: [2] })) {
        ctx.fillText(line, rightX, rightY);
        rightY += 18;
      }
      ctx.fillStyle = "#0f172a";
    }
  } else if (layout.id === "warehouse-bin") {
    let currentY = padY;
    const bannerH = 44;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(padX, currentY, innerW, bannerH);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    const hasFootnote = Boolean(footnote && footnote.trim());
    const headerText = hasFootnote ? footnote : sku || "AISLE 01 • BIN A-01";
    const banner = fit(hasFootnote ? "footnote" : "sku", headerText, { font: monoFace, size: 24, maxWidth: innerW - 16, min: 0.6 });
    ctx.fillText(banner[0], padX + innerW / 2, currentY + (bannerH - parseInt(/(\d+)px/.exec(ctx.font)[1], 10)) / 2);
    ctx.fillStyle = "#0f172a";
    currentY += bannerH + 12;
    let availableCodeH = padY + innerH - currentY - 6 - (title ? 26 : 0) - (sku ? 22 : 0);
    let titleLines = [];
    let titleFont = "";
    if (title) {
      titleLines = fit("title", title, { font: titleFace, size: 20, maxWidth: innerW, lineCounts: linesFor(availableCodeH, 26) });
      titleFont = ctx.font;
      availableCodeH -= (titleLines.length - 1) * 26;
    }
    let skuLines = [];
    let skuFont = "";
    if (sku) {
      skuLines = fit("sku", sku, { font: monoFace, size: 18, maxWidth: innerW, lineCounts: linesFor(availableCodeH, 22) });
      skuFont = ctx.font;
      availableCodeH -= (skuLines.length - 1) * 22;
    }
    if (codeImage && availableCodeH > 40) {
      drawImageAspect(ctx, codeImage, padX, currentY, innerW, availableCodeH, "center", isQr ? 6 : 0);
    }
    let metaY = padY + innerH - titleLines.length * 26 - skuLines.length * 22;
    ctx.font = titleFont || ctx.font;
    for (const line of titleLines) {
      ctx.fillText(line, padX + innerW / 2, metaY);
      metaY += 26;
    }
    ctx.font = skuFont || ctx.font;
    for (const line of skuLines) {
      ctx.fillText(line, padX + innerW / 2, metaY);
      metaY += 22;
    }
    ctx.textAlign = "left";
  } else if (layout.id === "minimal-price") {
    let currentY = padY;
    ctx.textAlign = "center";
    if (formattedPrice) {
      ctx.fillText(fit("price", formattedPrice, { font: (px) => `800 ${px}px ${GROTESK}`, size: 46, maxWidth: innerW, min: 0.6 })[0], padX + innerW / 2, currentY);
      currentY += 54;
    } else if (title) {
      const titleRoom = padY + innerH - currentY - 34 - 34;
      for (const line of fit("title", title, { font: titleFace, size: 26, maxWidth: innerW, lineCounts: linesFor(titleRoom, 34) })) {
        ctx.fillText(line, padX + innerW / 2, currentY);
        currentY += 34;
      }
    }
    const [bottomField, bottomText] = [["sku", sku], ["title", title], ["footnote", footnote]].find(([, text]) => text && text.trim()) || [];
    let availableCodeH = padY + innerH - currentY - 34;
    let bottomLines = [];
    if (bottomText) {
      bottomLines = fit(bottomField, bottomText, { font: (px) => `600 ${px}px "JetBrains Mono", monospace`, size: 16, maxWidth: innerW, lineCounts: linesFor(availableCodeH, 20) });
      availableCodeH -= (bottomLines.length - 1) * 20;
    }
    ctx.fillStyle = "#475569";
    bottomLines.forEach((line, i) => ctx.fillText(line, padX + innerW / 2, padY + innerH - (bottomLines.length - i) * 20));
    ctx.fillStyle = "#0f172a";
    if (codeImage && availableCodeH > 35) {
      drawImageAspect(ctx, codeImage, padX, currentY, innerW, availableCodeH, "center", isQr ? 8 : 0);
    }
    ctx.textAlign = "left";
  } else if (layout.id === "amazon-fba") {
    const fbaX = Math.max(padX, Math.ceil(0.25 * DPI));
    const fbaY = Math.max(padY, Math.ceil(0.125 * DPI));
    const fbaW = canvasW - fbaX * 2;
    const fbaH = canvasH - fbaY * 2;
    let currentY = fbaY;
    const titleLines = title.trim() ? fit("title", title, { font: semiFace, size: 20, maxWidth: fbaW, lineCounts: [2] }) : [""];
    for (const line of titleLines) {
      ctx.fillText(line, fbaX, currentY);
      currentY += 24;
    }
    currentY += 4;
    const bottomH = 44;
    const availableCodeH = fbaY + fbaH - currentY - bottomH - 4;
    if (codeImage && availableCodeH > 30) {
      drawImageAspect(ctx, codeImage, fbaX, currentY, fbaW, availableCodeH, "center", isQr ? 4 : 0);
    }
    let botY = fbaY + fbaH - bottomH;
    const fnskuText = codeText || sku || "";
    ctx.textAlign = "center";
    ctx.fillText(fit("sku", fnskuText, { font: monoFace, size: 18, maxWidth: fbaW, min: 0.6 })[0] || "", fbaX + fbaW / 2, botY);
    botY += 22;
    const condText = footnote || "New";
    ctx.fillStyle = "#475569";
    ctx.fillText(fit("footnote", condText, { font: semiFace, size: 15, maxWidth: fbaW })[0] || "", fbaX + fbaW / 2, botY);
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "left";
  }
  return { shortened: [...shortened] };
}
function exportLabelPng(canvas, filename = "product-label.png") {
  canvas.toBlob(async (rawBlob) => {
    if (!rawBlob) return;
    const blob = await pngBlobWithDpi(rawBlob, 300);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 6e4);
  }, "image/png");
}
async function exportSingleLabelPdf({
  canvas,
  presetId = "retail-225-125",
  filename = ""
}) {
  const jsPDF = await loadJsPdf();
  const preset = LABEL_PRESETS[presetId] || LABEL_PRESETS["retail-225-125"];
  const isLandscape = preset.widthMm >= preset.heightMm;
  const doc = new jsPDF({
    compress: true,
    // lossless Flate: a 30-label sheet is ~6 KB instead of ~2 MB
    orientation: isLandscape ? "landscape" : "portrait",
    unit: "mm",
    format: [preset.widthMm, preset.heightMm]
  });
  const imgData = canvas.toDataURL("image/png");
  doc.addImage(imgData, "PNG", 0, 0, preset.widthMm, preset.heightMm);
  const outName = filename || `label-${preset.id}-${Date.now()}.pdf`;
  doc.save(outName);
  return { success: true, filename: outName };
}
function placeLabel(pos, preset) {
  const scale = Math.min(1, pos.width / preset.widthMm, pos.height / preset.heightMm);
  const width = preset.widthMm * scale;
  const height = preset.heightMm * scale;
  return { x: pos.x + (pos.width - width) / 2, y: pos.y + (pos.height - height) / 2, width, height, scale };
}
function renderLabelSheetPreview(sheetCanvas, labelCanvas, presetId) {
  const PX_PER_MM = 4;
  const preset = LABEL_PRESETS[presetId];
  const { template, positions } = calculateLabelPositions(preset.averyTemplateId, Infinity);
  sheetCanvas.width = Math.round(template.pageWidth * PX_PER_MM);
  sheetCanvas.height = Math.round(template.pageHeight * PX_PER_MM);
  const ctx = sheetCanvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, sheetCanvas.width, sheetCanvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.strokeStyle = "#c3c9d4";
  ctx.lineWidth = 1;
  for (const p of positions) {
    const at = placeLabel(p, preset);
    ctx.drawImage(labelCanvas, ...[at.x, at.y, at.width, at.height].map((mm2) => mm2 * PX_PER_MM));
    ctx.strokeRect(...[p.x, p.y, p.width, p.height].map((mm2) => mm2 * PX_PER_MM));
  }
  const { scale, width, height } = placeLabel(positions[0], preset);
  return { template, scale, fills: template.labelWidth - width < 1 && template.labelHeight - height < 1 };
}
async function exportLabelSheetPdf({
  canvas,
  presetId,
  filename = ""
}) {
  const preset = LABEL_PRESETS[presetId];
  const templateId = preset.averyTemplateId;
  const jsPDF = await loadJsPdf();
  const tpl = AVERY_TEMPLATES[templateId];
  const doc = new jsPDF({
    compress: true,
    // lossless Flate: a 30-label sheet is ~6 KB instead of ~2 MB
    orientation: "portrait",
    unit: tpl.unit,
    format: tpl.format
  });
  const { positions } = calculateLabelPositions(templateId, tpl.perSheet);
  const imgData = canvas.toDataURL("image/png");
  positions.forEach((pos) => {
    const at = placeLabel(pos, preset);
    doc.addImage(imgData, "PNG", at.x, at.y, at.width, at.height);
  });
  const outName = filename || `sheet-${templateId}-${Date.now()}.pdf`;
  doc.save(outName);
  return { success: true, count: positions.length, filename: outName };
}
function printThermalRoll({ canvas, presetId = "retail-225-125" }) {
  const preset = LABEL_PRESETS[presetId] || LABEL_PRESETS["retail-225-125"];
  let styleEl = document.getElementById("label-dynamic-print-style");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "label-dynamic-print-style";
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `
    @media print {
      @page {
        size: ${preset.widthIn}in ${preset.heightIn}in;
        margin: 0;
      }
      body * {
        visibility: hidden !important;
      }
      #label-print-target, #label-print-target * {
        visibility: visible !important;
      }
      #label-print-target {
        position: fixed !important;
        left: 0 !important;
        top: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      #label-print-target img {
        width: 100% !important;
        height: 100% !important;
        object-fit: contain !important;
      }
    }
  `;
  let printTarget = document.getElementById("label-print-target");
  if (!printTarget) {
    printTarget = document.createElement("div");
    printTarget.id = "label-print-target";
    document.body.appendChild(printTarget);
  }
  const dataUrl = canvas.toDataURL("image/png");
  printTarget.innerHTML = `<img src="${dataUrl}" alt="Print Label Preview">`;
  setTimeout(() => {
    window.print();
  }, 100);
}

// js/v2-studio.js
var ENGINE_NAMES = { "bwip-js": "barcode engine", "qr-code-styling": "QR code engine", jspdf: "PDF tool", jszip: "ZIP tool" };
var ENGINE_STATUS_DELAY_MS = 300;
var ENGINE_SLOW_MS = 15e3;
var WAITING_HINT = "Available when the code has loaded";
function loadFailureMessage(err) {
  if (!err || err.name !== "EngineLoadError") return null;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "You appear to be offline. Connect, then try again.";
  return `The ${ENGINE_NAMES[err.engine] || "tool"} didn't load. Check your connection, then try again.`;
}
var outsideLimit = ({ warnBelow, warnAbove }, value) => warnBelow ? value < warnBelow.value : value > warnAbove?.value;
var TEXT_BATCH_PREFIX = "SKU-";
function batchListExample(gen) {
  if (gen?.batch?.list) return gen.batch.list.join("\n");
  if (gen?.batch?.digits) return generateDigitSequence(gen, { lead: gen.schema.defaultPayload.slice(0, -1), start: 1, count: 3 }).values.join("\n");
  return gen?.id === "qr-code" ? "https://example.com/menu\nhttps://example.com/booking\nhttps://example.com/reviews" : "SKU-1001\nSKU-1002\nSKU-1003";
}
var V2StudioApp = class {
  constructor() {
    this.engine = engine;
    this.currentGenerator = null;
    this.activeCategory = "all";
    this.debounceTimer = null;
    this.announceTimer = null;
    this.lastAnnouncement = "";
    this.currentOptions = {};
    this.engineSeq = 0;
    this.engineWaitFor = null;
    this.engineShowTimer = null;
    this.engineSlowTimer = null;
    this.activeWizardId = "url";
    this.activeLogoDataUrl = "";
    this.activeLogoPresetId = "none";
    this.activeScaleFactor = 2;
    this.qrOptions = {
      errorCorrectionLevel: "M",
      dotsType: "rounded",
      dotsColor: "#0f1117",
      backgroundColor: "#ffffff",
      transparentBg: false,
      padding: 4,
      // in the code's own squares
      gradientEnabled: false,
      gradientColor1: "#0f1117",
      gradientColor2: "#1e3a8a",
      gradientRotation: 45,
      cornerType: "extra-rounded",
      cornerColor: "#0f1117",
      cornerDotType: "dot",
      cornerDotColor: "#0f1117"
    };
    this.barcodeOptions = {
      barColor: "#0f1117",
      bgColor: "#ffffff",
      textMatch: true,
      // the numbers follow the bars
      textColor: "#0f1117",
      transparentBg: false
    };
    const savedLaser = localStorage.getItem("ucm_laser_fx");
    this.laserFxEnabled = savedLaser !== null ? savedLaser === "true" : true;
    this.activeAccent = "crimson";
    this.activeBatchMode = "seq";
    this.labelState = {
      presetId: "retail-225-125",
      layoutId: "vertical-stack"
    };
    this.cornerRadius = 0;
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
    prefetchEngines();
    const urlParams = new URLSearchParams(window.location.search);
    const paramSymbology = urlParams.get("symbology") || urlParams.get("format");
    const paramWizard = urlParams.get("wizard");
    const paramPayload = urlParams.get("payload") || urlParams.get("data");
    const aliasMap = {
      "code39": "code-39",
      "code128": "code-128",
      "ean13": "ean-13",
      "upca": "upc-a",
      "itf14": "itf-14",
      "isbn13": "isbn",
      "isbn-13": "isbn",
      "datamatrix": "data-matrix",
      "gs1datamatrix": "gs1-data-matrix",
      "gs1-datamatrix": "gs1-data-matrix",
      "azteccode": "aztec",
      "qrcode": "qr-code"
    };
    const resolvedSymbology = aliasMap[paramSymbology?.toLowerCase()] || paramSymbology;
    let targetGenId = "qr-code";
    if (resolvedSymbology && getGenerator(resolvedSymbology)) {
      targetGenId = resolvedSymbology;
    }
    const initialGen = getGenerator(targetGenId) || getAllGenerators()[0];
    this.selectGenerator(initialGen.id);
    if (paramWizard && targetGenId === "qr-code" && getWizard(paramWizard)) {
      this.selectWizard(paramWizard);
    }
    const paramSize = urlParams.get("size")?.toLowerCase();
    const sizeSelect = isDataMatrix(targetGenId) && document.getElementById("ctrl-symbolSize");
    if (sizeSelect && [...sizeSelect.options].some((o) => o.value === paramSize)) {
      sizeSelect.value = paramSize;
      sizeSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (paramPayload && targetGenId !== "qr-code") {
      this.dom.payloadInput.value = paramPayload;
      this.scheduleRender();
    }
    if (urlParams.get("from") === "scanner") this.applyScannerHandoff();
    const paramPreset = urlParams.get("preset");
    const paramLabel = urlParams.get("label") || urlParams.get("labelmaker");
    if (LABEL_PRESETS[paramPreset]?.category === "fba" && !paramPayload && targetGenId === "code-128") {
      this.dom.payloadInput.value = "";
      this.scheduleRender();
    }
    if (paramPreset && LABEL_PRESETS[paramPreset]) {
      this.labelState.presetId = paramPreset;
      if (this.dom.labelPresetSelect) {
        this.dom.labelPresetSelect.value = paramPreset;
        this.dom.labelPresetSelect.dispatchEvent(new Event("change"));
      }
    }
    if (paramLabel || paramPreset) {
      setTimeout(() => {
        this.openLabelMakerModal();
      }, 150);
    }
    const paramBatch = urlParams.get("batch");
    if (paramBatch === "open" || paramBatch === "true") {
      const mode = urlParams.get("batchmode") === "list" ? "csv" : null;
      setTimeout(() => this.openBatchModal({ mode }), 150);
    }
  }
  cacheDom() {
    this.dom = {
      themeToggleBtn: document.getElementById("theme-toggle-btn"),
      categoryPills: document.getElementById("category-pills"),
      symbologySelect: document.getElementById("symbology-select"),
      symbologyDesc: document.getElementById("symbology-desc"),
      // Dynamic Controls & Payload
      standardPayloadGroup: document.getElementById("standard-payload-group"),
      payloadInput: document.getElementById("payload-input"),
      autoChecksumBtn: document.getElementById("auto-checksum-btn"),
      validationStatus: document.getElementById("validation-status"),
      dynamicControlsDeck: document.getElementById("dynamic-controls-deck"),
      dynamicControlsGrid: document.getElementById("dynamic-controls-grid"),
      // QR Wizards
      qrWizardSection: document.getElementById("qr-wizard-section"),
      qrWizardNav: document.getElementById("qr-wizard-nav"),
      wizardFormContainer: document.getElementById("wizard-form-container"),
      wizardAdvice: document.getElementById("wizard-advice"),
      wizardInsideText: document.getElementById("wizard-inside-text"),
      wizardInsideNote: document.getElementById("wizard-inside-note"),
      btnCopyInside: document.getElementById("btn-copy-inside"),
      // Styling Accordion
      stylingAccordion: document.getElementById("styling-accordion"),
      ctrlErrorCorrectionLevel: document.getElementById("ctrl-errorCorrectionLevel"),
      ctrlDotsType: document.getElementById("ctrl-dotsType"),
      ctrlDotsColor: document.getElementById("ctrl-dotsColor"),
      ctrlBackgroundColor: document.getElementById("ctrl-backgroundColor"),
      ctrlQrPadding: document.getElementById("ctrl-qrPadding"),
      ctrlTransparentBg: document.getElementById("ctrl-transparentBg"),
      // Gradient Suite
      ctrlGradientEnabled: document.getElementById("ctrl-gradientEnabled"),
      gradientControlsPanel: document.getElementById("gradient-controls-panel"),
      ctrlGradientColor1: document.getElementById("ctrl-gradientColor1"),
      ctrlGradientColor2: document.getElementById("ctrl-gradientColor2"),
      ctrlGradientRotation: document.getElementById("ctrl-gradientRotation"),
      // Eye Corner Styling
      ctrlCornerType: document.getElementById("ctrl-cornerType"),
      ctrlCornerColor: document.getElementById("ctrl-cornerColor"),
      ctrlCornerDotType: document.getElementById("ctrl-cornerDotType"),
      ctrlCornerDotColor: document.getElementById("ctrl-cornerDotColor"),
      // Center Logo Dropzone & Presets
      logoDropzone: document.getElementById("logo-dropzone"),
      logoFileInput: document.getElementById("logo-file-input"),
      dropzoneText: document.getElementById("dropzone-text"),
      logoPreviewBox: document.getElementById("logo-preview-box"),
      logoThumbImg: document.getElementById("logo-thumb-img"),
      btnChangeLogo: document.getElementById("btn-change-logo"),
      btnRemoveLogo: document.getElementById("btn-remove-logo"),
      presetIconsGrid: document.getElementById("preset-icons-grid"),
      // Inspector Live Stage & Viewport Tools
      previewStage: document.getElementById("preview-stage"),
      btnToggleBg: document.getElementById("btn-toggle-bg"),
      previewCanvas: document.getElementById("preview-canvas"),
      qrStyledContainer: document.getElementById("qr-styled-container"),
      previewErrorBox: document.getElementById("preview-error-box"),
      previewErrorText: document.getElementById("preview-error-text"),
      previewStatus: document.getElementById("preview-status"),
      previewLoading: document.getElementById("preview-loading"),
      previewLoadingText: document.getElementById("preview-loading-text"),
      previewLoadingSlow: document.getElementById("preview-loading-slow"),
      btnPreviewRetry: document.getElementById("btn-preview-retry"),
      // Readout & Meta
      specFormat: document.getElementById("spec-format"),
      specIso: document.getElementById("spec-iso"),
      specChecksum: document.getElementById("spec-checksum"),
      specQuietZone: document.getElementById("spec-quiet-zone"),
      // Action Export Buttons
      btnDownloadSvg: document.getElementById("btn-download-svg"),
      btnDownloadEps: document.getElementById("btn-download-eps"),
      btnDownloadPng: document.getElementById("btn-download-png"),
      scaleFactorSelect: document.getElementById("scale-factor-select"),
      btnOpenPdfModal: document.getElementById("btn-open-pdf-modal"),
      btnCopyClipboard: document.getElementById("btn-copy-clipboard"),
      btnCheckScan: document.getElementById("btn-check-scan"),
      scanCheckOutput: document.getElementById("scan-check-output"),
      btnOpenBatchModal: document.getElementById("btn-open-batch-modal"),
      // Avery PDF Modal
      pdfModal: document.getElementById("pdf-modal"),
      btnClosePdfModal: document.getElementById("btn-close-pdf-modal"),
      btnCancelPdf: document.getElementById("btn-cancel-pdf"),
      btnGeneratePdf: document.getElementById("btn-generate-pdf"),
      pdfTemplateSelect: document.getElementById("pdf-template-select"),
      pdfQuantityInput: document.getElementById("pdf-quantity-input"),
      valPdfQuantity: document.getElementById("val-pdf-quantity"),
      pdfSheetTitle: document.getElementById("pdf-sheet-title"),
      pdfShowCaption: document.getElementById("pdf-show-caption"),
      // Batch Modal & Tabs
      batchModal: document.getElementById("batch-modal"),
      btnCloseBatchModal: document.getElementById("btn-close-batch-modal"),
      btnCancelBatch: document.getElementById("btn-cancel-batch"),
      btnGenerateBatch: document.getElementById("btn-generate-batch"),
      tabBatchSeq: document.getElementById("tab-batch-seq"),
      tabBatchCsv: document.getElementById("tab-batch-csv"),
      batchSeqPanel: document.getElementById("batch-seq-panel"),
      batchCsvPanel: document.getElementById("batch-csv-panel"),
      batchPrefix: document.getElementById("batch-prefix"),
      batchLead: document.getElementById("batch-lead"),
      batchStart: document.getElementById("batch-start"),
      batchCount: document.getElementById("batch-count"),
      batchPad: document.getElementById("batch-pad"),
      batchSuffix: document.getElementById("batch-suffix"),
      batchSeqPreview: document.getElementById("batch-seq-preview"),
      batchCsvInput: document.getElementById("batch-csv-input"),
      valBatchCsvCount: document.getElementById("val-batch-csv-count"),
      btnBatchCsvOpen: document.getElementById("btn-batch-csv-open"),
      batchCsvFile: document.getElementById("batch-csv-file"),
      batchCsvHeader: document.getElementById("batch-csv-header"),
      batchCsvColumnGroup: document.getElementById("batch-csv-column-group"),
      batchCsvColumn: document.getElementById("batch-csv-column"),
      batchCsvSummary: document.getElementById("batch-csv-summary"),
      batchFormatSelect: document.getElementById("batch-format-select"),
      batchScaleSelect: document.getElementById("batch-scale-select"),
      batchScaleGroup: document.getElementById("batch-scale-group"),
      batchAveryTemplateGroup: document.getElementById("batch-avery-template-group"),
      batchAveryTemplate: document.getElementById("batch-avery-template"),
      batchAveryCaptionRow: document.getElementById("batch-avery-caption-row"),
      batchAveryCaption: document.getElementById("batch-avery-caption"),
      batchMessageBox: document.getElementById("batch-message-box"),
      batchGenerateText: document.getElementById("batch-generate-text"),
      batchProgressBox: document.getElementById("batch-progress-box"),
      batchProgressStatus: document.getElementById("batch-progress-status"),
      batchProgressPercent: document.getElementById("batch-progress-percent"),
      batchProgressFill: document.getElementById("batch-progress-fill"),
      // Physical Label Maker Modal
      btnOpenLabelModal: document.getElementById("btn-open-label-modal"),
      labelModal: document.getElementById("label-maker-modal"),
      btnCloseLabelModal: document.getElementById("btn-close-label-modal"),
      btnCloseLabelModalFooter: document.getElementById("btn-close-label-modal-footer"),
      labelPresetSelect: document.getElementById("label-preset-select"),
      labelLayoutPicker: document.getElementById("label-layout-picker"),
      labelFieldTitle: document.getElementById("label-field-title"),
      labelFieldCurrency: document.getElementById("label-field-currency"),
      labelFieldPrice: document.getElementById("label-field-price"),
      labelFieldSku: document.getElementById("label-field-sku"),
      labelFieldFootnote: document.getElementById("label-field-footnote"),
      labelToggleCutline: document.getElementById("label-toggle-cutline"),
      labelTogglePriceBold: document.getElementById("label-toggle-price-bold"),
      labelDimensionBadge: document.getElementById("label-dimension-badge"),
      labelPreviewCanvas: document.getElementById("label-preview-canvas"),
      btnPrintThermal: document.getElementById("btn-print-thermal"),
      btnExportLabelPdf: document.getElementById("btn-export-label-pdf"),
      btnExportLabelSheet: document.getElementById("btn-export-label-sheet"),
      btnExportLabelPng: document.getElementById("btn-export-label-png"),
      labelNameWarning: document.getElementById("label-name-warning"),
      labelSheetCanvas: document.getElementById("label-sheet-canvas"),
      labelFitWarning: document.getElementById("label-fit-warning"),
      labelSheetNote: document.getElementById("label-sheet-note"),
      btnPreviewSheet: document.getElementById("btn-preview-sheet"),
      recentsNote: document.getElementById("recents-note"),
      // Tactical Accents & History
      accentDots: document.querySelectorAll(".accent-dot"),
      recentHistoryContainer: document.getElementById("recent-history-container"),
      recentChipsList: document.getElementById("recent-chips-list"),
      btnClearHistory: document.getElementById("btn-clear-history"),
      // Adaptive Styling Panels
      stylingAccordionTitle: document.getElementById("styling-accordion-title"),
      qrStylingPanel: document.getElementById("qr-styling-panel"),
      barcodeStylingPanel: document.getElementById("barcode-styling-panel"),
      ctrlBarcodeColor: document.getElementById("ctrl-barcodeColor"),
      ctrlBarcodeBgColor: document.getElementById("ctrl-barcodeBgColor"),
      ctrlBarcodeTextMatch: document.getElementById("ctrl-barcodeTextMatch"),
      ctrlBarcodeTextColor: document.getElementById("ctrl-barcodeTextColor"),
      barcodeTextColorRow: document.getElementById("barcode-text-color-row"),
      barcodeTextSettings: document.getElementById("barcode-text-settings"),
      barcodeTextWarning: document.getElementById("warn-barcodeTextColor"),
      ctrlBarcodeTransparentBg: document.getElementById("ctrl-barcodeTransparentBg"),
      barcodePresetGrid: document.getElementById("barcode-preset-grid"),
      // Universal Image Geometry Controls (Corner Radius)
      ctrlCornerRadius: document.getElementById("ctrl-cornerRadius"),
      cornerPresetRow: document.getElementById("corner-preset-row"),
      // Laser FX & Scanability Specs
      btnToggleLaser: document.getElementById("btn-toggle-laser"),
      laserScanBeam: document.getElementById("laser-scan-beam"),
      specScanability: document.getElementById("spec-scanability"),
      // Symbology Matrix & Alerts
      symbologyMatrix: document.getElementById("symbology-matrix-grid"),
      toastContainer: document.getElementById("toast-container")
    };
  }
  /* --- Theme Management --- */
  initTheme() {
    const saved = localStorage.getItem("ucm_theme") || "light";
    document.documentElement.setAttribute("data-theme", saved);
    this.updateThemeButton(saved);
  }
  toggleTheme() {
    const curr = document.documentElement.getAttribute("data-theme") || "light";
    const next = curr === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("ucm_theme", next);
    this.updateThemeButton(next);
  }
  updateThemeButton(theme) {
    if (!this.dom.themeToggleBtn) return;
    this.dom.themeToggleBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    this.dom.themeToggleBtn.innerHTML = theme === "dark" ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg> <span>Light</span>` : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg> <span>Dark</span>`;
  }
  /* --- Accent colour --- */
  initAccentSystem() {
    const saved = localStorage.getItem("ucm_accent") || "crimson";
    this.setAccent(saved);
    if (this.dom.accentDots) {
      this.dom.accentDots.forEach((dot) => {
        dot.addEventListener("click", (e) => {
          const accent = e.currentTarget.dataset.accent;
          if (accent) this.setAccent(accent);
        });
      });
    }
  }
  setAccent(accent) {
    this.activeAccent = accent;
    document.documentElement.setAttribute("data-accent", accent);
    localStorage.setItem("ucm_accent", accent);
    if (this.dom.accentDots) {
      this.dom.accentDots.forEach((dot) => {
        dot.classList.toggle("active", dot.dataset.accent === accent);
      });
    }
  }
  /* --- Category & Format Navigation --- */
  renderCategoryPills() {
    const categories = [
      {
        id: "all",
        label: "All Formats",
        iconSvg: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`
      },
      {
        id: "2d",
        label: "2D and QR",
        iconSvg: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="6" height="6" x="3" y="3" rx="1"/><rect width="6" height="6" x="15" y="3" rx="1"/><rect width="6" height="6" x="3" y="15" rx="1"/><path d="M21 16v3a2 2 0 0 1-2 2h-3M15 11h.01M18 11h.01M15 15h.01M11 15h.01M11 18h.01M11 21h.01"/></svg>`
      },
      {
        id: "retail",
        label: "Retail & GS1",
        iconSvg: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`
      },
      {
        id: "logistics",
        label: "Logistics & 1D",
        iconSvg: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`
      }
    ];
    this.dom.categoryPills.innerHTML = categories.map((cat) => `
      <button type="button" class="cat-pill ${cat.id === this.activeCategory ? "active" : ""}" data-category="${cat.id}">
        ${cat.iconSvg} <span>${cat.label}</span>
      </button>
    `).join("");
    this.dom.categoryPills.querySelectorAll(".cat-pill").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const selectedCat = e.currentTarget.dataset.category;
        this.activeCategory = selectedCat;
        this.dom.categoryPills.querySelectorAll(".cat-pill").forEach((b) => b.classList.remove("active"));
        e.currentTarget.classList.add("active");
        this.populateSymbologySelect();
        if (selectedCat !== "all" && this.currentGenerator && this.currentGenerator.category !== selectedCat) {
          const inCat = getGeneratorsByCategory(selectedCat);
          if (inCat.length > 0) {
            this.selectGenerator(inCat[0].id);
          }
        }
      });
    });
  }
  populateSymbologySelect() {
    if (this.activeCategory === "all") {
      const group2D = getGeneratorsByCategory("2d");
      const groupRetail = getGeneratorsByCategory("retail");
      const groupLogistics = getGeneratorsByCategory("logistics");
      this.dom.symbologySelect.innerHTML = `
        <optgroup label="2D codes">
          ${group2D.map((g) => `<option value="${g.id}">${g.name}</option>`).join("")}
        </optgroup>
        <optgroup label="Retail & Point of Sale (GS1)">
          ${groupRetail.map((g) => `<option value="${g.id}">${g.name}</option>`).join("")}
        </optgroup>
        <optgroup label="Logistics, Shipping & 1D Asset Tracking">
          ${groupLogistics.map((g) => `<option value="${g.id}">${g.name}</option>`).join("")}
        </optgroup>
      `;
    } else {
      const generators = getGeneratorsByCategory(this.activeCategory);
      this.dom.symbologySelect.innerHTML = generators.map((gen) => `
        <option value="${gen.id}">${gen.name}</option>
      `).join("");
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
    showGuide(document.getElementById("code-guide"), GUIDES[gen.id]);
    if (this.activeCategory !== "all" && this.activeCategory !== gen.category) {
      this.activeCategory = gen.category;
      this.dom.categoryPills.querySelectorAll(".cat-pill").forEach((b) => {
        b.classList.toggle("active", b.dataset.category === gen.category);
      });
      this.populateSymbologySelect();
      this.dom.symbologySelect.value = gen.id;
    }
    this.currentOptions = {};
    if (Array.isArray(gen.controls)) {
      gen.controls.forEach((ctrl) => {
        this.currentOptions[ctrl.id] = ctrl.default;
      });
    }
    const isQR = gen.id === "qr-code";
    this.dom.qrWizardSection.style.display = isQR ? "block" : "none";
    document.getElementById("qr-border-note").hidden = !isQR;
    this.dom.standardPayloadGroup.style.display = isQR ? "none" : "block";
    if (this.dom.btnDownloadEps) this.dom.btnDownloadEps.hidden = isQR;
    if (this.dom.stylingAccordion) {
      this.dom.stylingAccordion.style.display = "block";
    }
    if (this.dom.qrStylingPanel) {
      this.dom.qrStylingPanel.style.display = isQR ? "block" : "none";
    }
    if (this.dom.barcodeStylingPanel) {
      this.dom.barcodeStylingPanel.style.display = isQR ? "none" : "block";
    }
    if (this.dom.barcodeTextSettings) this.dom.barcodeTextSettings.hidden = gen.category === "2d";
    if (this.dom.stylingAccordionTitle) {
      this.dom.stylingAccordionTitle.textContent = isQR ? "QR styling, colours and logo" : "Barcode styling and colours";
    }
    const hasMod10 = ["ean-13", "upc-a", "itf-14"].includes(gen.id);
    this.dom.autoChecksumBtn.style.display = hasMod10 ? "inline-flex" : "none";
    this.dom.specFormat.textContent = gen.name;
    this.dom.specIso.textContent = gen.specStandards || "";
    this.dom.specQuietZone.textContent = gen.quietZone || "";
    if (!isQR) {
      this.setPayloadMultiline(gen.schema?.inputType === "textarea");
      this.dom.payloadInput.placeholder = gen.schema?.placeholder || "Enter barcode data";
      if (!this.dom.payloadInput.value || this.dom.payloadInput.dataset.lastGen !== gen.id) {
        this.dom.payloadInput.value = gen.schema && gen.schema.defaultPayload ? gen.schema.defaultPayload : gen.defaultPayload || "123456";
      }
      this.dom.payloadInput.dataset.lastGen = gen.id;
      this.renderDynamicControls(gen);
    } else {
      if (this.dom.dynamicControlsDeck) {
        this.dom.dynamicControlsDeck.style.display = "none";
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
    if (!current || current.tagName === "TEXTAREA" === multi) return;
    const el = document.createElement(multi ? "textarea" : "input");
    if (multi) {
      el.rows = 3;
      el.className = "tactile-input tactile-textarea";
    } else {
      el.type = "text";
      el.className = "tactile-input";
    }
    el.id = current.id;
    el.value = current.value;
    el.placeholder = current.placeholder;
    Object.assign(el.dataset, current.dataset);
    el.addEventListener("input", () => this.scheduleRender());
    current.replaceWith(el);
    this.dom.payloadInput = el;
  }
  /* --- Dynamic Controls Panel for 1D/2D Barcodes --- */
  renderDynamicControls(generator) {
    if (!this.dom.dynamicControlsDeck || !this.dom.dynamicControlsGrid) return;
    if (!generator.controls || generator.controls.length === 0) {
      this.dom.dynamicControlsDeck.style.display = "none";
      return;
    }
    this.dom.dynamicControlsDeck.style.display = "block";
    this.dom.dynamicControlsGrid.innerHTML = generator.controls.map((ctrl) => {
      const val = this.currentOptions[ctrl.id] !== void 0 ? this.currentOptions[ctrl.id] : ctrl.default;
      if (ctrl.type === "slider") {
        const unit = ctrl.unit || "";
        const hasAuto = ctrl.autoValue !== void 0;
        const isAuto = hasAuto && val === ctrl.autoValue;
        const warning = ctrl.warnBelow || ctrl.warnAbove;
        return `
          <div class="control-row">
            <div class="control-label-row">
              <label class="form-label" for="ctrl-${ctrl.id}">${ctrl.label}</label>
              <span class="control-label-tools">
                ${hasAuto ? `<button type="button" class="control-auto-btn" data-auto-for="${ctrl.id}" ${isAuto ? "hidden" : ""}>Auto</button>` : ""}
                <input type="text" inputmode="${hasAuto ? "text" : "decimal"}" class="control-value-input" id="val-${ctrl.id}" value="${isAuto ? "Auto" : `${val}${unit}`}" aria-label="${ctrl.label} value" autocomplete="off">
              </span>
            </div>
            ${sliderRow(ctrl.id, ctrl.label.toLowerCase(), `<input type="range" class="tactile-slider dynamic-ctrl" id="ctrl-${ctrl.id}" data-id="${ctrl.id}" data-type="slider" data-unit="${unit}" min="${ctrl.min}" max="${ctrl.max}" value="${val}" step="${ctrl.step || 1}">`)}
            ${warning ? `<p class="control-warning" id="warn-${ctrl.id}" role="status" ${outsideLimit(ctrl, Number(val)) ? "" : "hidden"}>${warning.text}</p>` : ""}
          </div>
        `;
      }
      if (ctrl.type === "toggle") {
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
                ${val ? "checked" : ""}
              >
              <span class="tactile-toggle-slider"></span>
            </label>
          </div>
        `;
      }
      if (ctrl.type === "select") {
        return `
          <div class="control-row">
            <label class="form-label" for="ctrl-${ctrl.id}">${ctrl.label}</label>
            <select class="symbology-select-box dynamic-ctrl" id="ctrl-${ctrl.id}" data-id="${ctrl.id}" data-type="select" style="padding: 0.45rem 0.65rem; font-size: 0.88rem;">
              ${ctrl.options.map((opt) => `<option value="${opt.value}" ${opt.value == val ? "selected" : ""}>${opt.label}</option>`).join("")}
            </select>
          </div>
        `;
      }
      if (ctrl.type === "text") {
        const safeVal = String(val ?? "").replace(/"/g, "&quot;");
        return `
          <div class="control-row">
            <label class="form-label" for="ctrl-${ctrl.id}">${ctrl.label}</label>
            <input type="text" class="tactile-input dynamic-ctrl" id="ctrl-${ctrl.id}" data-id="${ctrl.id}" data-type="text" value="${safeVal}" placeholder="${ctrl.placeholder || ""}" autocomplete="off">
          </div>
        `;
      }
      if (ctrl.type === "isbn-price") {
        const picked = this.currentOptions.addonChoice || "";
        return `
          <div class="control-row">
            <label class="form-label" for="ctrl-${ctrl.id}">${ctrl.label}</label>
            <select class="symbology-select-box" id="ctrl-${ctrl.id}" style="padding: 0.45rem 0.65rem; font-size: 0.88rem;">
              ${PRICE_CHOICES.map((c) => `<option value="${c.value}" ${c.value === picked ? "selected" : ""}>${c.label}</option>`).join("")}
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
      if (ctrl.type === "color") {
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
      return "";
    }).join("");
    syncStepButtons(this.dom.dynamicControlsGrid);
    this.bindIsbnPrice(generator);
    this.dom.dynamicControlsGrid.querySelectorAll(".dynamic-ctrl").forEach((el) => {
      const id = el.dataset.id;
      const type = el.dataset.type;
      const handler = () => {
        if (type === "slider") {
          const numVal = Number(el.value);
          this.currentOptions[id] = numVal;
          showControlValue(id, el.value + (el.dataset.unit || ""));
          const warning = document.getElementById(`warn-${id}`);
          if (warning) warning.hidden = !outsideLimit(generator.controls.find((c) => c.id === id), numVal);
        } else if (type === "toggle") {
          this.currentOptions[id] = el.checked;
        } else if (type === "select") {
          const val = el.value;
          this.currentOptions[id] = isNaN(val) ? val : Number(val);
        } else if (type === "text") {
          this.currentOptions[id] = el.value;
        } else if (type === "color") {
          this.currentOptions[id] = el.value;
          showControlValue(id, el.value);
        }
        this.scheduleRender();
      };
      el.addEventListener("input", handler);
      el.addEventListener("change", handler);
    });
    this.dom.dynamicControlsGrid.querySelectorAll(".control-auto-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ctrl = generator.controls.find((c) => c.id === btn.dataset.autoFor);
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
    if (!generator.controls.some((c) => c.type === "isbn-price")) return;
    const el = (id) => document.getElementById(id);
    const choice = el("ctrl-addon");
    const price = el("isbn-price");
    price.value = this.currentOptions.addonPrice || "";
    this.isbnPrice = mountIsbnPrice(
      { choice, price, priceRow: el("isbn-price-row"), code: el("isbn-price-code"), codeRow: el("isbn-price-code-row"), note: el("isbn-price-note"), gapRow: el("ctrl-addongap").closest(".control-row") },
      () => generator.schema.typedAddon(this.dom.payloadInput.value),
      () => {
        const { code, error } = isbnPriceCode(choice.value, price.value);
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
    if (!gen || typeof gen.controlHints !== "function") return;
    const hints = gen.controlHints(payload, options, engine.bwip);
    if (!hints) return;
    for (const [id, hint] of Object.entries(hints)) {
      const slider = document.getElementById(`ctrl-${id}`);
      const ctrl = gen.controls?.find((c) => c.id === id);
      if (!slider || !ctrl) continue;
      slider.min = hint.min;
      slider.max = hint.max;
      const isAuto = ctrl.autoValue !== void 0 && this.currentOptions[id] === ctrl.autoValue;
      const shown2 = isAuto ? hint.autoValue : Math.min(Math.max(Number(this.currentOptions[id]), hint.min), hint.max);
      slider.value = shown2;
      showControlValue(id, isAuto ? `Auto · ${hint.autoValue}` : `${shown2}${ctrl.unit || ""}`);
      const autoBtn = this.dom.dynamicControlsGrid.querySelector(`[data-auto-for="${id}"]`);
      if (autoBtn) autoBtn.hidden = isAuto;
    }
  }
  /* --- QR Wizard Sub-Navigation --- */
  renderWizardNav() {
    const wizards = getAllWizards();
    this.dom.qrWizardNav.innerHTML = wizards.map((wiz) => `
      <button type="button" class="wiz-tab-btn ${wiz.id === this.activeWizardId ? "active" : ""}" data-wizard="${wiz.id}">
        <span>${wiz.name}</span>
      </button>
    `).join("");
    this.dom.qrWizardNav.querySelectorAll(".wiz-tab-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const wid = e.currentTarget.dataset.wizard;
        this.selectWizard(wid);
      });
    });
    this.renderActiveWizardForm();
  }
  selectWizard(wizardId) {
    wizardId = getWizard(wizardId).id;
    this.activeWizardId = wizardId;
    showGuide(document.getElementById("qr-guide"), QR_GUIDES[wizardId]);
    this.dom.qrWizardNav.querySelectorAll(".wiz-tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.wizard === wizardId);
    });
    this.renderActiveWizardForm();
    this.scheduleRender();
  }
  renderActiveWizardForm() {
    const wizard = getWizard(this.activeWizardId);
    if (!wizard) return;
    this.dom.wizardFormContainer.innerHTML = wizard.fields.map((field) => {
      if (field.type === "checkbox") {
        return `
          <div class="control-row toggle-row" style="margin-bottom: 0.85rem;">
            <label class="form-label" style="font-size: 0.82rem; margin-bottom: 0;">${field.label}</label>
            <label class="tactile-toggle-switch">
              <input type="checkbox" class="wizard-input" data-field="${field.id}" ${field.default ? "checked" : ""}>
              <span class="tactile-toggle-slider"></span>
            </label>
          </div>
        `;
      }
      if (field.type === "textarea") {
        return `
          <div class="form-group" style="margin-bottom: 0.85rem;">
            <label class="form-label" style="font-size: 0.82rem;">${field.label}</label>
            <textarea class="tactile-textarea wizard-input" data-field="${field.id}" placeholder="${field.placeholder || ""}">${field.default || ""}</textarea>
          </div>
        `;
      }
      if (field.type === "select") {
        return `
          <div class="form-group" style="margin-bottom: 0.85rem;">
            <label class="form-label" style="font-size: 0.82rem;">${field.label}</label>
            <select class="symbology-select-box wizard-input" data-field="${field.id}" style="padding: 0.45rem 0.75rem; font-size: 0.88rem;">
              ${field.options.map((opt) => `<option value="${opt.value}" ${opt.value === field.default ? "selected" : ""}>${opt.label}</option>`).join("")}
            </select>
          </div>
        `;
      }
      return `
        <div class="form-group" style="margin-bottom: 0.85rem;">
          <label class="form-label" style="font-size: 0.82rem;">${field.label}</label>
          <input type="${field.type || "text"}" class="tactile-input wizard-input" data-field="${field.id}" placeholder="${field.placeholder || ""}" value="${field.default || ""}">
        </div>
      `;
    }).join("");
    this.dom.wizardFormContainer.querySelectorAll(".wizard-input").forEach((input) => {
      input.addEventListener("input", () => this.scheduleRender());
      input.addEventListener("change", () => this.scheduleRender());
    });
  }
  /** "What's inside this code": the exact text the QR holds, as plain text (never HTML). */
  showWizardInside(payload) {
    if (this.dom.wizardInsideText) this.dom.wizardInsideText.textContent = payload;
    if (this.dom.wizardInsideNote) this.dom.wizardInsideNote.hidden = this.activeWizardId !== "upi";
  }
  async copyWizardInside() {
    const btn = this.dom.btnCopyInside;
    const box = this.dom.wizardInsideText;
    if (!btn || !box) return;
    try {
      await navigator.clipboard.writeText(box.textContent);
      btn.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(box);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      btn.textContent = "Selected: press Ctrl+C";
    }
    setTimeout(() => {
      btn.textContent = "Copy text";
    }, 2e3);
  }
  getWizardPayload() {
    const wizard = getWizard(this.activeWizardId);
    if (!wizard) return "https://universalcodemaker.com";
    const values = {};
    this.dom.wizardFormContainer.querySelectorAll(".wizard-input").forEach((input) => {
      values[input.dataset.field] = input.type === "checkbox" ? input.checked : input.value;
    });
    const advice = wizard.advise?.(values) || "";
    if (this.dom.wizardAdvice.textContent !== advice) this.dom.wizardAdvice.textContent = advice;
    this.dom.wizardAdvice.hidden = !advice;
    const problem2 = wizard.check?.(values);
    if (problem2) throw new Error(problem2);
    return typeof wizard.compile === "function" ? wizard.compile(values) : "https://universalcodemaker.com";
  }
  /* --- Logo Presets & Studio --- */
  renderLogoPresets() {
    if (!this.dom.presetIconsGrid) return;
    const allPresets = LOGO_PRESETS;
    this.dom.presetIconsGrid.innerHTML = allPresets.map((preset) => {
      const iconMarkup = preset.dataUrl ? `<img src="${preset.dataUrl}" alt="" class="preset-chip-img" width="16" height="16" aria-hidden="true">` : `<span>${preset.icon || "★"}</span>`;
      return `
        <button type="button" class="preset-icon-chip ${preset.id === this.activeLogoPresetId ? "active" : ""}" data-preset-id="${preset.id}">
          ${iconMarkup} <span>${preset.name}</span>
        </button>
      `;
    }).join("");
    this.dom.presetIconsGrid.querySelectorAll(".preset-icon-chip").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const pid = e.currentTarget.dataset.presetId;
        this.selectLogoPreset(pid, allPresets);
      });
    });
  }
  selectLogoPreset(presetId, allPresets) {
    this.activeLogoPresetId = presetId;
    this.dom.presetIconsGrid.querySelectorAll(".preset-icon-chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.presetId === presetId);
    });
    if (presetId === "none") {
      this.clearLogo();
      return;
    }
    const preset = allPresets.find((p) => p.id === presetId);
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
    this.dom.logoDropzone?.addEventListener("click", (e) => {
      if (e.target.closest("#btn-remove-logo") || e.target.closest("#btn-change-logo")) return;
      if (!this.activeLogoDataUrl) {
        this.dom.logoFileInput?.click();
      }
    });
    this.dom.btnChangeLogo?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.dom.logoFileInput?.click();
    });
    this.dom.btnRemoveLogo?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.clearLogo();
    });
    this.dom.logoFileInput?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) this.processLogoFile(file);
    });
    ["dragenter", "dragover"].forEach((eventName) => {
      this.dom.logoDropzone?.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.dom.logoDropzone.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((eventName) => {
      this.dom.logoDropzone?.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.dom.logoDropzone.classList.remove("dragover");
      });
    });
    this.dom.logoDropzone?.addEventListener("drop", (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) this.processLogoFile(file);
    });
  }
  processLogoFile(file) {
    if (!file.type.match(/^image\/(png|jpeg|jpg|svg\+xml|webp)$/)) {
      this.showToast("Please upload a valid image (PNG, SVG, JPEG, or WebP).", true);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.showToast("Logo file exceeds 2MB limit.", true);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      this.activeLogoDataUrl = e.target.result;
      this.activeLogoPresetId = "custom";
      this.dom.presetIconsGrid?.querySelectorAll(".preset-icon-chip").forEach((c) => c.classList.remove("active"));
      this.showLogoPreview(this.activeLogoDataUrl);
      this.syncEccControlLock();
      this.scheduleRender();
      this.showToast("Logo added. Damage protection is set to High (30%).");
    };
    reader.readAsDataURL(file);
  }
  showLogoPreview(url) {
    if (this.dom.dropzoneText) this.dom.dropzoneText.style.display = "none";
    if (this.dom.logoPreviewBox) this.dom.logoPreviewBox.style.display = "flex";
    if (this.dom.logoThumbImg) this.dom.logoThumbImg.src = url;
  }
  clearLogo({ quiet = false } = {}) {
    this.activeLogoDataUrl = "";
    this.activeLogoPresetId = "none";
    if (this.dom.logoFileInput) this.dom.logoFileInput.value = "";
    if (this.dom.dropzoneText) this.dom.dropzoneText.style.display = "block";
    if (this.dom.logoPreviewBox) this.dom.logoPreviewBox.style.display = "none";
    if (this.dom.logoThumbImg) this.dom.logoThumbImg.src = "";
    this.dom.presetIconsGrid?.querySelectorAll(".preset-icon-chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.presetId === "none");
    });
    this.syncEccControlLock();
    this.scheduleRender();
    if (!quiet) this.showToast("Logo removed.");
  }
  syncEccControlLock() {
    if (!this.dom.ctrlErrorCorrectionLevel) return;
    if (this.activeLogoDataUrl && this.currentGenerator?.id === "qr-code") {
      this.dom.ctrlErrorCorrectionLevel.value = "H";
      this.dom.ctrlErrorCorrectionLevel.disabled = true;
      this.dom.ctrlErrorCorrectionLevel.title = "Stays on High (30% recovery) while there is a logo in the middle.";
      this.qrOptions.errorCorrectionLevel = "H";
    } else {
      this.dom.ctrlErrorCorrectionLevel.disabled = false;
      this.dom.ctrlErrorCorrectionLevel.title = "";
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
    const bgHex = isQR ? isTransparent ? "transparent" : this.qrOptions.backgroundColor : isTransparent ? "transparent" : this.barcodeOptions.bgColor;
    return {
      ...this.currentOptions,
      ...isQR ? this.qrOptions : {},
      errorCorrectionLevel: this.qrOptions.errorCorrectionLevel,
      dotsType: this.qrOptions.dotsType,
      dotsColor: barHex,
      color: barHex,
      backgroundColor: bgHex,
      transparentBg: isTransparent,
      barcolor: (isQR ? this.qrOptions.dotsColor : this.barcodeOptions.barColor).replace("#", "") || "000000",
      ...isQR || this.barcodeOptions.textMatch ? {} : { textcolor: this.barcodeOptions.textColor },
      backgroundcolor: isTransparent ? "transparent" : bgHex.replace("#", "") || "FFFFFF",
      // Two-color gradient support (QR)
      gradientEnabled: isQR ? Boolean(this.qrOptions.gradientEnabled) : false,
      gradientType: "linear",
      gradientColor1: this.qrOptions.gradientColor1,
      gradientColor2: this.qrOptions.gradientColor2,
      gradientRotation: this.qrOptions.gradientRotation,
      // Corner Eye Customization (QR)
      cornerType: this.qrOptions.cornerType,
      cornerColor: this.qrOptions.cornerColor,
      cornerDotType: this.qrOptions.cornerDotType,
      cornerDotColor: this.qrOptions.cornerDotColor,
      // Center Logo (QR)
      image: isQR ? this.activeLogoDataUrl || "" : "",
      imageSize: 0.28,
      imageMargin: 4,
      // Quiet Zone Padding (Consistent across all symbologies)
      padding: isQR ? this.qrOptions.padding !== void 0 ? Number(this.qrOptions.padding) : 4 : this.currentOptions.padding !== void 0 ? Number(this.currentOptions.padding) : 10,
      // Universal Image Geometry (Corner Radius)
      cornerRadius: this.cornerRadius || 0
    };
  }
  async renderCurrentCode() {
    if (!this.currentGenerator) return;
    this.hideError();
    let payload = "";
    let wizardProblem = "";
    const isQR = this.currentGenerator.id === "qr-code";
    if (isQR) {
      try {
        payload = this.getWizardPayload();
      } catch (err) {
        wizardProblem = err.message;
      }
      this.showWizardInside(payload);
    } else {
      payload = (this.dom.payloadInput.value || "").trim();
      this.isbnPrice?.refresh();
    }
    if (!this.engineReady(isQR)) {
      const seq = ++this.engineSeq;
      if (!await this.waitForEngine(isQR, seq)) return;
    } else {
      this.hideEngineStatus();
    }
    this.lastRender = null;
    this.resetScanCheck?.();
    this.setScanCheckReady(false);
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
        this.dom.previewCanvas.style.display = "none";
        this.dom.qrStyledContainer.style.display = "flex";
        this.dom.qrStyledContainer.style.overflow = "visible";
        const qrCanvas = this.dom.qrStyledContainer.querySelector("canvas");
        if (qrCanvas) {
          setCanvasCssRadius(qrCanvas, this.cornerRadius);
        }
      } else {
        this.dom.qrStyledContainer.style.display = "none";
        this.dom.previewCanvas.style.display = "block";
        setCanvasCssRadius(this.dom.previewCanvas, this.cornerRadius);
      }
      const options = this.getCompiledRenderOptions(isQR);
      await engine.render(this.currentGenerator, payload, options, targets);
      if (validation.valid && payload) {
        this.lastRender = { generatorId: this.currentGenerator.id, payload, isQR };
        this.setScanCheckReady(true);
      }
      this.applyControlHints(payload, options);
      this.miniPreview?.draw(isQR ? this.dom.qrStyledContainer.querySelector("canvas") : this.dom.previewCanvas, this.currentGenerator.name, this.cornerRadius);
      if (isQR) this.sizeMarks?.clear(true);
      else this.sizeMarks?.draw(this.dom.previewCanvas, this.currentGenerator, options);
      this.triggerLaserSweep();
      this.updateScanabilityMeter(isQR);
      const restorable = !isQR || this.activeWizardId === "url";
      if (this.dom.recentsNote) this.dom.recentsNote.hidden = restorable;
      if (validation.valid && payload && restorable) {
        this.scheduleHistorySave(this.currentGenerator, payload);
      }
      this.announce(validation.valid ? `Preview updated: ${this.currentGenerator.name}` : `Check the input: ${validation.error}`);
    } catch (err) {
      if (validation.valid && err?.name === "CodeDrawError") {
        this.dom.validationStatus.innerHTML = '<span class="status-invalid">⚠️ This code could not be made.</span>';
        this.dom.specChecksum.innerHTML = '<span style="color: var(--scanner-laser);">Unverified</span>';
      }
      this.showError(err.message || "Render failed. Check payload format.");
      this.announce(`Preview not updated: ${err.message || "render failed"}`);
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
    const engineId = isQR ? "qr-code-styling" : "bwip-js";
    if (this.engineWaitFor !== engineId) {
      this.clearEngineTimers();
      this.engineWaitFor = engineId;
      if (this.dom.previewStage) this.dom.previewStage.dataset.engine = "loading";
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
      console.warn("[Studio] engine did not load:", err);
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
    box.classList.remove("is-failed");
    this.dom.previewLoadingText.textContent = text;
    this.dom.btnPreviewRetry.hidden = true;
    box.hidden = false;
    this.setActionsWaiting(true);
    this.announce(text);
  }
  showEngineFailed(engineId, err) {
    this.clearEngineTimers();
    this.engineWaitFor = null;
    if (this.dom.previewStage) this.dom.previewStage.dataset.engine = "failed";
    const box = this.dom.previewLoading;
    if (!box) return;
    const text = loadFailureMessage(err?.name === "EngineLoadError" ? err : { name: "EngineLoadError", engine: engineId });
    box.classList.add("is-failed");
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
    this.setActionsWaiting(false);
    const box = this.dom.previewLoading;
    if (!box || box.hidden) return;
    box.hidden = true;
    box.classList.remove("is-failed");
    this.dom.previewLoadingSlow.hidden = true;
    this.dom.btnPreviewRetry.hidden = true;
  }
  /** Download and copy buttons need a drawn code: disabled while the engine loads or has failed. */
  setActionsWaiting(waiting) {
    const ids = ["btnDownloadSvg", "btnDownloadEps", "btnDownloadPng", "btnCopyClipboard", "btnCheckScan", "btnOpenPdfModal", "btnOpenLabelModal"];
    for (const id of ids) {
      const btn = this.dom[id];
      if (!btn) continue;
      if (waiting && btn.dataset.waiting !== "true") {
        btn.dataset.waiting = "true";
        btn.dataset.titleBeforeWait = btn.getAttribute("title") ?? "";
        btn.disabled = true;
        btn.title = WAITING_HINT;
      } else if (!waiting && btn.dataset.waiting === "true") {
        btn.disabled = false;
        if (btn.dataset.titleBeforeWait) btn.title = btn.dataset.titleBeforeWait;
        else btn.removeAttribute("title");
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
    if (button.dataset.busy === "true") return void 0;
    const originalHtml = button.innerHTML;
    button.dataset.busy = "true";
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    const labelTimer = setTimeout(() => {
      button.textContent = busyText;
    }, ENGINE_STATUS_DELAY_MS);
    try {
      return await task();
    } finally {
      clearTimeout(labelTimer);
      button.innerHTML = originalHtml;
      button.disabled = false;
      button.removeAttribute("aria-busy");
      delete button.dataset.busy;
    }
  }
  showError(msg) {
    this.dom.previewErrorText.textContent = msg;
    this.dom.previewErrorBox.style.display = "block";
    this.dom.previewStage?.classList.add("preview-stale");
    this.miniPreview?.setProblem();
  }
  hideError() {
    this.dom.previewErrorBox.style.display = "none";
    this.dom.previewStage?.classList.remove("preview-stale");
  }
  /* --- Barcode Styling Suite & Presets --- */
  bindBarcodeStylingEvents() {
    bindControlInputs();
    this.sizeMarks = mountSizeMarks({ stage: this.dom.previewStage, button: document.getElementById("btn-toggle-size") });
    this.miniPreview = mountMiniPreview({ stage: this.dom.previewStage, deck: document.querySelector(".options-deck") });
    document.querySelectorAll(".dark-bg-note button").forEach((btn) => btn.addEventListener("click", () => {
      const isQR = this.currentGenerator?.id === "qr-code";
      document.querySelector(isQR ? "#qr-preset-grid .qr-preset-chip" : "#barcode-preset-grid .barcode-preset-chip").click();
      (isQR ? this.dom.ctrlDotsColor : this.dom.ctrlBarcodeColor).focus({ preventScroll: true });
    }));
    this.dom.ctrlBarcodeColor?.addEventListener("input", (e) => {
      this.barcodeOptions.barColor = e.target.value;
      showControlValue("barcodeColor", e.target.value);
      this.markPreset(this.dom.barcodePresetGrid, null);
      this.scheduleRender();
    });
    this.dom.ctrlBarcodeBgColor?.addEventListener("input", (e) => {
      this.barcodeOptions.bgColor = e.target.value;
      showControlValue("barcodeBgColor", e.target.value);
      this.markPreset(this.dom.barcodePresetGrid, null);
      this.scheduleRender();
    });
    this.dom.ctrlBarcodeTextMatch?.addEventListener("change", (e) => {
      this.setTextMatch(e.target.checked);
      if (!e.target.checked) {
        this.barcodeOptions.textColor = this.barcodeOptions.barColor;
        if (this.dom.ctrlBarcodeTextColor) this.dom.ctrlBarcodeTextColor.value = this.barcodeOptions.barColor;
        showControlValue("barcodeTextColor", this.barcodeOptions.barColor);
      }
      this.markPreset(this.dom.barcodePresetGrid, null);
      this.scheduleRender();
    });
    this.dom.ctrlBarcodeTextColor?.addEventListener("input", (e) => {
      this.barcodeOptions.textColor = e.target.value;
      showControlValue("barcodeTextColor", e.target.value);
      this.markPreset(this.dom.barcodePresetGrid, null);
      this.scheduleRender();
    });
    this.dom.ctrlBarcodeTransparentBg?.addEventListener("change", (e) => {
      this.barcodeOptions.transparentBg = e.target.checked;
      this.markPreset(this.dom.barcodePresetGrid, null);
      if (e.target.checked) {
        this.dom.previewStage?.classList.add("checkerboard-active");
      } else {
        this.dom.previewStage?.classList.remove("checkerboard-active");
      }
      this.scheduleRender();
    });
    this.dom.barcodePresetGrid?.querySelectorAll(".barcode-preset-chip").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const bar = e.currentTarget.dataset.bar;
        const bg = e.currentTarget.dataset.bg;
        if (!bar || !bg) return;
        this.barcodeOptions.barColor = bar;
        if (this.dom.ctrlBarcodeColor) this.dom.ctrlBarcodeColor.value = bar;
        showControlValue("barcodeColor", bar);
        this.setTextMatch(true);
        if (bg === "transparent") {
          this.barcodeOptions.transparentBg = true;
          if (this.dom.ctrlBarcodeTransparentBg) this.dom.ctrlBarcodeTransparentBg.checked = true;
          this.dom.previewStage?.classList.add("checkerboard-active");
        } else {
          this.barcodeOptions.transparentBg = false;
          this.barcodeOptions.bgColor = bg;
          if (this.dom.ctrlBarcodeTransparentBg) this.dom.ctrlBarcodeTransparentBg.checked = false;
          if (this.dom.ctrlBarcodeBgColor) this.dom.ctrlBarcodeBgColor.value = bg;
          showControlValue("barcodeBgColor", bg);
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
    grid?.querySelectorAll("button").forEach((btn) => {
      btn.classList.toggle("active", btn === chosen);
      btn.setAttribute("aria-pressed", String(btn === chosen));
    });
  }
  /* --- "Use my last look" and "Start again" (UCM-UX-01) --- */
  bindSavedLook() {
    const setLogo = (url, presetId) => {
      this.activeLogoDataUrl = url;
      this.activeLogoPresetId = presetId;
      if (url) this.showLogoPreview(url);
      else this.clearLogo({ quiet: true });
      this.dom.presetIconsGrid?.querySelectorAll(".preset-icon-chip").forEach((c) => c.classList.toggle("active", c.dataset.presetId === presetId));
    };
    const setErrorCorrection = (level) => {
      this.qrOptions.errorCorrectionLevel = level;
      if (this.dom.ctrlErrorCorrectionLevel) this.dom.ctrlErrorCorrectionLevel.value = level;
      this.syncEccControlLock();
    };
    const isQR = () => this.currentGenerator?.id === "qr-code";
    this.savedLook = mountSavedLook({
      kind: () => isQR() ? "qr" : "barcode",
      takeRest: () => ({
        options: { ...this.currentOptions },
        logo: this.activeLogoDataUrl,
        logoPreset: this.activeLogoPresetId,
        errorCorrection: this.qrOptions.errorCorrectionLevel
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
          setLogo("", "none");
          setErrorCorrection("M");
        } else {
          (this.currentGenerator.controls || []).filter((c) => !["text", "isbn-price"].includes(c.type)).forEach((c) => {
            this.currentOptions[c.id] = c.default;
          });
          this.renderDynamicControls(this.currentGenerator);
        }
        this.scheduleRender();
      }
    });
  }
  /* --- QR colour sets (UCM-UX-01) --- */
  bindQrPresetEvents() {
    const grid = document.getElementById("qr-preset-grid");
    if (!grid) return;
    const colours = [this.dom.ctrlDotsColor, this.dom.ctrlCornerColor, this.dom.ctrlCornerDotColor, this.dom.ctrlBackgroundColor];
    const switches = [this.dom.ctrlGradientEnabled, this.dom.ctrlTransparentBg];
    colours.forEach((el) => el?.addEventListener("input", () => this.markPreset(grid, null)));
    switches.forEach((el) => el?.addEventListener("change", () => this.markPreset(grid, null)));
    grid.querySelectorAll(".qr-preset-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        colours.forEach((el) => {
          el.value = el === this.dom.ctrlBackgroundColor ? btn.dataset.back : btn.dataset.code;
          el.dispatchEvent(new Event("input", { bubbles: true }));
        });
        switches.filter((el) => el.checked).forEach((el) => {
          el.checked = false;
          el.dispatchEvent(new Event("change", { bubbles: true }));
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
      showControlValue("cornerRadius", `${this.cornerRadius}px`);
      this.dom.cornerPresetRow?.querySelectorAll(".corner-preset-btn").forEach((btn) => {
        const btnR = parseInt(btn.dataset.radius, 10);
        btn.classList.toggle("active", btnR === this.cornerRadius);
      });
      if (this.dom.qrStyledContainer) {
        this.dom.qrStyledContainer.style.overflow = "visible";
        const qrCanvas = this.dom.qrStyledContainer.querySelector("canvas");
        if (qrCanvas) {
          setCanvasCssRadius(qrCanvas, this.cornerRadius);
        }
      }
      if (this.dom.previewCanvas) {
        setCanvasCssRadius(this.dom.previewCanvas, this.cornerRadius);
      }
      this.scheduleRender();
    };
    this.dom.ctrlCornerRadius?.addEventListener("input", (e) => {
      setCornerRadius(e.target.value, false);
    });
    this.dom.cornerPresetRow?.querySelectorAll(".corner-preset-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const r = e.currentTarget.dataset.radius;
        if (r !== void 0) {
          setCornerRadius(r, true);
        }
      });
    });
  }
  /* --- Laser Scan Beam Animation --- */
  bindLaserFxEvents() {
    this.updateLaserButtonState();
    this.dom.btnToggleLaser?.addEventListener("click", () => {
      this.laserFxEnabled = !this.laserFxEnabled;
      try {
        localStorage.setItem("ucm_laser_fx", this.laserFxEnabled ? "true" : "false");
      } catch (e) {
      }
      this.updateLaserButtonState();
      if (this.laserFxEnabled) {
        this.triggerLaserSweep();
        this.showToast("Scan FX on.");
      } else {
        if (this.dom.laserScanBeam) {
          this.dom.laserScanBeam.classList.remove("active", "scanning");
        }
        this.showToast("Scan FX off.");
      }
    });
  }
  updateLaserButtonState() {
    if (!this.dom.btnToggleLaser) return;
    this.dom.btnToggleLaser.classList.toggle("active", this.laserFxEnabled);
    this.dom.btnToggleLaser.setAttribute("aria-pressed", this.laserFxEnabled ? "true" : "false");
    this.dom.btnToggleLaser.title = this.laserFxEnabled ? "Scan FX, the moving red line over the preview: on" : "Scan FX, the moving red line over the preview: off";
    const statusTag = this.dom.btnToggleLaser.querySelector("#laser-status-text") || this.dom.btnToggleLaser.querySelector(".laser-status-tag");
    if (statusTag) {
      statusTag.textContent = this.laserFxEnabled ? "on" : "off";
      statusTag.classList.toggle("status-on", this.laserFxEnabled);
      statusTag.classList.toggle("status-off", !this.laserFxEnabled);
    }
  }
  triggerLaserSweep() {
    if (!this.laserFxEnabled || !this.dom.laserScanBeam) return;
    this.dom.laserScanBeam.classList.remove("active", "scanning");
    void this.dom.laserScanBeam.offsetWidth;
    this.dom.laserScanBeam.classList.add("active", "scanning");
    setTimeout(() => {
      if (this.dom.laserScanBeam) {
        this.dom.laserScanBeam.classList.remove("active", "scanning");
      }
    }, 1100);
  }
  /* --- Colour contrast readout --- */
  updateScanabilityMeter(isQR) {
    if (!this.dom.specScanability) return;
    let barHex = "#0f1117";
    let bgHex = "#ffffff";
    if (isQR) {
      barHex = this.qrOptions.dotsColor || "#0f1117";
      bgHex = this.qrOptions.transparentBg ? "#ffffff" : this.qrOptions.backgroundColor || "#ffffff";
    } else {
      barHex = this.barcodeOptions.barColor || "#0f1117";
      bgHex = this.barcodeOptions.transparentBg ? "#ffffff" : this.barcodeOptions.bgColor || "#ffffff";
    }
    const getLuminance = (hex) => {
      if (!hex || hex === "transparent") return 1;
      const clean = hex.replace("#", "");
      if (clean.length < 6) return 0;
      const r = parseInt(clean.substring(0, 2), 16) / 255;
      const g = parseInt(clean.substring(2, 4), 16) / 255;
      const b = parseInt(clean.substring(4, 6), 16) / 255;
      const toLinear = (c) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    };
    const l1 = getLuminance(barHex);
    const l2 = getLuminance(bgHex);
    const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const ratio = contrast(l1, l2);
    if (this.dom.barcodeTextWarning) {
      this.dom.barcodeTextWarning.hidden = isQR || this.barcodeOptions.textMatch || contrast(getLuminance(this.barcodeOptions.textColor), l2) >= 4.5;
    }
    let badgeClass = "grade-a";
    let gradeLabel;
    if (ratio >= 7) {
      badgeClass = "grade-a";
      gradeLabel = `${ratio.toFixed(1)}:1 (high)`;
    } else if (ratio >= 4.5) {
      badgeClass = "grade-b";
      gradeLabel = `${ratio.toFixed(1)}:1 (medium)`;
    } else {
      badgeClass = "grade-d";
      gradeLabel = `${ratio.toFixed(1)}:1 (low, may not scan)`;
    }
    const inverted = l1 > l2;
    const noBackground = isQR ? this.qrOptions.transparentBg : this.barcodeOptions.transparentBg;
    document.querySelectorAll(".dark-bg-note").forEach((el) => {
      el.hidden = !(inverted || noBackground && l1 > 0.4);
    });
    this.dom.specScanability.innerHTML = `<span class="scanability-badge ${inverted ? "grade-d" : badgeClass}">${gradeLabel}</span>` + (inverted ? `<span class="scanability-badge grade-d scanability-inverted" style="margin-left:0.4rem;">⚠ Inverted colours: many scanners can't read light bars on a dark background</span>` : "");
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
      let history = JSON.parse(localStorage.getItem("ucm_recent_history") || "[]");
      history = history.filter((item) => !(item.generatorId === generator.id && item.payload === payload));
      history.unshift({
        generatorId: generator.id,
        name: generator.name,
        payload,
        timestamp: Date.now()
      });
      if (history.length > MAX_ITEMS) {
        history = history.slice(0, MAX_ITEMS);
      }
      localStorage.setItem("ucm_recent_history", JSON.stringify(history));
      this.renderHistoryChips();
    } catch (e) {
    }
  }
  renderHistoryChips() {
    if (!this.dom.recentHistoryContainer || !this.dom.recentChipsList) return;
    try {
      const history = JSON.parse(localStorage.getItem("ucm_recent_history") || "[]");
      if (!Array.isArray(history) || !history.length) {
        this.dom.recentHistoryContainer.style.display = "none";
        return;
      }
      this.dom.recentChipsList.replaceChildren();
      history.forEach((item) => {
        const gen = getGenerator(item && item.generatorId);
        if (!gen || typeof item.payload !== "string") return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "recent-chip";
        const badge = document.createElement("span");
        badge.className = "recent-chip-badge";
        badge.textContent = gen.name;
        const text = document.createElement("span");
        text.className = "recent-chip-text";
        text.textContent = item.payload.length > 20 ? item.payload.slice(0, 18) + "…" : item.payload;
        btn.append(badge, text);
        btn.addEventListener("click", () => this.loadHistoryItem(gen.id, item.payload));
        this.dom.recentChipsList.appendChild(btn);
      });
      this.dom.recentHistoryContainer.style.display = this.dom.recentChipsList.children.length ? "flex" : "none";
      if (this.dom.btnClearHistory && !this.dom.btnClearHistory.dataset.bound) {
        this.dom.btnClearHistory.dataset.bound = "true";
        this.dom.btnClearHistory.addEventListener("click", () => {
          clearTimeout(this.historyTimer);
          localStorage.removeItem("ucm_recent_history");
          this.renderHistoryChips();
          this.showToast("Recent history cleared.");
        });
      }
    } catch (e) {
      this.dom.recentHistoryContainer.style.display = "none";
    }
  }
  /**
   * Text decoded on the Scanner page (barcode-scanner.html) arrives through sessionStorage,
   * never in the URL, so it can't reach server logs or analytics. It is read once, then removed.
   */
  applyScannerHandoff() {
    let data = null;
    try {
      data = JSON.parse(sessionStorage.getItem("ucm_scan_handoff") || "null");
      sessionStorage.removeItem("ucm_scan_handoff");
    } catch {
      return;
    }
    if (!data || typeof data.text !== "string" || !getGenerator(data.generatorId)) return;
    if (!(Date.now() - data.at < 10 * 60 * 1e3)) return;
    const text = data.text.slice(0, 4e3);
    this.selectGenerator(data.generatorId);
    if (data.generatorId === "qr-code") {
      this.selectWizard("text");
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
    if (gen.id === "qr-code") {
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
    const inputVal = (this.dom.payloadInput.value || "").trim();
    if (this.currentGenerator.id === "ean-13") {
      const cleanDigits = inputVal.replace(/\D/g, "").slice(0, 12);
      if (cleanDigits.length === 12) {
        const validCode = computeEan13(cleanDigits);
        const checkDigit = validCode.slice(-1);
        this.dom.payloadInput.value = validCode;
        this.scheduleRender();
        this.showToast(`Mod-10 Check Digit '${checkDigit}' appended!`);
      } else {
        this.showToast("Enter exactly 12 digits to auto-calculate the 13th digit.", true);
      }
    } else if (this.currentGenerator.id === "upc-a") {
      const cleanDigits = inputVal.replace(/\D/g, "").slice(0, 11);
      if (cleanDigits.length === 11) {
        const validCode = computeUpcA(cleanDigits);
        const checkDigit = validCode.slice(-1);
        this.dom.payloadInput.value = validCode;
        this.scheduleRender();
        this.showToast(`UPC-A Check Digit '${checkDigit}' appended!`);
      } else {
        this.showToast("Enter exactly 11 digits to auto-calculate UPC-A.", true);
      }
    } else if (this.currentGenerator.id === "itf-14") {
      const cleanDigits = inputVal.replace(/\D/g, "").slice(0, 13);
      if (cleanDigits.length === 13) {
        const check = calculateMod10(cleanDigits);
        this.dom.payloadInput.value = cleanDigits + check;
        this.scheduleRender();
        this.showToast(`ITF-14 Check Digit '${check}' appended!`);
      } else {
        this.showToast("Enter exactly 13 digits to auto-calculate ITF-14.", true);
      }
    }
  }
  /* --- Export Handlers --- */
  async downloadSvg() {
    try {
      const isQR = this.currentGenerator.id === "qr-code";
      const payload = isQR ? this.getWizardPayload() : this.dom.payloadInput.value;
      await exportVectorSvg({
        generator: this.currentGenerator,
        payload,
        options: this.getCompiledRenderOptions(isQR),
        logoDataUrl: isQR ? this.activeLogoDataUrl : ""
      });
      this.showToast("Vector SVG exported successfully!");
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
      this.showToast("Vector EPS exported successfully!");
    } catch (err) {
      this.showToast(loadFailureMessage(err) || `EPS export failed: ${err.message}`, true);
    }
  }
  async downloadPng() {
    try {
      const scale = parseInt(this.dom.scaleFactorSelect.value, 10) || 2;
      const isQR = this.currentGenerator.id === "qr-code";
      const payload = isQR ? this.getWizardPayload() : this.dom.payloadInput.value;
      await exportHighResPng({
        generator: this.currentGenerator,
        payload,
        options: this.getCompiledRenderOptions(isQR),
        scaleFactor: scale,
        logoDataUrl: isQR ? this.activeLogoDataUrl : ""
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
          this.dom.btnCopyClipboard.classList.add("copied-success");
          this.dom.btnCopyClipboard.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> <span>Copied!</span>`;
          setTimeout(() => {
            if (this.dom.btnCopyClipboard) {
              this.dom.btnCopyClipboard.classList.remove("copied-success");
              this.dom.btnCopyClipboard.innerHTML = originalHtml;
            }
          }, 1800);
        }
        this.showToast("Image copied to clipboard!");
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
        const source = r.isQR ? this.dom.qrStyledContainer.querySelector("canvas") : this.dom.previewCanvas;
        return source ? { source, generatorId: r.generatorId, payload: r.payload } : null;
      }
    });
  }
  /** Check it scans is offered only for a valid code that drew; the engine-loading wait also disables it. */
  setScanCheckReady(ready) {
    const btn = this.dom.btnCheckScan;
    if (!btn || btn.dataset.waiting === "true") return;
    btn.disabled = !ready;
  }
  /* --- Avery PDF Modal --- */
  bindPdfModalEvents() {
    this.dom.btnOpenPdfModal?.addEventListener("click", () => {
      this.dom.pdfModal.classList.add("open");
    });
    this.dom.btnClosePdfModal?.addEventListener("click", () => {
      this.dom.pdfModal.classList.remove("open");
    });
    this.dom.btnCancelPdf?.addEventListener("click", () => {
      this.dom.pdfModal.classList.remove("open");
    });
    this.dom.pdfQuantityInput?.addEventListener("input", (e) => {
      if (this.dom.valPdfQuantity) this.dom.valPdfQuantity.textContent = e.target.value;
    });
    this.dom.btnGeneratePdf?.addEventListener("click", () => this.runBusy(this.dom.btnGeneratePdf, "Preparing PDF…", () => this.generatePdf()));
  }
  async generatePdf() {
    try {
      const templateId = this.dom.pdfTemplateSelect.value || "avery-5160";
      const quantity = parseInt(this.dom.pdfQuantityInput.value, 10) || 30;
      const title = this.dom.pdfSheetTitle.value || "Universal Code Maker Label Sheet";
      const isQR = this.currentGenerator.id === "qr-code";
      const payload = isQR ? this.getWizardPayload() : this.dom.payloadInput.value || "SAMPLE";
      const showCaption = Boolean(this.dom.pdfShowCaption?.checked);
      await generatePdfLabelSheet({
        generator: this.currentGenerator,
        payload,
        options: this.getCompiledRenderOptions(this.currentGenerator.id === "qr-code"),
        logoDataUrl: this.activeLogoDataUrl,
        templateId,
        quantity,
        sheetTitle: title,
        showCaption,
        caption: isQR ? "Universal Code Maker" : payload
      });
      this.dom.pdfModal.classList.remove("open");
      this.showToast("Label Sheet PDF generated!");
    } catch (err) {
      this.showToast(loadFailureMessage(err) || `PDF generation failed: ${err.message}`, true);
    }
  }
  /* --- Physical Label Maker Studio --- */
  bindLabelMakerEvents() {
    this.dom.btnOpenLabelModal?.addEventListener("click", () => {
      try {
        this.openLabelMakerModal();
      } catch (err) {
        this.showToast(err.message, true);
      }
    });
    this.dom.btnCloseLabelModal?.addEventListener("click", () => {
      this.dom.labelModal.classList.remove("open");
    });
    this.dom.btnCloseLabelModalFooter?.addEventListener("click", () => {
      this.dom.labelModal.classList.remove("open");
    });
    this.dom.labelPresetSelect?.addEventListener("change", (e) => {
      this.labelState.presetId = e.target.value;
      const preset = LABEL_PRESETS[e.target.value] || LABEL_PRESETS["retail-225-125"];
      if (preset.defaultLayout) {
        this.labelState.layoutId = preset.defaultLayout;
        if (this.dom.labelLayoutPicker) {
          this.dom.labelLayoutPicker.querySelectorAll(".label-layout-btn").forEach((b) => {
            b.classList.toggle("active", b.dataset.layout === preset.defaultLayout);
          });
        }
      }
      if (preset.category === "fba") {
        if (this.dom.labelFieldTitle && this.dom.labelFieldTitle.value === this.currentGenerator.name) {
          this.dom.labelFieldTitle.value = "";
        }
        if (this.dom.labelFieldFootnote) {
          this.dom.labelFieldFootnote.value = "New";
        }
      }
      if (this.dom.labelDimensionBadge) {
        const sheet = AVERY_TEMPLATES[preset.averyTemplateId];
        const catLabel = preset.category === "thermal" ? "Thermal Roll" : preset.id === "amazon-fnsku-5160" ? "30 per sheet / Roll" : sheet ? `${sheet.perSheet} per sheet` : "Sheet";
        const inch2 = (v) => Number(v.toFixed(3));
        this.dom.labelDimensionBadge.textContent = `${inch2(preset.widthIn)}" × ${inch2(preset.heightIn)}" • ${preset.widthMm}mm × ${preset.heightMm}mm (${catLabel})`;
      }
      this.renderLabelPreview();
    });
    this.dom.labelLayoutPicker?.querySelectorAll(".label-layout-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const layoutId = e.currentTarget.dataset.layout;
        if (!layoutId) return;
        this.dom.labelLayoutPicker.querySelectorAll(".label-layout-btn").forEach((b) => b.classList.remove("active"));
        e.currentTarget.classList.add("active");
        this.labelState.layoutId = layoutId;
        this.renderLabelPreview();
      });
    });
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
      input?.addEventListener("input", () => this.renderLabelPreview());
      input?.addEventListener("change", () => this.renderLabelPreview());
    });
    this.dom.labelFieldSku?.addEventListener("input", (e) => {
      if (this.labelState.layoutId !== "amazon-fba" || !this.dom.payloadInput) return;
      const value = this.dom.labelFieldSku.value.trim();
      if (value === this.dom.payloadInput.value.trim()) return;
      this.dom.payloadInput.value = value;
      this.dom.payloadInput.dispatchEvent(new Event("input", { bubbles: true }));
    }, { capture: true });
    this.dom.btnPreviewSheet?.addEventListener("click", () => {
      this.labelState.sheetView = !this.labelState.sheetView;
      this.syncLabelSheetView();
    });
    this.dom.btnPrintThermal?.addEventListener("click", () => {
      printThermalRoll({
        canvas: this.dom.labelPreviewCanvas,
        presetId: this.labelState.presetId
      });
      this.showToast(this.labelSavedText("Thermal print dialog opened!"));
    });
    this.dom.btnExportLabelPdf?.addEventListener("click", () => this.runBusy(this.dom.btnExportLabelPdf, "Preparing PDF…", async () => {
      try {
        await exportSingleLabelPdf({
          canvas: this.dom.labelPreviewCanvas,
          presetId: this.labelState.presetId
        });
        this.showToast(this.labelSavedText("Single Vector PDF generated!"));
      } catch (err) {
        this.showToast(loadFailureMessage(err) || `PDF generation failed: ${err.message}`, true);
      }
    }));
    this.dom.btnExportLabelPng?.addEventListener("click", () => {
      try {
        exportLabelPng(this.dom.labelPreviewCanvas, `label-${this.labelState.presetId}-${Date.now()}.png`);
        this.showToast(this.labelSavedText("300 DPI PNG sticker exported!"));
      } catch (err) {
        this.showToast(loadFailureMessage(err) || `PNG export failed: ${err.message}`, true);
      }
    });
    this.dom.btnExportLabelSheet?.addEventListener("click", () => this.runBusy(this.dom.btnExportLabelSheet, "Preparing PDF…", async () => {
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
    return ["qr-code", "aztec"].includes(this.currentGenerator.id) || isDataMatrix(this.currentGenerator.id) && !isRectangularDataMatrix(this.currentOptions.symbolSize);
  }
  openLabelMakerModal() {
    const isQR = this.currentGenerator.id === "qr-code";
    const payload = isQR ? this.getWizardPayload() : this.dom.payloadInput?.value || "PROD-998822";
    if (this.dom.labelFieldSku) {
      this.dom.labelFieldSku.value = `SKU: ${payload.substring(0, 24)}`;
    }
    if (this.dom.labelFieldTitle) {
      if (isQR) {
        this.dom.labelFieldTitle.value = this.activeWizardId === "wifi" ? "Guest Wi-Fi Network Access" : this.activeWizardId === "vcard" ? "Scan Digital Contact Card" : this.activeWizardId === "url" ? "Scan to Visit Website" : "Custom Digital QR Tag";
      } else {
        this.dom.labelFieldTitle.value = `${this.currentGenerator.name || "Commercial Product"}`;
      }
    }
    let targetLayout = this.isSquareCode() ? "side-by-side" : "vertical-stack";
    if (LABEL_PRESETS[this.labelState.presetId]?.category === "fba") {
      targetLayout = "amazon-fba";
      if (this.dom.labelFieldTitle) {
        this.dom.labelFieldTitle.value = "";
      }
      if (this.dom.labelFieldFootnote) {
        this.dom.labelFieldFootnote.value = "New";
      }
    }
    this.labelState.layoutId = targetLayout;
    if (this.dom.labelLayoutPicker) {
      this.dom.labelLayoutPicker.querySelectorAll(".label-layout-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.layout === targetLayout);
      });
    }
    this.dom.labelModal.classList.add("open");
    this.renderLabelPreview();
  }
  renderLabelPreview() {
    if (!this.dom.labelPreviewCanvas) return;
    const isQR = this.currentGenerator.id === "qr-code";
    const isMatrix = this.currentGenerator.id === "aztec" || isDataMatrix(this.currentGenerator.id);
    let codeImg = null;
    if (isQR) {
      const qrCanvas = this.dom.qrStyledContainer?.querySelector("canvas");
      if (qrCanvas) {
        codeImg = qrCanvas;
      }
    } else if (!isMatrix) {
      codeImg = this.labelCodeCanvas || null;
      this.refreshLabelCode();
      if (!codeImg && this.dom.previewCanvas && this.dom.previewCanvas.style.display !== "none") {
        codeImg = this.dom.previewCanvas;
      }
    } else if (this.dom.previewCanvas && this.dom.previewCanvas.style.display !== "none") {
      codeImg = this.dom.previewCanvas;
    }
    const isFba = this.labelState.layoutId === "amazon-fba";
    const payloadNow = (this.dom.payloadInput?.value || "").trim();
    const codeText = codeImg === this.labelCodeCanvas && this.labelCodePayload != null ? this.labelCodePayload : payloadNow;
    this.syncLabelFieldsForLayout(isFba, payloadNow);
    const { shortened } = renderLabelToCanvas(this.dom.labelPreviewCanvas, {
      presetId: this.labelState.presetId,
      layoutId: this.labelState.layoutId,
      title: this.dom.labelFieldTitle?.value || "",
      currency: this.dom.labelFieldCurrency?.value || "$",
      price: this.dom.labelFieldPrice?.value || "",
      isPriceBold: Boolean(this.dom.labelTogglePriceBold?.checked),
      sku: this.dom.labelFieldSku?.value || "",
      footnote: this.dom.labelFieldFootnote?.value || "",
      showCutline: Boolean(this.dom.labelToggleCutline?.checked),
      showCodeText: true,
      codeImage: codeImg,
      isQr: isQR,
      codeText: isFba ? codeText : "",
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
    const text = names.length ? `Too long for this label, so it ends in "…": ${names.join(", ")}. Shorten the text or choose a bigger label.` : "";
    box.hidden = !text;
    if (box.textContent !== text) box.textContent = text;
  }
  labelNameMissing() {
    return this.labelState.layoutId === "amazon-fba" && !(this.dom.labelFieldTitle?.value || "").trim();
  }
  /** The message after a label is saved or printed: also says when the Amazon label has no product name. */
  labelSavedText(text) {
    if (this.labelNameMissing()) text += " The product name is blank.";
    if (this.labelTextCut) text += " Some text was too long and is cut short.";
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
    if (sheetButton && sheetButton.dataset.busy !== "true") sheetButton.disabled = !hasSheet;
    sheet.hidden = !on;
    note.hidden = hasSheet && !on;
    label.hidden = on;
    sheet.parentElement.classList.toggle("is-sheet", on);
    const buttonText = on ? "Show one label" : "Preview sheet";
    const words = button.querySelector("span");
    if (words.textContent !== buttonText) words.textContent = buttonText;
    if (!hasSheet) {
      const text2 = 'This label is too big for our label sheets. Use "Single PDF", or choose one of the sheet sizes.';
      if (note.textContent !== text2) note.textContent = text2;
      return;
    }
    if (!on) return;
    const { template, scale, fills } = renderLabelSheetPreview(sheet, label, this.labelState.presetId);
    const text = `First page: ${template.perSheet} labels on ${template.format === "a4" ? "A4" : "US Letter"}. The grey lines show the label edges and don't print.` + (fills ? "" : ` This label size has no sheet of its own, so it is centred on ${template.name}${scale < 0.995 ? ` and printed at ${Math.round(scale * 100)}% of its size` : ""}.`);
    if (note.textContent !== text) note.textContent = text;
  }
  /** Field captions for the Amazon layout (product name, FNSKU, condition) vs the general ones. */
  syncLabelFieldsForLayout(isFba, payload) {
    if (!this.labelFieldDefaults) {
      const caption = (el) => el ? document.querySelector(`label[for="${el.id}"]`) : null;
      this.labelFieldDefaults = [
        [this.dom.labelFieldTitle, "Product name", "e.g. Steel bottle, 1 litre"],
        [this.dom.labelFieldSku, "FNSKU (also sets the barcode)", "e.g. X00…"],
        [this.dom.labelFieldFootnote, "Condition", "e.g. New"]
      ].filter(([el]) => el).map(([el, fbaCaption, fbaPlaceholder]) => ({
        el,
        captionEl: caption(el),
        caption: caption(el)?.textContent,
        placeholder: el.placeholder,
        fbaCaption,
        fbaPlaceholder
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
    const payload = (this.dom.payloadInput?.value || "").trim();
    const options = {
      ...this.getCompiledRenderOptions(false),
      scale: 4,
      height: 12,
      padding: 10,
      // built-in quiet zone (~10 modules) so the bars never touch the label edge
      cornerRadius: 0,
      // FBA labels print the FNSKU text themselves; don't draw it twice.
      includetext: this.labelState.layoutId === "amazon-fba" ? false : this.currentOptions.includetext !== false
    };
    const key = JSON.stringify([gen?.id, payload, options]);
    if (key === this.labelCodeKey) return;
    this.labelCodeKey = key;
    const canvas = document.createElement("canvas");
    try {
      await engine.render(gen, payload, options, { canvas });
    } catch {
      if (this.labelCodeKey === key) {
        this.labelCodeCanvas = null;
        this.labelCodePayload = null;
      }
      return;
    }
    if (this.labelCodeKey !== key) return;
    this.labelCodeCanvas = canvas;
    this.labelCodePayload = payload;
    this.renderLabelPreview();
  }
  /* --- Popular Formats Quick-Launch Strip --- */
  bindQuickLaunchEvents() {
    const quickButtons = document.querySelectorAll(".v2-quick-btn");
    if (!quickButtons.length) return;
    quickButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        const symbology = btn.dataset.symbology;
        const wizard = btn.dataset.wizard;
        const isFnsku = btn.dataset.fnsku === "true";
        const preset = btn.dataset.preset;
        if (symbology) {
          this.selectGenerator(symbology);
        }
        if (wizard && symbology === "qr-code") {
          this.selectWizard(wizard);
        }
        if (isFnsku) {
          if (this.dom.payloadInput && !/^X00[0-9A-Z]{7}$/i.test(this.dom.payloadInput.value.trim())) {
            this.dom.payloadInput.value = "";
            this.scheduleRender();
          }
          if (preset && this.dom.labelPresetSelect) {
            this.labelState.presetId = preset;
            this.dom.labelPresetSelect.value = preset;
            this.dom.labelPresetSelect.dispatchEvent(new Event("change"));
          }
        }
        const action = btn.dataset.action;
        if (action === "bulk") {
          this.dom.btnOpenBatchModal?.click();
        } else if (action === "avery-5160" && this.dom.pdfModal) {
          if (this.dom.pdfTemplateSelect?.querySelector('option[value="avery-5160"]')) {
            this.dom.pdfTemplateSelect.value = "avery-5160";
            this.dom.pdfTemplateSelect.dispatchEvent(new Event("change"));
          }
          this.dom.pdfModal.classList.add("open");
        }
        quickButtons.forEach((b) => {
          b.classList.remove("active");
          b.removeAttribute("aria-current");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-current", "true");
        if (action) return;
        const studioEl = document.getElementById("studio");
        if (studioEl) {
          const navOffset = 70;
          const pos = studioEl.getBoundingClientRect().top + window.pageYOffset - navOffset;
          window.scrollTo({
            top: pos,
            behavior: "smooth"
          });
        }
      });
    });
  }
  /* --- Batch Modal & Sequence Generator --- */
  bindBatchModalEvents() {
    this.dom.btnOpenBatchModal?.addEventListener("click", () => this.openBatchModal());
    this.dom.btnCloseBatchModal?.addEventListener("click", () => {
      this.dom.batchModal.classList.remove("open");
    });
    this.dom.btnCancelBatch?.addEventListener("click", () => {
      this.dom.batchModal.classList.remove("open");
    });
    this.dom.tabBatchSeq?.addEventListener("click", () => this.setBatchMode("seq"));
    this.dom.tabBatchCsv?.addEventListener("click", () => this.setBatchMode("csv"));
    [this.dom.batchLead, this.dom.batchPrefix, this.dom.batchStart, this.dom.batchCount, this.dom.batchPad, this.dom.batchSuffix].forEach((input) => {
      input?.addEventListener("input", () => this.updateBatchSeqPreview());
    });
    this.dom.batchCsvInput?.addEventListener("input", () => {
      this.refreshBatchCsv();
      this.showBatchMessage("");
    });
    this.dom.batchCsvHeader?.addEventListener("change", () => {
      (this.batchCsvState ||= {}).headerSetByUser = true;
      this.batchCsvState.columnsKey = null;
      this.refreshBatchCsv();
    });
    this.dom.batchCsvColumn?.addEventListener("change", () => {
      (this.batchCsvState ||= {}).columnSetByUser = true;
      this.refreshBatchCsv();
    });
    this.dom.btnBatchCsvOpen?.addEventListener("click", () => this.dom.batchCsvFile?.click());
    this.dom.batchCsvFile?.addEventListener("change", () => {
      const file = this.dom.batchCsvFile.files?.[0];
      this.dom.batchCsvFile.value = "";
      if (file) this.openBatchCsvFile(file);
    });
    this.dom.batchFormatSelect?.addEventListener("change", () => this.updateBatchFormatUi());
    this.dom.btnGenerateBatch?.addEventListener("click", () => this.runBusy(
      this.dom.btnGenerateBatch,
      this.dom.batchFormatSelect?.value === "avery-pdf" ? "Preparing PDF…" : "Preparing ZIP…",
      () => this.generateBatch()
    ));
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
    const prefix = this.dom.batchPrefix?.value || "";
    const suffix = this.dom.batchSuffix?.value || "";
    const values = generateSequenceList({ prefix, start, count, padLength: number(this.dom.batchPad, 3), suffix });
    const { batch, schema } = this.currentGenerator || {};
    return { values, error: batch?.prefix && schema.validate?.(values[0]) || "" };
  }
  updateBatchSeqPreview() {
    if (!this.dom.batchSeqPreview) return;
    const { values, error } = this.readBatchSequence();
    const total = `(${values.length} code${values.length === 1 ? "" : "s"})`;
    this.dom.batchSeqPreview.textContent = error || (values.length === 1 ? `${values[0]} ${total}` : `${values[0]} ... ${values.at(-1)} ${total}`);
  }
  /** Shows the Avery options only for the Avery PDF format, and names the action. */
  /** Open the batch window; `mode` 'csv' starts on the paste tab. */
  openBatchModal({ mode = null } = {}) {
    if (!this.dom.batchModal) return;
    this.dom.batchProgressBox.style.display = "none";
    this.dom.batchProgressFill.style.width = "0%";
    this.showBatchMessage("");
    this.updateBatchFormatUi();
    this.updateBatchTypeUi();
    if (mode) this.setBatchMode(mode);
    this.dom.batchModal.classList.add("open");
  }
  setBatchMode(mode) {
    const csv = mode === "csv";
    this.activeBatchMode = csv ? "csv" : "seq";
    this.dom.tabBatchCsv?.classList.toggle("active", csv);
    this.dom.tabBatchSeq?.classList.toggle("active", !csv);
    if (this.dom.batchCsvPanel) this.dom.batchCsvPanel.style.display = csv ? "block" : "none";
    if (this.dom.batchSeqPanel) this.dom.batchSeqPanel.style.display = csv ? "none" : "block";
  }
  /** Reads a chosen .csv/.tsv/.txt file (max 5 MB) into the list box with FileReader; nothing is uploaded. */
  openBatchCsvFile(file) {
    const problem2 = checkCsvFile(file);
    if (problem2) {
      this.showBatchMessage(problem2, true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.dom.batchCsvInput.value = String(reader.result || "");
      this.batchCsvState = {};
      this.refreshBatchCsv();
      this.showBatchMessage("");
    };
    reader.onerror = () => this.showBatchMessage("That file could not be read. Try saving it again as CSV (UTF-8).", true);
    reader.readAsText(file, "UTF-8");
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
    const text = this.dom.batchCsvInput?.value || "";
    const { rows, error } = parseDelimited(text);
    const firstRowKey = rows.length ? JSON.stringify(rows[0].cells) : "";
    if (firstRowKey !== st.firstRowKey) {
      st.firstRowKey = firstRowKey;
      st.headerSetByUser = false;
      st.columnSetByUser = false;
      st.columnsKey = null;
    }
    if (this.dom.batchCsvHeader && !st.headerSetByUser) this.dom.batchCsvHeader.checked = rows.length > 0 && looksLikeHeader(rows[0].cells);
    const hasHeader = Boolean(this.dom.batchCsvHeader?.checked);
    const many = columnCount(rows) > 1;
    const labels = many ? columnLabels(rows, hasHeader) : [];
    const genId = this.currentGenerator?.id || "";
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
      this.dom.valBatchCsvCount.textContent = result.leftOut ? `${result.entries.length} items (${result.leftOut} left out: limit ${BATCH_LIMIT})` : `${result.entries.length} items`;
    }
    const summary = this.dom.batchCsvSummary;
    if (summary) {
      let line = "";
      if (error) line = unclosedQuoteMessage(error.line);
      else if (many || hasHeader || result.emptyCells || result.multiCells) {
        line = describeColumnCounts({
          codes: result.entries.length + result.leftOut,
          label: (many ? labels[column] : columnLabels(rows, hasHeader)[0]) || "Column 1",
          emptyCells: result.emptyCells,
          multiCells: result.multiCells
        });
      }
      summary.textContent = line;
      summary.classList.toggle("is-error", Boolean(error));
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
    const { digits, hint = "", list, listOnly = false, prefix = TEXT_BATCH_PREFIX } = gen.batch || {};
    const show = (id, on) => {
      const el = document.getElementById(id);
      if (el) el.hidden = !on;
    };
    show("batch-lead-group", digits);
    show("batch-lead-hint", hint);
    show("batch-prefix-group", !digits);
    show("batch-pad-group", !digits);
    show("batch-suffix-group", !digits);
    show("tab-batch-seq", !listOnly);
    if (this.dom.batchLead) this.dom.batchLead.value = "";
    const note = document.getElementById("batch-lead-hint");
    if (note) note.textContent = digits ? `${hint} The number that counts up fills the rest, and the last digit is worked out for you.` : hint;
    if (this.dom.batchPrefix && !digits && !listOnly && prefix !== (this.batchPrefixFor || TEXT_BATCH_PREFIX)) {
      this.dom.batchPrefix.value = prefix;
      this.batchPrefixFor = prefix;
    }
    this.showBatchMessage("");
    this.updateBatchSeqPreview();
    this.setBatchMode(list || this.dom.batchCsvInput?.value ? "csv" : "seq");
  }
  updateBatchTypeUi() {
    const gen = this.currentGenerator;
    const name = document.getElementById("batch-type-name");
    if (name && gen) name.textContent = gen.name;
    if (this.dom.batchCsvInput) {
      this.dom.batchCsvInput.placeholder = batchListExample(gen);
    }
    this.updateBatchFields();
    this.refreshBatchCsv();
  }
  updateBatchFormatUi() {
    const isAvery = this.dom.batchFormatSelect?.value === "avery-pdf";
    if (this.dom.batchScaleGroup) this.dom.batchScaleGroup.hidden = isAvery;
    if (this.dom.batchAveryTemplateGroup) this.dom.batchAveryTemplateGroup.hidden = !isAvery;
    if (this.dom.batchAveryCaptionRow) this.dom.batchAveryCaptionRow.hidden = !isAvery;
    if (this.dom.batchGenerateText) this.dom.batchGenerateText.textContent = isAvery ? "Download Avery PDF" : "Export ZIP Archive";
  }
  /** Plain-text message in the batch window ('' hides it). */
  showBatchMessage(text, isError = false) {
    const box = this.dom.batchMessageBox;
    if (!box) return;
    box.textContent = text;
    box.classList.toggle("is-error", Boolean(isError));
    box.hidden = !text;
  }
  async generateBatch() {
    try {
      let entries = [];
      let leftOut = 0;
      if (this.activeBatchMode === "seq") {
        const { values, error } = this.readBatchSequence();
        if (error) {
          this.showBatchMessage(`Nothing was made. ${error}`, true);
          return;
        }
        entries = values.map((value, i) => ({ value, line: i + 1 }));
      } else {
        const choice = this.refreshBatchCsv();
        const read = parseCsvOrLinesDetailed(this.dom.batchCsvInput?.value || "", BATCH_LIMIT, choice);
        if (read.error) {
          this.showBatchMessage(`Nothing was made. ${unclosedQuoteMessage(read.error.line)}`, true);
          return;
        }
        ({ entries, leftOut } = read);
      }
      if (!entries.length) {
        this.showToast("Please provide at least 1 payload in the input box.", true);
        return;
      }
      const invalid = findInvalidBatchItems(this.currentGenerator, entries);
      if (invalid.length) {
        const where = this.activeBatchMode === "seq" ? "Code" : "Line";
        const shown2 = invalid.slice(0, 10).map(({ line, value, error }) => `${where} ${line}: "${value}" (${error})`);
        if (invalid.length > 10) shown2.push(`…and ${invalid.length - 10} more.`);
        this.showBatchMessage(`Nothing was made. Fix ${invalid.length === 1 ? "this value" : `these ${invalid.length} values`} for ${this.currentGenerator.name}:
${shown2.join("\n")}`, true);
        return;
      }
      this.showBatchMessage("");
      const items = entries.map((e) => e.value);
      const format = this.dom.batchFormatSelect?.value || "png";
      const scaleFactor = parseInt(this.dom.batchScaleSelect?.value, 10) || 2;
      const options = this.getCompiledRenderOptions(this.currentGenerator.id === "qr-code");
      const onProgress = ({ current, total, percent }) => {
        this.dom.batchProgressStatus.textContent = `Processing ${current} / ${total}...`;
        this.dom.batchProgressPercent.textContent = `${percent}%`;
        this.dom.batchProgressFill.style.width = `${percent}%`;
      };
      this.dom.batchProgressBox.style.display = "block";
      this.dom.batchProgressStatus.textContent = `Processing 0 / ${items.length}...`;
      this.dom.batchProgressPercent.textContent = "0%";
      this.dom.batchProgressFill.style.width = "0%";
      const leftOutNote = leftOut ? ` ${leftOut} more line${leftOut === 1 ? " was" : "s were"} left out (limit ${BATCH_LIMIT}).` : "";
      if (format === "avery-pdf") {
        const templateId = this.dom.batchAveryTemplate?.value || "avery-5160";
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
        const captionNote = doc.captionsSkipped ? ` ${doc.captionsSkipped} caption${doc.captionsSkipped === 1 ? "" : "s"} left off (characters the PDF font can't show).` : "";
        this.dom.batchModal.classList.remove("open");
        this.showToast(`Avery PDF: ${items.length} labels on ${sheets} sheet${sheets === 1 ? "" : "s"}.${leftOutNote}${captionNote}`);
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
      this.dom.batchModal.classList.remove("open");
      this.showToast(`Batch ZIP of ${items.length} items exported!${leftOutNote}`);
    } catch (err) {
      if (this.dom.batchProgressBox) this.dom.batchProgressBox.style.display = "none";
      this.showToast(loadFailureMessage(err) || `Batch generation failed: ${err.message}`, true);
    }
  }
  /* --- Symbology Matrix Table --- */
  renderSymbologyMatrix() {
    const gens = getAllGenerators();
    this.dom.symbologyMatrix.innerHTML = gens.map((gen) => `
      <div class="matrix-card">
        <div class="matrix-card-header">
          <span class="matrix-card-title">${gen.name}</span>
          <span class="matrix-card-iso">${gen.specStandards || ""}</span>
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
    `).join("");
    this.dom.symbologyMatrix.querySelectorAll(".matrix-load-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const gid = e.currentTarget.dataset.id;
        this.selectGenerator(gid);
        const studioEl = document.getElementById("studio");
        if (studioEl) {
          studioEl.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }
  /* --- Toast Alerts --- */
  showToast(message, isError = false) {
    const toast = document.createElement("div");
    toast.className = "tactile-toast";
    toast.style.borderColor = isError ? "var(--scanner-laser)" : "var(--ink-black)";
    const icon = document.createElement("span");
    icon.textContent = isError ? "⚠️" : "⚡";
    const text = document.createElement("span");
    text.textContent = String(message);
    toast.append(icon, text);
    this.dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = "opacity 0.3s ease, transform 0.3s ease";
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }
  bindEvents() {
    this.dom.themeToggleBtn?.addEventListener("click", () => this.toggleTheme());
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      [this.dom.pdfModal, this.dom.batchModal, this.dom.labelModal].forEach((m) => m?.classList.remove("open"));
    });
    this.dom.symbologySelect?.addEventListener("change", (e) => {
      this.selectGenerator(e.target.value);
    });
    this.dom.payloadInput?.addEventListener("input", () => this.scheduleRender());
    this.dom.autoChecksumBtn?.addEventListener("click", () => this.calculateChecksum());
    const accHeader = this.dom.stylingAccordion?.querySelector(".accordion-toggle");
    if (this.dom.stylingAccordion && window.matchMedia("(max-width: 1080px)").matches) {
      this.dom.stylingAccordion.classList.remove("open");
    }
    accHeader?.setAttribute("aria-expanded", String(Boolean(this.dom.stylingAccordion?.classList.contains("open"))));
    accHeader?.addEventListener("click", () => {
      const open = this.dom.stylingAccordion.classList.toggle("open");
      accHeader.setAttribute("aria-expanded", String(open));
    });
    this.dom.btnToggleBg?.addEventListener("click", () => {
      this.dom.previewStage?.classList.toggle("checkerboard-active");
    });
    this.dom.ctrlErrorCorrectionLevel?.addEventListener("change", (e) => {
      this.qrOptions.errorCorrectionLevel = e.target.value;
      this.scheduleRender();
    });
    this.dom.ctrlDotsType?.addEventListener("change", (e) => {
      this.qrOptions.dotsType = e.target.value;
      this.scheduleRender();
    });
    this.dom.ctrlDotsColor?.addEventListener("input", (e) => {
      this.qrOptions.dotsColor = e.target.value;
      showControlValue("dotsColor", e.target.value);
      this.scheduleRender();
    });
    this.dom.ctrlBackgroundColor?.addEventListener("input", (e) => {
      this.qrOptions.backgroundColor = e.target.value;
      showControlValue("backgroundColor", e.target.value);
      this.scheduleRender();
    });
    this.dom.ctrlQrPadding?.addEventListener("input", (e) => {
      this.qrOptions.padding = Number(e.target.value);
      showControlValue("qrPadding", `${e.target.value}x`);
      const squares = this.qrOptions.padding;
      document.getElementById("warn-qrPadding").hidden = squares >= 4;
      const width = squares === 0 ? "none" : `${squares} ${squares === 1 ? "square" : "squares"}`;
      document.getElementById("qr-border-note").textContent = squares >= 4 ? `White border: ${width}. QR codes need at least 4. Keep it clear when you print.` : `White border: ${width}. We recommend 4, so leave blank space around the code when you print.`;
      this.scheduleRender();
    });
    this.dom.ctrlTransparentBg?.addEventListener("change", (e) => {
      this.qrOptions.transparentBg = e.target.checked;
      if (e.target.checked) {
        this.dom.previewStage?.classList.add("checkerboard-active");
      } else {
        this.dom.previewStage?.classList.remove("checkerboard-active");
      }
      this.scheduleRender();
    });
    this.dom.ctrlGradientEnabled?.addEventListener("change", (e) => {
      this.qrOptions.gradientEnabled = e.target.checked;
      if (this.dom.gradientControlsPanel) {
        this.dom.gradientControlsPanel.style.display = e.target.checked ? "block" : "none";
      }
      this.scheduleRender();
    });
    this.dom.ctrlGradientColor1?.addEventListener("input", (e) => {
      this.qrOptions.gradientColor1 = e.target.value;
      showControlValue("gradientColor1", e.target.value);
      this.scheduleRender();
    });
    this.dom.ctrlGradientColor2?.addEventListener("input", (e) => {
      this.qrOptions.gradientColor2 = e.target.value;
      showControlValue("gradientColor2", e.target.value);
      this.scheduleRender();
    });
    this.dom.ctrlGradientRotation?.addEventListener("input", (e) => {
      this.qrOptions.gradientRotation = Number(e.target.value);
      showControlValue("gradientRotation", `${e.target.value}°`);
      this.scheduleRender();
    });
    this.dom.ctrlCornerType?.addEventListener("change", (e) => {
      this.qrOptions.cornerType = e.target.value;
      this.scheduleRender();
    });
    this.dom.ctrlCornerColor?.addEventListener("input", (e) => {
      this.qrOptions.cornerColor = e.target.value;
      showControlValue("cornerColor", e.target.value);
      this.scheduleRender();
    });
    this.dom.ctrlCornerDotType?.addEventListener("change", (e) => {
      this.qrOptions.cornerDotType = e.target.value;
      this.scheduleRender();
    });
    this.dom.ctrlCornerDotColor?.addEventListener("input", (e) => {
      this.qrOptions.cornerDotColor = e.target.value;
      showControlValue("cornerDotColor", e.target.value);
      this.scheduleRender();
    });
    this.dom.btnPreviewRetry?.addEventListener("click", () => {
      this.dom.btnPreviewRetry.hidden = true;
      if (this.currentGenerator) this.showEngineLoading(this.currentGenerator.id === "qr-code" ? "qr-code-styling" : "bwip-js");
      this.renderCurrentCode();
    });
    this.dom.btnDownloadSvg?.addEventListener("click", () => this.downloadSvg());
    this.dom.btnDownloadEps?.addEventListener("click", () => this.downloadEps());
    this.dom.btnDownloadPng?.addEventListener("click", () => this.downloadPng());
    this.dom.btnCopyClipboard?.addEventListener("click", () => this.copyClipboard());
    this.dom.btnCopyInside?.addEventListener("click", () => this.copyWizardInside());
  }
};
function startStudio() {
  if (window.v2StudioApp) return;
  window.ucmStudioStarted?.();
  const app = new V2StudioApp();
  window.v2StudioApp = app;
  app.init();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startStudio);
else startStudio();

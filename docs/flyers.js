var Arte = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var pintar_exports = {};
  __export(pintar_exports, {
    colors: () => colors,
    dimensions: () => dimensions,
    download: () => download,
    formats: () => formats,
    minimum: () => minimum,
    money: () => money,
    plural: () => plural,
    presentation: () => presentation,
    renderArt: () => renderArt
  });
  const colors = [
    ["#ffc5bc", "#ff8171", "#e84939", "#ac1919"],
    ["#ffe898", "#ffc449", "#f8a315", "#b54b08"],
    ["#c2eaff", "#7ebffa", "#4787ea", "#1552b4"],
    ["#bbf1d4", "#70dca0", "#35bb7d", "#08784a"],
    ["#e4d3ff", "#b69bef", "#9774df", "#6230ac"],
    ["#ffdab4", "#ffa462", "#fb7638", "#c03609"],
    ["#b0eff6", "#6bd3e4", "#27acc7", "#006884"],
    ["#ffd5e6", "#ff96b9", "#fa688e", "#ba1a57"]
  ];
  const money = (n) => "$" + n.toLocaleString("es-AR", { maximumFractionDigits: 2 });
  const plural = (s, q) => q === 1 ? s.toLowerCase() : { Unidad: "unidades", Pack: "packs", Caja: "cajas", Bulto: "bultos", Palet: "palets" }[s] || s;
  const presentation = (o) => o.unit === "Unidad" ? "Unidad" : o.unit + " x " + o.qty + " " + plural("Unidad", o.qty);
  const minimum = (o) => o.min > 1 ? "Desde " + o.min + " " + plural(o.unit, o.min) : "";
  const formats = ["9:16", "1200 \xD7 1200", "A4 horizontal"];
  const dimensions = [[1080, 1920], [1200, 1200], [3508, 2480]];
  const images = /* @__PURE__ */ new Map();
  function loadImage(url) {
    if (!images.has(url)) images.set(url, new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => {
        images.delete(url);
        reject(Error("No se pudo cargar la foto."));
      };
      img.src = location.protocol === "file:" && window.FOTOS_LOCALES?.[url] || url;
    }));
    return images.get(url);
  }
  async function renderArt(c, p, o, thumb = false) {
    const img = p.img ? await loadImage(p.img) : null;
    await document.fonts.load("800 40px Inter");
    const [w, h] = dimensions[o.format], wide = o.format === 2, tall = o.format === 0, dark = o.style === "Noche", classic = o.style === "Cl\xE1sico", sheet = o.sheet;
    const scale = thumb ? 500 / w : 1;
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    const g = c.getContext("2d");
    g.scale(c.width / 1e3, c.width / 1e3);
    const H = h * 1e3 / w, mid = wide ? 718 : 500, max = wide ? 485 : 900;
    const [a, b, d, e] = colors[o.color], ink = "#141c2d", fg = dark ? "#ffffff" : ink, contrast = dark ? a : e;
    const grad = g.createLinearGradient(0, 0, 720, H);
    grad.addColorStop(0, dark ? ink : classic || sheet ? "white" : a);
    grad.addColorStop(1, dark ? "#0b101e" : classic || sheet ? "#f5f7fa" : b);
    g.fillStyle = grad;
    g.fillRect(0, 0, 1e3, H);
    const round = (x, y, width, height, r, col) => {
      g.beginPath();
      g.roundRect(x, y, width, height, r);
      g.fillStyle = col;
      g.fill();
    };
    const circle = (x, y, r, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    };
    const label = (str, x, y, size, col, width, weight = 800) => {
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = col;
      g.font = weight + " " + size + "px Inter, sans-serif";
      let tw = g.measureText(str).width;
      if (tw > width) g.font = weight + " " + size * width / tw + "px Inter, sans-serif";
      g.fillText(str, x, y);
    };
    const imgX = wide ? 225 : 500, imgY = H * (wide ? 0.525 : tall ? 0.413 : 0.394), imgH = H * (wide ? 0.66 : tall ? 0.337 : 0.338), imgW = wide ? 400 : tall ? 820 : 580;
    const rad = imgH * 0.58;
    circle(imgX, imgY, rad, dark ? e : classic || sheet ? a : "#ffffff50");
    if (!sheet) {
      g.save();
      g.beginPath();
      g.arc(imgX, imgY, rad * 1.12, -1.05, 1.8);
      g.strokeStyle = dark ? b : "#ffffffa0";
      g.lineWidth = 4;
      g.stroke();
      g.restore();
      for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) circle((wide ? 12 : 55) + 16 * i, imgY + imgH * 0.18 + j * 16, 3.4, d + "88");
    }
    if (img) {
      const k = Math.min(imgW / img.width, imgH / img.height), iw = img.width * k, ih = img.height * k;
      g.save();
      g.shadowColor = "#13132935";
      g.shadowBlur = 18 * c.width / 1e3;
      g.shadowOffsetY = 12 * c.width / 1e3;
      g.beginPath();
      g.roundRect(imgX - iw / 2, imgY - ih / 2, iw, ih, 18);
      g.clip();
      g.drawImage(img, imgX - iw / 2, imgY - ih / 2, iw, ih);
      g.restore();
    } else label(p.name || "Producto", imgX, imgY, wide ? 44 : 66, fg, imgW * 0.87);
    const brand = o.brand || "Popeye Mayorista";
    const headline = sheet ? "Ficha de producto" : o.title;
    label(brand, wide ? 225 : 500, H * (tall ? 0.065 : 0.055), wide ? 32 : tall ? 52 : 38, fg, wide ? 390 : 800, 830);
    {
      const y = H * (wide ? 0.115 : tall ? 0.151 : 0.142), sz = wide ? 54 : tall ? 100 : 76;
      label(headline.toUpperCase(), mid, y, sz, contrast, max, 940);
    }
    if (o.season) label(o.season.toUpperCase(), mid, H * (wide ? 0.199 : tall ? 0.213 : 0.209), wide ? 24 : tall ? 44 : 30, fg, max, 720);
    const nameY = H * (wide ? 0.31 : tall ? 0.637 : 0.622);
    label(p.name, mid, nameY, wide ? 47 : tall ? 87 : 74, fg, max, 900);
    label([p.size, presentation(o)].filter(Boolean).join("  \u2022  "), mid, nameY + H * (wide ? 0.083 : 0.061), wide ? 28 : tall ? 47 : 39, fg, max, 580);
    const py = H * (wide ? 0.566 : tall ? 0.798 : 0.8), ph = H * (wide ? 0.193 : 0.127), pw = wide ? 480 : 820;
    round(mid - pw / 2, py - ph / 2, pw, ph, ph * 0.26, dark ? a : ink);
    label(money(o.price), mid, py, ph * 0.86, dark ? ink : "white", pw * 0.91, 950);
    const terms = ["Por " + o.unit.toLowerCase(), minimum(o)].filter(Boolean).join("  \xB7  ");
    label(terms, mid, H * (wide ? 0.727 : 0.899), wide ? 29 : tall ? 46 : 37, fg, max, 750);
    if (sheet) {
      label(money(o.price / o.qty) + " por unidad", mid, H * (wide ? 0.82 : 0.944), wide ? 25 : tall ? 39 : 30, contrast, max, 740);
      const stock = p.stock == null ? "Consultar stock" : "Stock disponible \xB7 " + p.stock + " " + plural(p.stockUnit, p.stock);
      label(stock, mid, H * (wide ? 0.906 : 0.98), wide ? 23 : tall ? 30 : 25, fg, max, 580);
    } else {
      label(o.note, mid, H * (wide ? 0.864 : 0.956), wide ? 29 : tall ? 44 : 35, contrast, max, 760);
    }
  }
  function pdf(c) {
    const bytes = atob(c.toDataURL("image/jpeg", 0.97).split(",")[1]);
    const stream = "q 841.89 0 0 595.28 0 0 cm /Photo Do Q\n";
    const objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Photo 4 0 R >> >> /Contents 5 0 R >>", "<< /Type /XObject /Subtype /Image /Width " + c.width + " /Height " + c.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + bytes.length + " >>\nstream\n" + bytes + "\nendstream", "<< /Length " + stream.length + " >>\nstream\n" + stream + "endstream"];
    let str = "%PDF-1.4\n", cross = "xref\n0 6\n0000000000 65535 f \n";
    objs.forEach((obj, i) => {
      cross += String(str.length).padStart(10, "0") + " 00000 n \n";
      str += i + 1 + " 0 obj\n" + obj + "\nendobj\n";
    });
    str += cross + "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + str.length + "\n%%EOF";
    return new Blob([Uint8Array.from(str, (ch) => ch.charCodeAt(0))], { type: "application/pdf" });
  }
  async function download(p, o, asPdf) {
    const canvas = document.createElement("canvas");
    await renderArt(canvas, p, o);
    const blob = asPdf ? pdf(canvas) : await new Promise((ok, fail) => canvas.toBlob((b) => b ? ok(b) : fail(Error())));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = [o.sheet ? "Ficha" : "Flyer", p.name.replace(/[^a-zA-Z0-9áéíóúñ]+/gi, "-"), o.format === 2 ? "A4" : dimensions[o.format].join("x")].join("-") + (asPdf ? ".pdf" : ".png");
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  }
  return __toCommonJS(pintar_exports);
})();

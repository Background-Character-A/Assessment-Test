const qrWrap = document.getElementById("qrWrap");
const qrUrl = document.getElementById("qrUrl");
const qrDownload = document.getElementById("qrDownload");
const qrPrint = document.getElementById("qrPrint");

const target =
  location.protocol === "file:"
    ? location.href.split(/[?#]/)[0]
    : location.origin + location.pathname;
qrUrl.textContent = target;

function qrFailed() {
  qrUrl.textContent = "QR generator needs internet (CDN blocked). URL above still works.";
}

function qrImageSrc() {
  if (!qrWrap) return null;
  const canvas = qrWrap.querySelector("canvas");
  if (canvas) return canvas.toDataURL("image/png");
  const img = qrWrap.querySelector("img");
  return img ? img.src : null;
}

if (window.QRCode) {
  try {
    new QRCode(qrWrap, {
      text: target,
      width: 220,
      height: 220,
      colorDark: "#14291c",
      colorLight: "#fffdf6",
      correctLevel: QRCode.CorrectLevel.M
    });
    qrWrap.style.width = "220px";
    qrWrap.style.height = "220px";
    qrWrap.querySelector("canvas").style.width = "100%";
    qrWrap.querySelector("canvas").style.height = "100%";
  } catch {
    qrFailed();
  }
} else {
  qrFailed();
}

qrDownload.addEventListener("click", () => {
  const src = qrImageSrc();
  if (!src) return;
  const a = document.createElement("a");
  a.download = "umay-order-qr.png";
  a.href = src;
  a.click();
});

qrPrint.addEventListener("click", () => {
  const src = qrImageSrc();
  if (!src) return;
  const win = window.open("", "_blank", "width=400,height=460");
  win.document.write(
    '<title>Umay QR</title><body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#fffdf6">' +
      '<div style="text-align:center;font-family:sans-serif">' +
      '<img src="' + src + '" style="width:260px">' +
      "<h1 style='font-size:18px;margin:12px 0 0'>Umay &middot; Scan to order</h1>" +
      "<p style='color:#7a6a57;font-size:13px;margin:4px 0'>" + target + "</p>" +
      "</div></body>"
  );
  win.document.close();
  win.focus();
  win.print();
});
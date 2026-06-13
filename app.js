const canvas = document.querySelector("#postCanvas");
const ctx = canvas.getContext("2d");

const samplePages = [
  "為什麼越解釋\n【別人越不想聽？】\n很多人一開口\n就先把場子講冷掉",
  "有些人一被誤會\n反射動作就是開始解釋\n\n「因為那時候其實⋯」\n「我原本是想說⋯」\n「你先聽我講完⋯」\n\n結果越講越長\n【講到最後】\n【對方早就沒在聽了】",
  "因為大部分的人\n根本沒耐心【陪你整理思緒】\n\n尤其情緒上來的時候\n對方只想知道：現在到底要幹嘛？\n\n結果你從頭開始交代\n背景、過程、細節全部一起倒\n【聽的人只會越來越煩】",
  "很多人以為：\n解釋越完整，對方越容易理解\n\n但現實常常相反\n你講越多，越像在保護自己\n\n尤其這句最明顯：\n【「不是啦，我的意思是⋯⋯」】\n\n這句一出來，很多人腦袋直接關掉",
  "真正有份量的人，開口通常很短\n\n他會先定重點：\n「我先講結論」\n「這件事後面會出問題」\n「我現在擔心的是時間會拖掉」\n\n【先讓人知道重點在哪】\n【別人才有力氣繼續聽】",
  "講話會卡，不是腦袋沒東西\n是順序太亂\n\n爛順序：\n背景 → 細節 → 解釋 → 重點\n\n【好順序：】\n【結論 → 影響 → 原因 → 下一步】\n\n先把方向講出來\n後面的話才有人想聽",
  "講話讓人聽不下去\n你一開口，就把注意力講散了嗎？\n\n【留言「順序」】\n\n我把實際開口架構整理到 LINE 社群給你"
];

const state = {
  brandName: "唐芯",
  brandTitle: "表達魅力學苑創辦人",
  handle: "@speech.tc",
  overlay: 49,
  pageIndex: 0,
  pages: [...samplePages],
  background: new Image()
};

const els = {
  brandName: document.querySelector("#brandName"),
  brandTitle: document.querySelector("#brandTitle"),
  handle: document.querySelector("#handle"),
  imageUpload: document.querySelector("#imageUpload"),
  overlayRange: document.querySelector("#overlayRange"),
  overlayValue: document.querySelector("#overlayValue"),
  pageTabs: document.querySelector("#pageTabs"),
  pageContent: document.querySelector("#pageContent"),
  currentPageLabel: document.querySelector("#currentPageLabel"),
  previewPage: document.querySelector("#previewPage"),
  previewTotal: document.querySelector("#previewTotal"),
  toast: document.querySelector("#toast")
};

state.background.src = "assets/demo-background.png";
state.background.onload = () => render();

function parseHighlightedText(text) {
  const pieces = [];
  const regex = /【(.*?)】/gs;
  let cursor = 0;
  let match;

  while ((match = regex.exec(text))) {
    if (match.index > cursor) {
      pieces.push({ text: text.slice(cursor, match.index), highlight: false });
    }
    pieces.push({ text: match[1], highlight: true });
    cursor = regex.lastIndex;
  }

  if (cursor < text.length) {
    pieces.push({ text: text.slice(cursor), highlight: false });
  }

  return pieces;
}

function tokenize(text) {
  return parseHighlightedText(text).flatMap((piece) =>
    [...piece.text].map((char) => ({ char, highlight: piece.highlight }))
  );
}

function buildLines(text, maxWidth, fontSize) {
  ctx.font = `700 ${fontSize}px "Noto Serif TC", "Songti TC", "PMingLiU", serif`;
  const tokens = tokenize(text);
  const lines = [];
  let line = [];
  let width = 0;

  for (const token of tokens) {
    if (token.char === "\n") {
      lines.push(line);
      line = [];
      width = 0;
      continue;
    }

    const charWidth = ctx.measureText(token.char).width;
    if (line.length && width + charWidth > maxWidth) {
      lines.push(line);
      line = [];
      width = 0;
    }
    line.push({ ...token, width: charWidth });
    width += charWidth;
  }
  lines.push(line);
  return lines;
}

function fitText(text) {
  const maxWidth = 870;
  const maxHeight = 760;

  for (let fontSize = 62; fontSize >= 38; fontSize -= 2) {
    const lineHeight = fontSize * 1.48;
    const lines = buildLines(text, maxWidth, fontSize);
    if (lines.length * lineHeight <= maxHeight) {
      return { fontSize, lineHeight, lines };
    }
  }

  const fontSize = 36;
  return {
    fontSize,
    lineHeight: fontSize * 1.42,
    lines: buildLines(text, maxWidth, fontSize)
  };
}

function drawCoverImage(image) {
  const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  const x = (canvas.width - width) / 2;
  const y = (canvas.height - height) / 2;
  ctx.drawImage(image, x, y, width, height);
}

function drawBackground() {
  ctx.fillStyle = "#20292e";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (state.background.complete && state.background.naturalWidth) {
    drawCoverImage(state.background);
  }

  ctx.fillStyle = `rgba(9, 15, 21, ${state.overlay / 100})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const bottomFade = ctx.createLinearGradient(0, 930, 0, 1350);
  bottomFade.addColorStop(0, "rgba(15, 12, 12, 0)");
  bottomFade.addColorStop(1, "rgba(57, 43, 44, 0.78)");
  ctx.fillStyle = bottomFade;
  ctx.fillRect(0, 900, canvas.width, 450);

  const edgeShade = ctx.createLinearGradient(0, 0, canvas.width, 0);
  edgeShade.addColorStop(0, "rgba(5, 7, 12, .28)");
  edgeShade.addColorStop(0.25, "rgba(5, 7, 12, 0)");
  edgeShade.addColorStop(0.78, "rgba(5, 7, 12, 0)");
  edgeShade.addColorStop(1, "rgba(5, 7, 12, .18)");
  ctx.fillStyle = edgeShade;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawHeaderAndFooter() {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.font = `600 27px "Noto Serif TC", "Songti TC", "PMingLiU", serif`;
  ctx.fillText(`${state.brandName}｜${state.brandTitle}`, 540, 109);

  ctx.font = `400 26px Georgia, "Noto Serif TC", serif`;
  ctx.fillText(state.handle, 540, 1245);
}

function drawText() {
  const text = state.pages[state.pageIndex] || "";
  const { fontSize, lineHeight, lines } = fitText(text);
  const contentHeight = lines.length * lineHeight;
  const isCover = state.pageIndex === 0;
  const isFinal = state.pageIndex === state.pages.length - 1;
  let startY = isCover ? 530 : isFinal ? 500 : Math.max(245, (1350 - contentHeight) / 2 - 5);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 ${fontSize}px "Noto Serif TC", "Songti TC", "PMingLiU", serif`;

  lines.forEach((line, lineIndex) => {
    const totalWidth = line.reduce((sum, token) => sum + token.width, 0);
    const centerLine = isFinal;
    let x = centerLine ? (canvas.width - totalWidth) / 2 : 108;
    const y = startY + lineIndex * lineHeight;

    for (let i = 0; i < line.length; ) {
      const highlight = line[i].highlight;
      let segment = "";
      let segmentWidth = 0;

      while (i < line.length && line[i].highlight === highlight) {
        segment += line[i].char;
        segmentWidth += line[i].width;
        i += 1;
      }

      if (highlight) {
        const padX = 9;
        const padY = 7;
        ctx.fillStyle = "#f2ad3d";
        ctx.fillRect(x - padX, y - fontSize - padY + 7, segmentWidth + padX * 2, fontSize + padY * 2);
      }

      ctx.fillStyle = highlight ? "#fffaf0" : "#fff";
      ctx.fillText(segment, x, y);
      x += segmentWidth;
    }
  });
}

function render() {
  drawBackground();
  drawHeaderAndFooter();
  drawText();
  updateNavigation();
}

function updateNavigation() {
  els.currentPageLabel.textContent = state.pageIndex + 1;
  els.previewPage.textContent = state.pageIndex + 1;
  els.previewTotal.textContent = state.pages.length;
  els.pageContent.value = state.pages[state.pageIndex];
  renderTabs();
}

function renderTabs() {
  els.pageTabs.innerHTML = "";
  state.pages.forEach((_, index) => {
    const button = document.createElement("button");
    button.className = `page-tab${index === state.pageIndex ? " active" : ""}`;
    button.textContent = index + 1;
    button.setAttribute("aria-label", `前往第 ${index + 1} 頁`);
    button.addEventListener("click", () => {
      state.pageIndex = index;
      render();
    });
    els.pageTabs.append(button);
  });
}

function setPage(index) {
  state.pageIndex = Math.max(0, Math.min(index, state.pages.length - 1));
  render();
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => els.toast.classList.remove("show"), 1800);
}

function downloadPage(index) {
  const previousIndex = state.pageIndex;
  state.pageIndex = index;
  render();
  const link = document.createElement("a");
  link.download = `carousel-${String(index + 1).padStart(2, "0")}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  state.pageIndex = previousIndex;
  render();
}

els.brandName.addEventListener("input", (event) => {
  state.brandName = event.target.value;
  render();
});

els.brandTitle.addEventListener("input", (event) => {
  state.brandTitle = event.target.value;
  render();
});

els.handle.addEventListener("input", (event) => {
  state.handle = event.target.value;
  render();
});

els.overlayRange.addEventListener("input", (event) => {
  state.overlay = Number(event.target.value);
  els.overlayValue.textContent = `${state.overlay}%`;
  render();
});

els.pageContent.addEventListener("input", (event) => {
  state.pages[state.pageIndex] = event.target.value;
  render();
});

els.imageUpload.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    state.background = new Image();
    state.background.onload = () => {
      render();
      showToast("背景圖片已更新");
    };
    state.background.src = reader.result;
  };
  reader.readAsDataURL(file);
});

document.querySelector("#previousBtn").addEventListener("click", () => {
  setPage(state.pageIndex - 1);
});

document.querySelector("#nextBtn").addEventListener("click", () => {
  setPage(state.pageIndex + 1);
});

document.querySelector("#addPageBtn").addEventListener("click", () => {
  state.pages.push("輸入這一頁的內容\n\n用【方括號】標出重點");
  setPage(state.pages.length - 1);
});

document.querySelector("#deletePageBtn").addEventListener("click", () => {
  if (state.pages.length === 1) {
    showToast("至少要保留一頁");
    return;
  }
  state.pages.splice(state.pageIndex, 1);
  setPage(Math.min(state.pageIndex, state.pages.length - 1));
});

document.querySelector("#downloadCurrentBtn").addEventListener("click", () => {
  downloadPage(state.pageIndex);
  showToast("圖片已下載");
});

document.querySelector("#downloadAllBtn").addEventListener("click", async () => {
  showToast(`準備下載 ${state.pages.length} 張圖片`);
  for (let index = 0; index < state.pages.length; index += 1) {
    downloadPage(index);
    await new Promise((resolve) => setTimeout(resolve, 220));
  }
});

document.querySelector("#resetBtn").addEventListener("click", () => {
  state.pages = [...samplePages];
  state.pageIndex = 0;
  state.brandName = "唐芯";
  state.brandTitle = "表達魅力學苑創辦人";
  state.handle = "@speech.tc";
  state.overlay = 49;
  state.background = new Image();
  state.background.onload = render;
  state.background.src = "assets/demo-background.png";
  els.brandName.value = state.brandName;
  els.brandTitle.value = state.brandTitle;
  els.handle.value = state.handle;
  els.overlayRange.value = state.overlay;
  els.overlayValue.textContent = "49%";
  showToast("範例已重新載入");
});

document.fonts.ready.then(render);
render();

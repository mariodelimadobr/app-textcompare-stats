(function () {
 "use strict";

 // =========================================================
 // Referências do DOM
 // =========================================================
 const themeToggle = document.getElementById("themeToggle");
 const themeIcon = document.getElementById("themeIcon");
 const themeLabel = document.getElementById("themeLabel");

 const textLeft = document.getElementById("textLeft");
 const textRight = document.getElementById("textRight");
 const panelLeft = document.getElementById("panelLeft");
 const panelRight = document.getElementById("panelRight");
 const statsLeft = document.getElementById("statsLeft");
 const statsRight = document.getElementById("statsRight");
 const fileLeft = document.getElementById("fileLeft");
 const fileRight = document.getElementById("fileRight");

 const editDropdown = document.getElementById("editDropdown");
 const editMenuBtn = document.getElementById("editMenuBtn");
 const btnRemoveDupSpaces = document.getElementById("btnRemoveDupSpaces");
 const btnRemoveEmptyLines = document.getElementById("btnRemoveEmptyLines");
 const btnTrimLines = document.getElementById("btnTrimLines");

 const btnCompare = document.getElementById("btnCompare");
 const btnSwitch = document.getElementById("btnSwitch");
 const btnClear = document.getElementById("btnClear");
 const btnBackToEdit = document.getElementById("btnBackToEdit");
 const btnEditFromSummary = document.getElementById("btnEditFromSummary");

 const editorSection = document.getElementById("editorSection");
 const diffSection = document.getElementById("diffSection");
 const diffBadges = document.getElementById("diffBadges");
 const diffLeftLines = document.getElementById("diffLeftLines");
 const diffRightLines = document.getElementById("diffRightLines");
 const diffLeftCount = document.getElementById("diffLeftCount");
 const diffRightCount = document.getElementById("diffRightCount");
 const toastContainer = document.getElementById("toastContainer");

 // =========================================================
 // Gerenciamento de Tema (localStorage)
 // =========================================================
 const THEME_KEY = "textcompare_stats_theme";

 function applyTheme(theme) {
  if (theme === "light") {
   document.documentElement.setAttribute("data-theme", "light");
   themeIcon.className = "fas fa-moon";
   themeLabel.textContent = "Dark";
  } else {
   document.documentElement.removeAttribute("data-theme");
   themeIcon.className = "fas fa-sun";
   themeLabel.textContent = "Light";
  }
  try {
   localStorage.setItem(THEME_KEY, theme);
  } catch (err) {
   // Ignora erro caso o localStorage esteja bloqueado
  }
 }

 function initTheme() {
  let saved = "dark";
  try {
   saved = localStorage.getItem(THEME_KEY) || "dark";
  } catch (err) {
   saved = "dark";
  }
  applyTheme(saved);
 }

 themeToggle.addEventListener("click", () => {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  applyTheme(isLight ? "dark" : "light");
 });

 // =========================================================
 // Notificação Toast
 // =========================================================
 function showToast(message, iconClass = "fas fa-check-circle") {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<i class="${iconClass}" style="color: var(--accent);"></i><span>${message}</span>`;
  toastContainer.appendChild(toast);
  setTimeout(() => {
   toast.style.opacity = "0";
   toast.style.transition = "opacity 0.25s ease";
   setTimeout(() => toast.remove(), 250);
  }, 2600);
 }

 // =========================================================
 // Cálculo de Estatísticas em Tempo Real
 // =========================================================
 function calculateStats(text) {
  const chars = text.length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;

  // Letras (suporta acentuação e alfabeto Unicode)
  const lettersMatch = text.match(/[\p{L}]/gu);
  const letters = lettersMatch ? lettersMatch.length : 0;

  // Números (0-9)
  const numbersMatch = text.match(/[0-9]/g);
  const numbers = numbersMatch ? numbersMatch.length : 0;

  // Caracteres especiais: tudo que não é letra, número ou espaço/quebra de linha
  const specialsMatch = text.match(/[^\p{L}0-9\s]/gu);
  const specials = specialsMatch ? specialsMatch.length : 0;

  // Linhas
  const lines = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length;

  // Espaços em branco duplicados (2 ou mais espaços/tabs consecutivos na mesma linha)
  const dupSpacesMatch = text.match(/ {2,}/g);
  const dupSpaces = dupSpacesMatch ? dupSpacesMatch.length : 0;

  return { chars, words, letters, numbers, specials, lines, dupSpaces };
 }

 function renderStats(text, container) {
  const stats = calculateStats(text);
  Object.keys(stats).forEach((key) => {
   const el = container.querySelector(`[data-stat="${key}"]`);
   if (el) el.textContent = stats[key].toLocaleString("pt-BR");
  });

  const dupWrap = container.querySelector('[data-wrap="dupSpaces"]');
  if (dupWrap) {
   dupWrap.classList.toggle("has-warning", stats.dupSpaces > 0);
  }
 }

 function updateAllStats() {
  renderStats(textLeft.value, statsLeft);
  renderStats(textRight.value, statsRight);
 }

 textLeft.addEventListener("input", () => renderStats(textLeft.value, statsLeft));
 textRight.addEventListener("input", () => renderStats(textRight.value, statsRight));

 // =========================================================
 // Upload de Arquivos e Drag & Drop
 // =========================================================
 document.querySelectorAll(".btn-open-file").forEach((btn) => {
  btn.addEventListener("click", () => {
   const target = btn.getAttribute("data-target");
   if (target === "left") fileLeft.click();
   else fileRight.click();
  });
 });

 function loadFileInto(file, textarea, statsContainer, label) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
   textarea.value = e.target.result || "";
   renderStats(textarea.value, statsContainer);
   showToast(`Arquivo "${file.name}" carregado no ${label}.`, "fas fa-file-alt");
  };
  reader.onerror = () => {
   showToast("Não foi possível ler o arquivo.", "fas fa-exclamation-triangle");
  };
  reader.readAsText(file, "UTF-8");
 }

 fileLeft.addEventListener("change", () => {
  loadFileInto(fileLeft.files[0], textLeft, statsLeft, "Texto Original");
  fileLeft.value = "";
 });

 fileRight.addEventListener("change", () => {
  loadFileInto(fileRight.files[0], textRight, statsRight, "Texto Modificado");
  fileRight.value = "";
 });

 function setupDragAndDrop(panel, textarea, statsContainer, label) {
  ["dragenter", "dragover"].forEach((evtName) => {
   panel.addEventListener(evtName, (e) => {
    e.preventDefault();
    e.stopPropagation();
    panel.classList.add("drag-over");
   });
  });

  ["dragleave", "drop"].forEach((evtName) => {
   panel.addEventListener(evtName, (e) => {
    e.preventDefault();
    e.stopPropagation();
    panel.classList.remove("drag-over");
   });
  });

  panel.addEventListener("drop", (e) => {
   const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
   if (file) {
    loadFileInto(file, textarea, statsContainer, label);
   }
  });
 }

 setupDragAndDrop(panelLeft, textLeft, statsLeft, "Texto Original");
 setupDragAndDrop(panelRight, textRight, statsRight, "Texto Modificado");

 // =========================================================
 // Menu Dropdown de Edição Rápida
 // =========================================================
 editMenuBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  editDropdown.classList.toggle("open");
 });

 document.addEventListener("click", (e) => {
  if (!editDropdown.contains(e.target)) {
   editDropdown.classList.remove("open");
  }
 });

 btnRemoveDupSpaces.addEventListener("click", () => {
  textLeft.value = textLeft.value.replace(/ {2,}/g, " ");
  textRight.value = textRight.value.replace(/ {2,}/g, " ");
  updateAllStats();
  editDropdown.classList.remove("open");
  showToast("Espaços duplicados removidos.");
 });

 btnRemoveEmptyLines.addEventListener("click", () => {
  const clean = (str) => str.split(/\r\n|\r|\n/).filter((l) => l.trim().length > 0).join("\n");
  textLeft.value = clean(textLeft.value);
  textRight.value = clean(textRight.value);
  updateAllStats();
  editDropdown.classList.remove("open");
  showToast("Linhas vazias removidas.");
 });

 btnTrimLines.addEventListener("click", () => {
  const trim = (str) => str.split(/\r\n|\r|\n/).map((l) => l.trim()).join("\n");
  textLeft.value = trim(textLeft.value);
  textRight.value = trim(textRight.value);
  updateAllStats();
  editDropdown.classList.remove("open");
  showToast("Espaços nas extremidades removidos.");
 });

 // =========================================================
 // Switch Texts & Clear All
 // =========================================================
 btnSwitch.addEventListener("click", () => {
  const temp = textLeft.value;
  textLeft.value = textRight.value;
  textRight.value = temp;
  updateAllStats();
  if (diffSection.classList.contains("active")) {
   runComparison();
  }
  showToast("Textos invertidos.", "fas fa-exchange-alt");
 });

 btnClear.addEventListener("click", () => {
  textLeft.value = "";
  textRight.value = "";
  updateAllStats();
  showEditMode();
  showToast("Campos limpos.", "fas fa-trash-alt");
 });

 // =========================================================
 // Algoritmo de Diff (LCS por linha + destaque por palavra)
 // =========================================================
 function escapeHtml(str) {
  return str
   .replace(/&/g, "&amp;")
   .replace(/</g, "&lt;")
   .replace(/>/g, "&gt;")
   .replace(/"/g, "&quot;");
 }

 // Diff por linha usando Programação Dinâmica (LCS)
 function diffLines(linesA, linesB) {
  const m = linesA.length;
  const n = linesB.length;

  // Otimização: ignora prefixo e sufixo idênticos
  let start = 0;
  while (start < m && start < n && linesA[start] === linesB[start]) {
   start++;
  }

  let endA = m - 1;
  let endB = n - 1;
  while (endA >= start && endB >= start && linesA[endA] === linesB[endB]) {
   endA--;
   endB--;
  }

  const result = [];

  for (let i = 0; i < start; i++) {
   result.push({ type: "same", left: linesA[i], right: linesB[i], leftNum: i + 1, rightNum: i + 1 });
  }

  const midA = linesA.slice(start, endA + 1);
  const midB = linesB.slice(start, endB + 1);
  const lenA = midA.length;
  const lenB = midB.length;

  // Fallback rápido se o bloco alterado for muito grande
  if (lenA * lenB > 1200000) {
   const maxLen = Math.max(lenA, lenB);
   for (let k = 0; k < maxLen; k++) {
    if (k < lenA && k < lenB) {
     result.push({ type: "removed", left: midA[k], right: null, leftNum: start + k + 1, rightNum: null });
     result.push({ type: "added", left: null, right: midB[k], leftNum: null, rightNum: start + k + 1 });
    } else if (k < lenA) {
     result.push({ type: "removed", left: midA[k], right: null, leftNum: start + k + 1, rightNum: null });
    } else {
     result.push({ type: "added", left: null, right: midB[k], leftNum: null, rightNum: start + k + 1 });
    }
   }
  } else {
   // Matriz LCS
   const dp = Array.from({ length: lenA + 1 }, () => new Uint32Array(lenB + 1));
   for (let i = lenA - 1; i >= 0; i--) {
    for (let j = lenB - 1; j >= 0; j--) {
     if (midA[i] === midB[j]) {
      dp[i][j] = dp[i + 1][j + 1] + 1;
     } else {
      dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
     }
    }
   }

   let i = 0, j = 0;
   const midOps = [];
   while (i < lenA && j < lenB) {
    if (midA[i] === midB[j]) {
     midOps.push({ type: "same", left: midA[i], right: midB[j], leftNum: start + i + 1, rightNum: start + j + 1 });
     i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
     midOps.push({ type: "removed", left: midA[i], right: null, leftNum: start + i + 1, rightNum: null });
     i++;
    } else {
     midOps.push({ type: "added", left: null, right: midB[j], leftNum: null, rightNum: start + j + 1 });
     j++;
    }
   }
   while (i < lenA) {
    midOps.push({ type: "removed", left: midA[i], right: null, leftNum: start + i + 1, rightNum: null });
    i++;
   }
   while (j < lenB) {
    midOps.push({ type: "added", left: null, right: midB[j], leftNum: null, rightNum: start + j + 1 });
    j++;
   }

   // Emparelha pares removed/added consecutivos para destaque inline
   for (let k = 0; k < midOps.length; k++) {
    if (midOps[k].type === "removed" && k + 1 < midOps.length && midOps[k + 1].type === "added") {
     result.push({
      type: "changed",
      left: midOps[k].left,
      right: midOps[k + 1].right,
      leftNum: midOps[k].leftNum,
      rightNum: midOps[k + 1].rightNum
     });
     k++;
    } else {
     result.push(midOps[k]);
    }
   }
  }

  for (let k = 1; k <= m - 1 - endA; k++) {
   result.push({
    type: "same",
    left: linesA[endA + k],
    right: linesB[endB + k],
    leftNum: endA + k + 1,
    rightNum: endB + k + 1
   });
  }

  return result;
 }

 // Destaque de palavras diferentes dentro de uma linha alterada
 function diffWordsInline(strA, strB) {
  const tokA = strA.split(/(\s+)/);
  const tokB = strB.split(/(\s+)/);
  const m = tokA.length;
  const n = tokB.length;

  if (m * n > 25000) {
   return {
    leftHtml: `<span class="word-removed">${escapeHtml(strA)}</span>`,
    rightHtml: `<span class="word-added">${escapeHtml(strB)}</span>`
   };
  }

  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
   for (let j = n - 1; j >= 0; j--) {
    if (tokA[i] === tokB[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
    else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
   }
  }

  let i = 0, j = 0;
  let leftHtml = "";
  let rightHtml = "";

  while (i < m && j < n) {
   if (tokA[i] === tokB[j]) {
    const esc = escapeHtml(tokA[i]);
    leftHtml += esc;
    rightHtml += esc;
    i++; j++;
   } else if (dp[i + 1][j] >= dp[i][j + 1]) {
    leftHtml += `<span class="word-removed">${escapeHtml(tokA[i])}</span>`;
    i++;
   } else {
    rightHtml += `<span class="word-added">${escapeHtml(tokB[j])}</span>`;
    j++;
   }
  }
  while (i < m) {
   leftHtml += `<span class="word-removed">${escapeHtml(tokA[i])}</span>`;
   i++;
  }
  while (j < n) {
   rightHtml += `<span class="word-added">${escapeHtml(tokB[j])}</span>`;
   j++;
  }

  return { leftHtml, rightHtml };
 }

 function runComparison() {
  const rawA = textLeft.value;
  const rawB = textRight.value;

  const linesA = rawA.length === 0 ? [] : rawA.split(/\r\n|\r|\n/);
  const linesB = rawB.length === 0 ? [] : rawB.split(/\r\n|\r|\n/);

  diffLeftCount.textContent = `${linesA.length} ${linesA.length === 1 ? "linha" : "linhas"}`;
  diffRightCount.textContent = `${linesB.length} ${linesB.length === 1 ? "linha" : "linhas"}`;

  const rows = diffLines(linesA, linesB);

  let addedCount = 0;
  let removedCount = 0;
  let sameCount = 0;

  let leftHtml = "";
  let rightHtml = "";

  rows.forEach((row) => {
   if (row.type === "same") {
    sameCount++;
    const esc = escapeHtml(row.left) || " ";
    leftHtml += `<div class="diff-line"><span class="diff-line-num">${row.leftNum}</span><span class="diff-line-content">${esc}</span></div>`;
    rightHtml += `<div class="diff-line"><span class="diff-line-num">${row.rightNum}</span><span class="diff-line-content">${esc}</span></div>`;
   } else if (row.type === "removed") {
    removedCount++;
    leftHtml += `<div class="diff-line removed"><span class="diff-line-num">${row.leftNum}</span><span class="diff-line-content">${escapeHtml(row.left) || " "}</span></div>`;
    rightHtml += `<div class="diff-line empty"><span class="diff-line-num"></span><span class="diff-line-content"> </span></div>`;
   } else if (row.type === "added") {
    addedCount++;
    leftHtml += `<div class="diff-line empty"><span class="diff-line-num"></span><span class="diff-line-content"> </span></div>`;
    rightHtml += `<div class="diff-line added"><span class="diff-line-num">${row.rightNum}</span><span class="diff-line-content">${escapeHtml(row.right) || " "}</span></div>`;
   } else if (row.type === "changed") {
    removedCount++;
    addedCount++;
    const inline = diffWordsInline(row.left, row.right);
    leftHtml += `<div class="diff-line removed"><span class="diff-line-num">${row.leftNum}</span><span class="diff-line-content">${inline.leftHtml || " "}</span></div>`;
    rightHtml += `<div class="diff-line added"><span class="diff-line-num">${row.rightNum}</span><span class="diff-line-content">${inline.rightHtml || " "}</span></div>`;
   }
  });

  diffLeftLines.innerHTML = leftHtml || `<div class="diff-line"><span class="diff-line-content" style="color: var(--text-secondary); padding: 1rem;">Texto vazio.</span></div>`;
  diffRightLines.innerHTML = rightHtml || `<div class="diff-line"><span class="diff-line-content" style="color: var(--text-secondary); padding: 1rem;">Texto vazio.</span></div>`;

  if (addedCount === 0 && removedCount === 0) {
   diffBadges.innerHTML = `
                        <span class="diff-badge identical">
                            <i class="fas fa-check-circle"></i> Os textos são idênticos!
                        </span>
                        <span class="diff-badge same">${sameCount} ${sameCount === 1 ? "linha igual" : "linhas iguais"}</span>
                    `;
  } else {
   diffBadges.innerHTML = `
                        <span class="diff-badge removed">
                            <i class="fas fa-minus"></i> ${removedCount} ${removedCount === 1 ? "remoção" : "remoções"}
                        </span>
                        <span class="diff-badge added">
                            <i class="fas fa-plus"></i> ${addedCount} ${addedCount === 1 ? "adição" : "adições"}
                        </span>
                        <span class="diff-badge same">
                            <i class="fas fa-equals"></i> ${sameCount} ${sameCount === 1 ? "linha idêntica" : "linhas idênticas"}
                        </span>
                    `;
  }

  // Alterna para visualização Diff
  editorSection.classList.add("hidden");
  diffSection.classList.add("active");
  btnBackToEdit.style.display = "inline-flex";
  btnCompare.style.display = "none";
 }

 function showEditMode() {
  diffSection.classList.remove("active");
  editorSection.classList.remove("hidden");
  btnBackToEdit.style.display = "none";
  btnCompare.style.display = "inline-flex";
 }

 // Rolagem sincronizada no modo Diff
 let isSyncingLeft = false;
 let isSyncingRight = false;

 diffLeftLines.addEventListener("scroll", () => {
  if (isSyncingLeft) return;
  isSyncingRight = true;
  diffRightLines.scrollTop = diffLeftLines.scrollTop;
  isSyncingRight = false;
 });

 diffRightLines.addEventListener("scroll", () => {
  if (isSyncingRight) return;
  isSyncingLeft = true;
  diffLeftLines.scrollTop = diffRightLines.scrollTop;
  isSyncingLeft = false;
 });

 btnCompare.addEventListener("click", runComparison);
 btnBackToEdit.addEventListener("click", showEditMode);
 btnEditFromSummary.addEventListener("click", showEditMode);

 // =========================================================
 // Inicialização
 // =========================================================
 initTheme();
 updateAllStats();
})();

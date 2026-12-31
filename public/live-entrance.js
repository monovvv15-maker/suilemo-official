(function () {
  "use strict";
  const root = document.getElementById("suilemo-duality-v10");
  if (!root || document.getElementById("sl-entrance")) return;
  const KEY = "suiremo.live.entrance.dismissed.v1";
  const config = window.SUIREMO_LIVE_RELEASE || {};
  function approvedUrl(c) {
    if (c.state !== "live" || !["completed","iphonePassed","androidPassed","publicUrlVerified","ownerApproved"].every(k => c[k] === true)) return null;
    try {
      const u = new URL(c.publicUrl);
      if (u.protocol !== "https:" || u.username || u.password || !u.hostname.includes(".") ||
          /(^localhost$|\.localhost$|\.local$|\.test$|^127\.|^10\.|^192\.168\.|^169\.254\.|^172\.(1[6-9]|2[0-9]|3[01])\.|^\[)/i.test(u.hostname)) return null;
      return u;
    } catch (_) { return null; }
  }
  const liveUrl = approvedUrl(config);
  let dismissed = false, previousFocus = null, fallback = false;
  try { dismissed = sessionStorage.getItem(KEY) === "1"; } catch (_) {}
  const dialog = document.createElement("dialog");
  dialog.id = "sl-entrance";
  dialog.className = "sl-entrance";
  dialog.setAttribute("aria-labelledby", "sl-title");
  dialog.setAttribute("aria-describedby", "sl-description");
  dialog.innerHTML = `
    <div class="sl-ambient" aria-hidden="true"><i></i><i></i><i></i></div>
    <button type="button" class="sl-close" aria-label="Close" autofocus><span aria-hidden="true">×</span></button>
    <div class="sl-content">
      <p class="sl-slogan" lang="ja">世界を、笑顔に。</p>
      <p class="sl-slogan-en" lang="en">Bringing smiles to the world.</p>
      <div class="sl-lights" aria-hidden="true">
        <div class="sl-stick sl-yellow"><i class="sl-tube"><b></b></i><i class="sl-handle"><b></b></i></div>
        <div class="sl-stick sl-green"><i class="sl-tube"><b></b></i><i class="sl-handle"><b></b></i></div>
        <div class="sl-stick sl-pink"><i class="sl-tube"><b></b></i><i class="sl-handle"><b></b></i></div>
      </div>
      <h1 id="sl-title" class="sl-title"><span>SUIREMO</span><strong>LIVE</strong></h1>
      <div id="sl-description" class="sl-description">
        <p lang="ja">観るMVから、体感するライブへ。</p>
        <p lang="en">Your phone. Your light. Your live show.</p>
      </div>
      <div class="sl-action"></div>
    </div>`;
  document.body.append(dialog);
  const close = dialog.querySelector(".sl-close");
  const action = dialog.querySelector(".sl-action");
  if (liveUrl) {
    const link = document.createElement("a");
    link.className = "sl-start";
    link.href = liveUrl.href;
    link.textContent = "▶ ライブ開始 / START";
    action.append(link);
  } else {
    const status = document.createElement("p");
    status.className = "sl-coming";
    status.textContent = "COMING SOON";
    action.append(status);
  }
  const reopen = document.createElement("button");
  reopen.type = "button";
  reopen.className = "sl-reopen";
  reopen.setAttribute("aria-haspopup", "dialog");
  reopen.setAttribute("aria-controls", dialog.id);
  reopen.innerHTML = '<span class="sl-mini-lights" aria-hidden="true"><i></i><i></i><i></i></span><span class="sl-reopen-name">SUIREMO LIVE</span><span class="sl-reopen-state"></span>';
  const music = root.querySelector("#music");
  if (music) music.before(reopen); else root.append(reopen);
  function locale() {
    const en = root.dataset.siteLang === "en";
    dialog.lang = en ? "en" : "ja";
    close.setAttribute("aria-label", en ? "Close live announcement" : "ライブ告知を閉じる");
    reopen.querySelector(".sl-reopen-state").textContent = liveUrl ? (en ? "START" : "ライブ開始") : "COMING SOON";
    reopen.setAttribute("aria-label", en ? "Open SUIREMO LIVE announcement" : "SUIREMO LIVEの告知を開く");
  }
  locale();
  new MutationObserver(locale).observe(root, {attributes:true,attributeFilter:["data-site-lang"]});
  function saveDismiss() {
    dismissed = true;
    try { sessionStorage.setItem(KEY, "1"); } catch (_) {}
  }
  function finish() {
    saveDismiss();
    if (fallback) { root.inert = false; document.body.classList.remove("sl-fallback-open"); fallback = false; }
    const focus = previousFocus && previousFocus !== document.body && previousFocus.isConnected ? previousFocus : null;
    if (focus) focus.focus({preventScroll:true});
    else if (root.querySelector(".brand")) root.querySelector(".brand").focus({preventScroll:true});
  }
  function open() {
    if (dialog.open || document.querySelector("dialog[open]")) return;
    previousFocus = document.activeElement;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else {
      fallback = true;
      dialog.setAttribute("open", "");
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      root.inert = true;
      document.body.classList.add("sl-fallback-open");
    }
    close.focus({preventScroll:true});
  }
  function dismiss() {
    if (!dialog.open) return;
    if (!fallback) dialog.close();
    else { dialog.removeAttribute("open"); finish(); }
  }
  close.addEventListener("click", dismiss);
  dialog.addEventListener("close", finish);
  dialog.addEventListener("cancel", e => {e.preventDefault();dismiss();});
  dialog.addEventListener("keydown", e => {
    if (fallback && e.key === "Escape") { e.preventDefault(); dismiss(); }
    if (e.key === "Tab") {
      const nodes = [close, ...dialog.querySelectorAll("a[href]")];
      const first = nodes[0], last = nodes[nodes.length-1];
      if (e.shiftKey && document.activeElement === first) {e.preventDefault();last.focus();}
      else if (!e.shiftKey && document.activeElement === last) {e.preventDefault();first.focus();}
    }
  });
  reopen.addEventListener("click", open);
  // Default front page gets its announcement. Direct Dark Side visits are not interrupted.
  if (!dismissed && root.dataset.entryRoute !== "dark") open();
})();

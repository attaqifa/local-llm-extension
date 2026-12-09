const ANSWER_PREVIEW_MS = 30000;

export function createPrivateChat(submit, stop) {
  const form = document.querySelector("#private-composer");
  const input = document.querySelector("#private-input");
  const sendButton = document.querySelector("#private-send");
  const stopButton = document.querySelector("#private-stop");
  const answerSection = document.querySelector("#private-answer");
  const answerButton = document.querySelector("#private-show-answer");
  const preview = document.querySelector("#private-preview");
  const status = document.querySelector("#private-status");
  let hiddenDraft = "";
  let answer = "";
  let notice = "";
  let previewTimer;

  function hideAnswer() {
    clearTimeout(previewTimer);
    preview.hidden = true;
    preview.textContent = "";
    answerButton.setAttribute("aria-expanded", "false");
    answerButton.textContent = "Lihat jawaban";
  }

  function hideDraft() {
    if (hiddenDraft !== null) return;
    hiddenDraft = input.value;
    input.value = "";
  }

  function conceal() {
    hideDraft();
    hideAnswer();
  }

  answerButton.addEventListener("click", () => {
    if (!preview.hidden) {
      hideAnswer();
      return;
    }
    if (!answer || document.hidden || !document.hasFocus()) return;
    preview.textContent = answer;
    preview.hidden = false;
    answerButton.setAttribute("aria-expanded", "true");
    answerButton.textContent = "Tutup jawaban";
    previewTimer = setTimeout(hideAnswer, ANSWER_PREVIEW_MS);
  });

  function showDraft() {
    if (document.activeElement === input && document.hasFocus() && !document.hidden) {
      hideAnswer();
      if (hiddenDraft !== null) {
        input.value = hiddenDraft;
        hiddenDraft = null;
      }
    }
  }

  input.addEventListener("focus", (event) => {
    if (event.relatedTarget) showDraft();
  });
  input.addEventListener("click", showDraft);
  input.addEventListener("beforeinput", showDraft);
  input.addEventListener("compositionstart", showDraft);
  input.addEventListener("blur", hideDraft);
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!event.repeat && !sendButton.disabled) form.requestSubmit(sendButton);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void submit();
  });
  stopButton.addEventListener("click", stop);

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.isComposing) conceal();
  });
  window.addEventListener("blur", conceal);
  window.addEventListener("pagehide", conceal);
  document.addEventListener("visibilitychange", conceal);

  function reset(latest = "", keepDraft = false) {
    conceal();
    if (!keepDraft) hiddenDraft = "";
    answer = latest;
    notice = "";
  }

  function update(busy, checking, ready, needsNewContext) {
    const restoreFocus = !busy && document.activeElement === stopButton;
    input.disabled = busy;
    sendButton.disabled = busy || checking || !ready || needsNewContext;
    sendButton.hidden = busy;
    stopButton.hidden = !busy;
    answerSection.hidden = busy || !answer;
    if (busy) status.textContent = "Menyiapkan jawaban…";
    else if (checking) status.textContent = "Memeriksa Ollama…";
    else if (notice) status.textContent = notice;
    else if (!ready) status.textContent = "Periksa Ollama di Pengaturan.";
    else status.textContent = "";
    if (restoreFocus) (answer ? answerButton : sendButton).focus();
  }

  return {
    reset, update, conceal,
    get draft() { return hiddenDraft ?? input.value; },
    get enabled() { return document.body.hasAttribute("data-private"); },
    finish(text, message, restoredDraft) {
      conceal();
      if (restoredDraft && !hiddenDraft) hiddenDraft = restoredDraft;
      answer = text;
      notice = message;
    },
  };
}

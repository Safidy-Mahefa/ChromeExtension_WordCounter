chrome.storage.local.get(["wordCount", "charCount", "sentenceCount"], (data) => {
    const words     = data.wordCount     || 0;
    const chars     = data.charCount     || 0;
    const sentences = data.sentenceCount || 0;

    const countEl = document.getElementById("count");
    const unitEl  = document.getElementById("unit");
    const statsEl = document.getElementById("stats");
    const emptyEl = document.getElementById("empty");
    const dotEl   = document.getElementById("dot");
    const charsEl = document.getElementById("chars");
    const sentEl  = document.getElementById("sentences");

    if (words > 0) {
        countEl.textContent = words;
        countEl.classList.remove("zero");
        unitEl.textContent  = words > 1 ? "mots" : "mot";
        charsEl.textContent = chars > 0 ? chars.toLocaleString("fr-FR") : "—";
        sentEl.textContent  = sentences > 0 ? sentences : "—";
        dotEl.classList.add("active");
        statsEl.style.display = "flex";
        emptyEl.style.display = "none";
    } else {
        countEl.textContent = "0";
        countEl.classList.add("zero");
        unitEl.textContent  = "mot";
        statsEl.style.display = "none";
        emptyEl.style.display = "block";
    }
});

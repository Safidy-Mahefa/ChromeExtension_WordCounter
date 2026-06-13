(function () {
    "use strict";

    let tooltip   = null;
    let hideTimer = null;
    let fontLoaded = false;

    function ensureFonts() {
        if (fontLoaded) return;
        fontLoaded = true;
        const link = document.createElement("link");
        link.rel  = "stylesheet";
        link.href = "https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400&family=Inter:wght@400;500&display=swap";
        document.head.appendChild(link);
    }

    function countWords(str) {
        return str.trim() === "" ? 0 : str.trim().split(/\s+/).length;
    }

    function countChars(str) {
        return str.replace(/\s/g, "").length;
    }

    function countSentences(str) {
        const m = str.match(/[^.!?…]*[.!?…]+/g);
        return m ? m.length : (str.trim().length > 0 ? 1 : 0);
    }

    function buildTooltip(words, chars, sentences, rect) {
        ensureFonts();

        const W = 148;
        const scrollX = window.scrollX || window.pageXOffset;
        const scrollY = window.scrollY || window.pageYOffset;

        let left = rect.left + scrollX + rect.width / 2 - W / 2;
        let top  = rect.top  + scrollY - 90;

        left = Math.max(8 + scrollX, Math.min(left, scrollX + window.innerWidth - W - 8));
        if (rect.top - 90 < 8) top = rect.bottom + scrollY + 10;

        const el = document.createElement("div");
        el.setAttribute("data-wc-tooltip", "true");
        el.style.cssText = `
            position: absolute !important;
            top: ${top}px !important;
            left: ${left}px !important;
            width: ${W}px !important;
            z-index: 2147483647 !important;
            pointer-events: none !important;
            font-family: 'Inter', system-ui, sans-serif !important;
            -webkit-font-smoothing: antialiased !important;
            box-sizing: border-box !important;
        `;

        const unit = words > 1 ? "mots" : "mot";

        el.innerHTML = `
        <style>
            @keyframes wc-in {
                from { opacity:0; transform:translateY(4px) scale(0.97); }
                to   { opacity:1; transform:translateY(0) scale(1); }
            }
            [data-wc-tooltip] .wc-shell {
                background: #0C0C0C;
                border: 1px solid #1F1F1F;
                border-left: 2px solid #C8A96E;
                border-radius: 2px;
                padding: 10px 11px 10px 12px;
                animation: wc-in 140ms cubic-bezier(0.16, 1, 0.3, 1) both;
            }
            [data-wc-tooltip] .wc-label {
                font-size: 8px !important;
                font-weight: 500 !important;
                letter-spacing: 0.15em !important;
                text-transform: uppercase !important;
                color: #cecece !important;
                margin-bottom: 5px !important;
                display: block !important;
            }
            [data-wc-tooltip] .wc-main {
                display: flex !important;
                align-items: baseline !important;
                gap: 5px !important;
                margin-bottom: 9px !important;
            }
            [data-wc-tooltip] .wc-count {
                font-family: 'DM Mono', 'Courier New', monospace !important;
                font-size: 34px !important;
                font-weight: 300 !important;
                line-height: 1 !important;
                color: #F0EBE0 !important;
                letter-spacing: -0.03em !important;
            }
            [data-wc-tooltip] .wc-unit {
                font-size: 10px !important;
                font-weight: 300 !important;
                color: #cecece !important;
                padding-bottom: 3px !important;
            }
            [data-wc-tooltip] .wc-stats {
                display: flex !important;
                align-items: center !important;
                border-top: 1px solid #181818 !important;
                padding-top: 8px !important;
            }
            [data-wc-tooltip] .wc-stat {
                flex: 1 !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 2px !important;
            }
            [data-wc-tooltip] .wc-stat + .wc-stat {
                border-left: 1px solid #1E1E1E !important;
                padding-left: 9px !important;
            }
            [data-wc-tooltip] .wc-stat-label {
                font-size: 7px !important;
                font-weight: 500 !important;
                letter-spacing: 0.13em !important;
                text-transform: uppercase !important;
                color: #cecece !important;
            }
            [data-wc-tooltip] .wc-stat-val {
                font-family: 'DM Mono', monospace !important;
                font-size: 10px !important;
                color: #cecece !important;
            }
            [data-wc-tooltip] .wc-arrow {
                width: 0 !important;
                height: 0 !important;
                border-left: 5px solid transparent !important;
                border-right: 5px solid transparent !important;
                border-top: 5px solid #1F1F1F !important;
                margin-left: 12px !important;
            }
        </style>
        <div class="wc-shell">
            <span class="wc-label">Sélection</span>
            <div class="wc-main">
                <span class="wc-count">${words}</span>
                <span class="wc-unit">${unit}</span>
            </div>
            <div class="wc-stats">
                <div class="wc-stat">
                    <span class="wc-stat-label">Caractères</span>
                    <span class="wc-stat-val">${chars}</span>
                </div>
                <div class="wc-stat">
                    <span class="wc-stat-label">Phrases</span>
                    <span class="wc-stat-val">${sentences}</span>
                </div>
            </div>
        </div>
        <div class="wc-arrow"></div>
        `;

        return el;
    }

    function removeTooltip() {
        if (tooltip && tooltip.parentNode) {
            tooltip.style.opacity   = "0";
            tooltip.style.transform = "translateY(-3px) scale(0.97)";
            tooltip.style.transition = "opacity 130ms ease, transform 130ms ease";
            setTimeout(() => {
                if (tooltip && tooltip.parentNode) tooltip.parentNode.removeChild(tooltip);
                tooltip = null;
            }, 140);
        } else {
            tooltip = null;
        }
    }

    document.addEventListener("selectionchange", () => {
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
        if (tooltip) { if (tooltip.parentNode) tooltip.parentNode.removeChild(tooltip); tooltip = null; }

        const selection = window.getSelection();
        const text      = selection ? selection.toString() : "";
        if (!text || text.trim() === "") return;

        const words     = countWords(text);
        const chars     = countChars(text);
        const sentences = countSentences(text);
        if (words === 0) return;

        let rect;
        try {
            rect = selection.getRangeAt(0).getBoundingClientRect();
        } catch (e) { return; }

        if (rect.width === 0 && rect.height === 0) return;

        tooltip = buildTooltip(words, chars, sentences, rect);
        document.body.appendChild(tooltip);

        chrome.storage.local.set({ wordCount: words, charCount: chars, sentenceCount: sentences });

        hideTimer = setTimeout(removeTooltip, 5000);
    });

    document.addEventListener("mousedown", (e) => {
        if (tooltip && !tooltip.contains(e.target)) {
            if (hideTimer) clearTimeout(hideTimer);
            removeTooltip();
        }
    }, { capture: true });

})();

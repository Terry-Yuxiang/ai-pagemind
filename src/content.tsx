import Fuse from 'fuse.js';
import Mark from 'mark.js';
import './content.css';

console.log("AI PageMind Content Script Loaded");

let fuseInstance: Fuse<string> | null = null;
// let lastUrl = location.href;

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
    if (request.action === "search") {
        handleSearch(request.query);
        sendResponse({ status: "searching" });
    } else if (request.action === "clear") {
        handleClear();
        sendResponse({ status: "cleared" });
    }
    return true;
});

function getPageText() {
    // Be smart about getting text. innerText of body includes scripts/styles sometimes if not careful, but usually fine.
    // Better to use a TreeWalker? For Fuse index, just extracting words is fine.
    return document.body.innerText;
}

function initFuse() {
    // Always update text content as page might have changed
    const text = getPageText();
    // Extract words: splitting by non-word chars
    const words = Array.from(new Set(text.split(/[\s,.!?;:()\[\]"']+/).filter(w => w.length > 2 && !/^\d+$/.test(w))));

    // Basic cleaning

    fuseInstance = new Fuse(words, {
        includeScore: true,
        threshold: 0.4,
        // ignoreLocation: true is good for 'bag of words' search
        ignoreLocation: true,
        isCaseSensitive: false,
    });
}

function handleSearch(query: string) {
    // Re-init to capture current page state
    initFuse();

    if (!fuseInstance) return;

    // 1. Fuzzy match
    const results = fuseInstance.search(query);

    // Filter results? 
    // Fuse returns matches. 
    // We want to highlight these words on the page.
    const keywords = results.map(r => r.item);

    console.log(`[AI PageMind] Query: "${query}" -> Matches:`, keywords);

    if (keywords.length === 0) {
        console.log("[AI PageMind] No matches found.");
        return;
    }

    const instance = new Mark(document.body);

    // First unmark previous
    instance.unmark({
        done: () => {
            // Mark match terms
            instance.mark(keywords, {
                element: 'mark',
                className: 'ai-pagemind-highlight',
                separateWordSearch: false,
                caseSensitive: false,
                accuracy: 'partially'
            });
        }
    });
}

function handleClear() {
    const instance = new Mark(document.body);
    instance.unmark();
}

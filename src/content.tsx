import Fuse from 'fuse.js';
import Mark from 'mark.js';
import './content.css';

console.log("AI PageMind Content Script Loaded");

let fuseInstance: Fuse<string> | null = null;

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
    if (request.action === "search") {
        console.log("Received search request:", request.query);
        handleSearch(request.query);
        sendResponse({ status: "searching" });
    } else if (request.action === "clear") {
        handleClear();
        sendResponse({ status: "cleared" });
    }
    return true;
});

function getPageText() {
    let text = document.body.innerText;
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach((input: any) => {
        if (input.value) text += ` ${input.value}`;
        if (input.placeholder) text += ` ${input.placeholder}`;
    });
    return text;
}

function initFuse() {
    const text = getPageText();
    // Split by any non-word character (excluding - and _) to capture words better
    const words = Array.from(new Set(
        text.split(/[^a-zA-Z0-9\-_]+/)
            .filter(w => w.length > 1 && !/^\d+$/.test(w))
    ));

    console.log(`[AI PageMind] Indexed ${words.length} unique words.`);

    fuseInstance = new Fuse(words, {
        includeScore: true,
        threshold: 0.4,
        ignoreLocation: true,
        isCaseSensitive: false,
    });
}

function highlightInputs(keywords: string[]) {
    // Clear previous input highlights
    clearInputHighlights();

    const inputs = document.querySelectorAll('input, textarea');
    // Convert keywords to lowercase for case-insensitive comparison
    const lowerKeywords = keywords.map(k => k.toLowerCase());

    inputs.forEach((input: any) => {
        // Skip hidden inputs
        if (input.type === 'hidden' || input.style.display === 'none' || input.style.visibility === 'hidden') return;

        const val = input.value || input.placeholder;
        if (!val) return;

        // Check if input value contains any of the keywords
        const lowerVal = val.toLowerCase();
        // Just check for existence of match to highlight the container
        const hasMatch = lowerKeywords.some(k => lowerVal.includes(k));

        if (hasMatch) {
            input.classList.add('ai-pagemind-input-match');
        }
    });
}

function clearInputHighlights() {
    const inputs = document.querySelectorAll('.ai-pagemind-input-match');
    inputs.forEach(input => {
        input.classList.remove('ai-pagemind-input-match');
    });
}

function handleSearch(query: string) {
    if (!query || query.trim().length === 0) return;

    initFuse();

    if (!fuseInstance) return;

    const results = fuseInstance.search(query);
    let keywords = results.map(r => r.item);

    console.log(`[AI PageMind] Query: "${query}" -> Fuzzy Matches:`, keywords);

    // Fallback: Always include the exact query to ensure direct matches are highlighted
    // even if the fuzzy index missed them or they were filtered out.
    if (!keywords.includes(query)) {
        keywords.push(query);
    }

    // Remove duplicates and very short keywords (unless it's the specific query)
    keywords = [...new Set(keywords)].filter(k => k.length > 1 || k === query);

    if (keywords.length === 0) {
        console.log("[AI PageMind] No keywords to highlight.");
        return;
    }

    // Highlight inputs manually
    highlightInputs(keywords);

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
                accuracy: 'partially',
                done: (count) => {
                    console.log(`[AI PageMind] Highlighted ${count} occurrences.`);
                }
            });
        }
    });
}

function handleClear() {
    const instance = new Mark(document.body);
    instance.unmark();
    clearInputHighlights();
}

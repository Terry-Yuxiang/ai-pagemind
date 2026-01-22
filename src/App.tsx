import { useState } from 'react';

function App() {
  const [query, setQuery] = useState('');

  const handleSearch = async () => {
    if (!query) return;

    // Send message to active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { action: 'search', query });
    }
  };

  const handleClear = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { action: 'clear' });
    }
    setQuery('');
  };

  return (
    <div className="w-80 p-6 bg-slate-900 min-h-[300px] text-white font-sans border border-slate-700">
      <h1 className="text-2xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 font-display tracking-tight">
        AI PageMind
      </h1>

      <div className="flex flex-col gap-4">
        <div className="relative group">
          <input
            type="text"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm placeholder-slate-500 transition-all duration-200"
            placeholder="Fuzzy Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            autoFocus
          />
          <div className="absolute inset-0 rounded-lg bg-cyan-500/20 blur opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleSearch}
            className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium py-2 rounded-lg transition-all shadow-lg shadow-cyan-500/20 active:scale-95 text-sm"
          >
            Search
          </button>
          <button
            onClick={handleClear}
            className="px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2 rounded-lg transition-colors border border-slate-700 text-sm hover:text-white"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-8 pt-4 border-t border-slate-800 text-[10px] text-slate-500 text-center uppercase tracking-widest">
        Intelligent Search
      </div>
    </div>
  );
}

export default App;

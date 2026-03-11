import React, { useState, useEffect } from 'react';
import '../styles/ui.css';
import { Button } from '@/components/ui/button';

interface FontGroup {
  key: string;
  count: number;
}

function App() {
  const [hasFrame, setHasFrame] = useState(false);
  const [frameName, setFrameName] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [groups, setGroups] = useState<FontGroup[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<Set<string>>(new Set());

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data.pluginMessage;
      if (!msg) return;

      if (msg.type === 'selection-change') {
        setHasFrame(msg.hasFrame);
        setFrameName(msg.frameName);
      } else if (msg.type === 'font-groups') {
        const g: FontGroup[] = msg.groups;
        setGroups(g);
        // Select all by default
        setSelectedGroups(new Set(g.map(gr => gr.key)));
      } else if (msg.type === 'status') {
        setStatus(msg.message);
      } else if (msg.type === 'done') {
        setRunning(false);
        setStatus(null);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  const toggleGroup = (key: string) => {
    setSelectedGroups(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const selectAll = () => setSelectedGroups(new Set(groups.map(g => g.key)));
  const deselectAll = () => setSelectedGroups(new Set());

  const totalSelected = groups
    .filter(g => selectedGroups.has(g.key))
    .reduce((sum, g) => sum + g.count, 0);

  const handleClick = () => {
    setRunning(true);
    parent.postMessage({
      pluginMessage: {
        type: 'make-in-all-fonts',
        selectedGroups: Array.from(selectedGroups),
      },
    }, '*');
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="p-3 border-b">
        <p className="text-xs text-muted-foreground">
          {hasFrame
            ? <>Selected: <span className="font-medium text-foreground">{frameName}</span></>
            : 'Select a frame to get started'}
        </p>
      </div>

      {/* Group list */}
      <div className="flex-1 overflow-y-auto p-3">
        {groups.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">Loading fonts...</p>
        ) : (
          <>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">{groups.length} groups</span>
              <div className="flex gap-2">
                <button onClick={selectAll} className="text-xs text-primary hover:underline">All</button>
                <button onClick={deselectAll} className="text-xs text-primary hover:underline">None</button>
              </div>
            </div>
            <div className="flex flex-col gap-0.5">
              {groups.map(g => (
                <label
                  key={g.key}
                  className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-accent cursor-pointer text-xs"
                >
                  <input
                    type="checkbox"
                    checked={selectedGroups.has(g.key)}
                    onChange={() => toggleGroup(g.key)}
                    className="rounded"
                  />
                  <span className="flex-1 truncate">{g.key}</span>
                  <span className="text-muted-foreground tabular-nums">{g.count}</span>
                </label>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t flex flex-col gap-2">
        {status && (
          <p className="text-xs text-muted-foreground animate-pulse">{status}</p>
        )}
        <Button onClick={handleClick} disabled={!hasFrame || running || selectedGroups.size === 0} className="w-full">
          {running ? 'Working...' : `Make In All Fonts (${totalSelected})`}
        </Button>
      </div>
    </div>
  );
}

export default App;

import { useEffect, useState } from 'react';
import { Bookmark, ExternalLink, Plus, StickyNote, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface NotesBookmarksPageProps {
  onNavigate: (route: string) => void;
  onProgressChanged: () => void;
}

export function NotesBookmarksPage({ onNavigate, onProgressChanged }: NotesBookmarksPageProps) {
  const [notes, setNotes] = useState<any[]>([]);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [dayNumber, setDayNumber] = useState(1);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const load = async () => {
    const [nRes, bRes] = await Promise.all([apiFetch('/api/notes'), apiFetch('/api/bookmarks')]);
    setNotes(nRes.notes);
    setBookmarks(bRes.bookmarks);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    if (editingId) {
      await apiFetch(`/api/notes/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify({ title, content }),
      });
    } else {
      await apiFetch('/api/notes', {
        method: 'POST',
        body: JSON.stringify({ dayNumber, title, content }),
      });
    }
    setTitle('');
    setContent('');
    setEditingId(null);
    await load();
    onProgressChanged();
  };

  const handleDeleteNote = async (id: number) => {
    await apiFetch(`/api/notes/${id}`, { method: 'DELETE' });
    await load();
    onProgressChanged();
  };

  const handleRemoveBookmark = async (b: any) => {
    await apiFetch('/api/bookmarks/toggle', {
      method: 'POST',
      body: JSON.stringify({ itemType: b.item_type, itemId: b.item_id, title: b.title }),
    });
    await load();
    onProgressChanged();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Notes Column */}
      <div className="lg:col-span-2 space-y-5">
        <div className="surface rounded-2xl p-5 space-y-4">
          <h1 className="text-lg font-bold flex items-center gap-2">
            <StickyNote className="w-5 h-5 text-cyan-500" /> Personal Learning Notes (SQLite)
          </h1>
          <form onSubmit={handleSave} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title..."
                className="sm:col-span-2 px-3 py-2 rounded-lg surface-elevated text-xs outline-none"
              />
              <select
                value={dayNumber}
                onChange={(e) => setDayNumber(Number(e.target.value))}
                disabled={Boolean(editingId)}
                className="px-3 py-2 rounded-lg surface-elevated text-xs outline-none"
              >
                {Array.from({ length: 15 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    Day {d}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              placeholder="Write summaries, CLI gotchas, commands, or troubleshooting tips..."
              className="w-full p-3 rounded-lg surface-elevated text-xs outline-none font-mono"
            />
            <div className="flex justify-end gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle('');
                    setContent('');
                  }}
                  className="px-3 py-1.5 text-xs text-muted"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> {editingId ? 'Update Note' : 'Save Note'}
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-3">
          {notes.length === 0 && (
            <div className="surface rounded-xl p-6 text-center text-xs text-muted">
              No notes saved yet. Add takeaways as you progress through each day!
            </div>
          )}
          {notes.map((n) => (
            <div key={n.id} className="surface rounded-xl p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] text-cyan-600 dark:text-cyan-400 uppercase">
                    Day {n.day_number} · {String(n.updated_at).slice(0, 10)}
                  </span>
                  <h3 className="text-sm font-semibold">{n.title}</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setEditingId(n.id);
                      setDayNumber(n.day_number);
                      setTitle(n.title);
                      setContent(n.content);
                    }}
                    className="px-2 py-1 rounded surface-elevated text-[11px]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteNote(n.id)}
                    className="p-1.5 rounded text-rose-500 hover:bg-rose-500/10"
                    title="Delete note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <pre className="text-xs text-secondary whitespace-pre-wrap font-sans leading-relaxed m-0">
                {n.content}
              </pre>
            </div>
          ))}
        </div>
      </div>

      {/* Bookmarks Column */}
      <div className="space-y-4">
        <div className="surface rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-amber-500" /> Saved Bookmarks ({bookmarks.length})
          </h2>
          {bookmarks.length === 0 ? (
            <p className="text-xs text-muted">
              Click the bookmark icon on any lesson to pin it here for quick revision.
            </p>
          ) : (
            <div className="space-y-2">
              {bookmarks.map((b) => (
                <div key={b.id} className="p-3 rounded-lg surface-elevated text-xs flex items-start justify-between gap-2">
                  <button
                    onClick={() =>
                      b.item_type === 'lesson' && b.day_number
                        ? onNavigate(`day:${b.day_number}:lesson:${b.item_id}`)
                        : onNavigate(`day:${b.day_number || 1}:overview`)
                    }
                    className="text-left hover:text-cyan-500 font-medium flex-1"
                  >
                    <div>{b.title}</div>
                    <div className="text-[10px] font-mono text-muted uppercase mt-0.5 flex items-center gap-1">
                      {b.item_type} <ExternalLink className="w-2.5 h-2.5" />
                    </div>
                  </button>
                  <button
                    onClick={() => handleRemoveBookmark(b)}
                    className="p-1 text-muted hover:text-rose-500"
                    title="Remove bookmark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

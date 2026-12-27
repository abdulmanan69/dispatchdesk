import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { StickyNote } from 'lucide-react';
import { api } from '../../lib/api.js';
import { errorToast } from '../../lib/hooks.js';
import { relative } from '../../lib/format.js';
import { useToast } from '../Toast.jsx';
import { cx } from '../ui.jsx';

/**
 * The newest note of a carrier, in the list, with a box to add one without opening the profile.
 * Enter saves, Shift+Enter makes a new line, Escape cancels. Clicks never open the row underneath.
 */
export default function NoteCell({ carrier }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const note = carrier.lastNote;

  const save = async () => {
    const body = text.trim();
    if (!body) { setEditing(false); return; }
    if (saving) return;
    setSaving(true);
    try {
      await api.post(`/api/carriers/${carrier.id}/notes`, { body });
      setText('');
      setEditing(false);
      qc.invalidateQueries({ queryKey: ['carriers'] });
      qc.invalidateQueries({ queryKey: ['carrier', carrier.id] });
    } catch (err) { errorToast(toast, err); } finally { setSaving(false); }
  };

  return (
    <div className="w-56" onClick={(e) => e.stopPropagation()}>
      {note && !editing && (
        <p className="line-clamp-2 whitespace-pre-line text-[12.5px] text-fg-2" title={note.body}>{note.body}</p>
      )}
      {editing ? (
        <textarea autoFocus rows={2} value={text} disabled={saving} aria-label={`Note on ${carrier.companyName}`} placeholder="Write a note, then press Enter"
          onChange={(e) => setText(e.target.value)} onBlur={save}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save(); }
            if (e.key === 'Escape') { setText(''); setEditing(false); }
          }}
          className="w-full resize-none rounded-md border border-line-strong bg-surface px-2 py-1.5 text-[12.5px] placeholder:text-muted focus:border-brand-500 focus:outline-none" />
      ) : (
        <button type="button" onClick={() => setEditing(true)}
          className={cx('inline-flex items-center gap-1 text-xs text-muted transition-ui hover:text-fg', note && 'mt-1')}>
          <StickyNote className="size-3.5" aria-hidden />
          {note ? `${relative(note.createdAt)}${carrier.noteCount > 1 ? ` · ${carrier.noteCount} notes` : ''} · Add` : 'Add a note'}
        </button>
      )}
    </div>
  );
}

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Copy, ExternalLink, KeyRound, Plus } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApiMutation } from '../../lib/hooks.js';
import { date } from '../../lib/format.js';
import { useConfirm } from '../Modal.jsx';
import { useToast } from '../Toast.jsx';
import { Badge, Button, Card, EmptyState, Field, Input, QueryState } from '../ui.jsx';

const STATUS = (p) => (p.status === 'archived' ? ['Archived', 'gray'] : p.live ? ['Live', 'green'] : p.scheduled ? ['Scheduled', 'blue'] : ['Draft', 'amber']);

function Posts() {
  const q = useQuery({ queryKey: ['blog-admin', 'posts'], queryFn: () => api.get('/api/blog-admin/posts') });
  return (
    <Card title="Posts" actions={<Button size="sm" variant="secondary" icon={ExternalLink} href="/blog" target="_blank" rel="noopener">Open the blog</Button>}>
      <QueryState query={q} isEmpty={(d) => !d.items.length} empty={<EmptyState title="No posts yet">Posts written through the blog API appear here.</EmptyState>}>
        {(d) => (
          <ul className="divide-y divide-line">
            {d.items.map((p) => {
              const [label, color] = STATUS(p);
              return (
                <li key={p.slug} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                  <div className="min-w-0 flex-1">
                    <a href={`/blog/${p.slug}`} target="_blank" rel="noopener" className="font-medium text-fg hover:underline">{p.title}</a>
                    <p className="truncate font-mono text-xs text-muted">/blog/{p.slug}</p>
                  </div>
                  <Badge color={color}>{label}</Badge>
                  <span className="w-28 text-right text-xs tabular-nums text-fg-2">{date(`${p.datePublished}T12:00:00Z`)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </QueryState>
    </Card>
  );
}

function Keys() {
  const toast = useToast();
  const confirm = useConfirm();
  const [name, setName] = useState('');
  const [fresh, setFresh] = useState(null);
  const q = useQuery({ queryKey: ['blog-admin', 'keys'], queryFn: () => api.get('/api/blog-admin/keys') });
  const create = useApiMutation((n) => api.post('/api/blog-admin/keys', { name: n }), {
    invalidate: [['blog-admin', 'keys']],
    onSuccess: (data) => { setFresh(data.key); setName(''); },
  });
  const revoke = useApiMutation((id) => api.delete(`/api/blog-admin/keys/${id}`), { invalidate: [['blog-admin', 'keys']], success: 'Key revoked' });
  const copy = async () => {
    try { await navigator.clipboard.writeText(fresh); toast.success('Key copied'); } catch { toast.error('Copy failed. Select the key and copy it.'); }
  };
  return (
    <Card title="Blog API keys">
      <p className="text-sm text-fg-2">
        A key lets a program or an assistant write, schedule and publish posts through the blog API at <code className="font-mono text-[13px]">/api/blog-admin/posts</code>. It reaches nothing else in DispatchDesk. Treat it like a password: anyone with it can publish on your blog.
      </p>
      {fresh && (
        <div className="mt-4 rounded-xl border border-c-amber/40 bg-c-amber-soft p-4" role="status">
          <p className="text-sm font-medium text-fg">Copy this key now. It is shown only once.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 break-all rounded-lg bg-surface px-3 py-2 font-mono text-[13px] text-fg">{fresh}</code>
            <Button size="sm" variant="secondary" icon={Copy} onClick={copy}>Copy</Button>
            <Button size="sm" variant="ghost" onClick={() => setFresh(null)}>Done</Button>
          </div>
        </div>
      )}
      <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) create.mutate(name.trim()); }}>
        <Field label="New key name" className="min-w-[220px] flex-1"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="For example: Content assistant" maxLength={80} /></Field>
        <Button type="submit" icon={Plus} loading={create.isPending} disabled={!name.trim()}>Create key</Button>
      </form>
      <div className="mt-4">
        <QueryState query={q} isEmpty={(d) => !d.items.length} empty={<p className="text-sm text-muted">No keys yet.</p>}>
          {(d) => (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {d.items.map((k) => (
                <li key={k.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <KeyRound className="size-4 text-muted" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-fg">{k.name}</p>
                    <p className="font-mono text-xs text-muted">{k.prefix}… · created {date(k.createdAt)}{k.lastUsedAt ? ` · last used ${date(k.lastUsedAt)}` : ' · never used'}</p>
                  </div>
                  {k.active ? (
                    <Button size="sm" variant="ghost" className="text-red-600" onClick={async () => {
                      if (await confirm({ title: `Revoke "${k.name}"?`, message: 'Programs using this key stop working right away. This cannot be undone; you can create a new key.', confirmLabel: 'Revoke key' })) revoke.mutate(k.id);
                    }}>Revoke</Button>
                  ) : <Badge color="gray">Revoked</Badge>}
                </li>
              ))}
            </ul>
          )}
        </QueryState>
      </div>
    </Card>
  );
}

/** Admin → Blog: the posts and the keys for the blog API (docs/BLOG_API.md). */
export default function AdminBlog() {
  return (
    <div className="space-y-4">
      <Posts />
      <Keys />
    </div>
  );
}

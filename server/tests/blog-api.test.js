import request from 'supertest';
import { describe, it, expect, beforeAll } from 'vitest';
import { app, registerUser, createAdmin, prisma } from './helpers.js';
import { syncRepoPosts, refreshBlog, resolveBlog, allPosts } from '../src/lib/blog.js';

const BODY = [
  'Every desk has a list. Fewer have a system that calls the list back on time.',
  '',
  '## Why the second call matters',
  '',
  'Most carriers say yes on a later touch. Set the [sequence](/features/sequences) once and let the [follow-ups](/features/follow-ups) bring the next call back.',
  '',
  '- Call on day one',
  '- Email on day three',
].join('\n');
const POST = {
  title: 'A test post about follow-up calls',
  metaDescription: 'A test post that checks the blog API: create, read, update, publish, schedule, rename, archive and restore, with covers and keys too.',
  excerpt: 'A short test post for the blog API, about calling carriers back on time.',
  body: BODY,
  category: 'sales-and-follow-up',
  tags: ['follow-up', 'testing'],
  features: ['sequences', 'follow-ups'],
  imageAlt: 'A calendar with three follow-up calls marked',
};
const bearer = (key) => ({ Authorization: `Bearer ${key}` });
// 1x1 images: smallest valid JPEG and WebP headers the API checks for.
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xd9]).toString('base64');
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.from([26, 0, 0, 0]), Buffer.from('WEBPVP8L'), Buffer.from([13, 0, 0, 0, 0x2f, 0, 0, 0, 0x10, 0x07, 0x10, 0x11, 0x11, 0x88, 0x88, 0xfe, 0x07, 0])]).toString('base64');

describe('blog API', () => {
  let admin;
  let key;

  beforeAll(async () => {
    admin = await createAdmin();
    const res = await admin.agent.post('/api/blog-admin/keys').send({ name: 'Test writer' });
    expect(res.status).toBe(201);
    key = res.body.key;
    expect(key).toMatch(/^ddb_/);
    expect((await prisma.blogApiKey.findUnique({ where: { id: res.body.item.id } })).keyHash).not.toContain(key);
  });

  it('refuses anonymous callers, other users, personal tokens and revoked keys', async () => {
    expect((await request(app).get('/api/blog-admin/posts')).status).toBe(401);
    expect((await request(app).get('/api/blog-admin/posts').set(bearer('ddb_wrong'))).status).toBe(401);
    const user = await registerUser();
    expect((await user.agent.get('/api/blog-admin/posts')).status).toBe(401);
    const tok = await user.agent.post('/api/tokens').send({ name: 'ext' });
    expect((await request(app).get('/api/blog-admin/posts').set(bearer(tok.body.token))).status).toBe(401);
    // A blog key cannot manage keys or reach anything else in the app.
    expect((await request(app).get('/api/blog-admin/keys').set(bearer(key))).status).toBe(403);
    expect((await request(app).post('/api/blog-admin/keys').set(bearer(key)).send({ name: 'x' })).status).toBe(403);
    expect((await request(app).get('/api/carriers').set(bearer(key))).status).toBe(401);
    expect((await request(app).get('/api/admin/users').set(bearer(key))).status).toBe(401);
    const spare = await admin.agent.post('/api/blog-admin/keys').send({ name: 'Spare' });
    expect((await admin.agent.delete(`/api/blog-admin/keys/${spare.body.item.id}`)).status).toBe(200);
    expect((await request(app).get('/api/blog-admin/posts').set(bearer(spare.body.key))).status).toBe(401);
  });

  it('creates a draft, previews, publishes, renames with a redirect, archives and restores', async () => {
    const meta = await request(app).get('/api/blog-admin/meta').set(bearer(key));
    expect(meta.body.categories.map((c) => c.slug)).toContain('sales-and-follow-up');

    const preview = await request(app).post('/api/blog-admin/preview').set(bearer(key)).send(POST);
    expect(preview.body.problems).toEqual([]);
    expect(preview.body.html).toContain('<h2 id="why-the-second-call-matters">');

    const bad = await request(app).post('/api/blog-admin/posts').set(bearer(key)).send({ ...POST, category: 'nope' });
    expect(bad.status).toBe(400);
    const h1 = await request(app).post('/api/blog-admin/posts').set(bearer(key)).send({ ...POST, body: `# Big title\n\n${BODY}` });
    expect(h1.status).toBe(400);

    // No CSRF header and no cookies: the key alone is enough.
    const created = await request(app).post('/api/blog-admin/posts').set(bearer(key)).send(POST);
    expect(created.status).toBe(201);
    const slug = created.body.post.slug;
    expect(slug).toBe('a-test-post-about-follow-up-calls');
    expect(created.body.post.status).toBe('draft');
    expect(created.body.post.live).toBe(false);
    expect((await request(app).post('/api/blog-admin/posts').set(bearer(key)).send(POST)).status).toBe(409);

    await refreshBlog(prisma);
    expect(resolveBlog(`/blog/${slug}`).meta.noindex).toBe(true);

    const pub = await request(app).post(`/api/blog-admin/posts/${slug}/publish`).set(bearer(key)).send({});
    expect(pub.status).toBe(200);
    expect(pub.body.post.live).toBe(true);
    await refreshBlog(prisma);
    expect(resolveBlog(`/blog/${slug}`).meta.noindex).toBe(false);
    expect(resolveBlog('/blog').html).toContain(`/blog/${slug}"`);

    const later = await request(app).post(`/api/blog-admin/posts/${slug}/publish`).set(bearer(key)).send({ date: '2099-01-01' });
    expect(later.body.post.scheduled).toBe(true);

    const renamed = await request(app).patch(`/api/blog-admin/posts/${slug}`).set(bearer(key)).send({ slug: 'follow-up-calls-test', datePublished: '2026-01-05' });
    expect(renamed.status).toBe(200);
    expect(renamed.body.post.slug).toBe('follow-up-calls-test');
    await refreshBlog(prisma);
    expect(resolveBlog(`/blog/${slug}`)).toEqual({ status: 301, redirect: '/blog/follow-up-calls-test' });

    const edited = await request(app).patch('/api/blog-admin/posts/follow-up-calls-test').set(bearer(key)).send({ excerpt: 'An edited excerpt for the blog API test post, still about follow-up.' });
    expect(edited.body.post.dateModified >= '2026-01-05').toBe(true);

    expect((await request(app).delete('/api/blog-admin/posts/follow-up-calls-test').set(bearer(key))).status).toBe(200);
    await refreshBlog(prisma);
    expect(resolveBlog('/blog/follow-up-calls-test').status).toBe(404);
    expect((await request(app).get('/api/blog-admin/posts?status=archived').set(bearer(key))).body.items.map((p) => p.slug)).toContain('follow-up-calls-test');
    const restored = await request(app).post('/api/blog-admin/posts/follow-up-calls-test/restore').set(bearer(key));
    expect(restored.body.post.status).toBe('draft');
  });

  it('stores covers and serves them with a versioned URL', async () => {
    const created = await request(app).post('/api/blog-admin/posts').set(bearer(key)).send({ ...POST, title: 'A test post with a cover image', slug: 'cover-test-post' });
    expect(created.body.post.coverImage).toContain('/img/blog/category-sales-and-follow-up.webp');
    expect((await request(app).put('/api/blog-admin/posts/cover-test-post/cover').set(bearer(key)).send({ jpeg: WEBP })).status).toBe(400);
    const up = await request(app).put('/api/blog-admin/posts/cover-test-post/cover').set(bearer(key)).send({ jpeg: JPEG, webp: WEBP });
    expect(up.status).toBe(200);
    expect(up.body.post.coverImage).toMatch(/\/img\/blog-u\/cover-test-post-1\.webp$/);
    expect(up.body.post.ogImage).toMatch(/\/img\/blog-u\/cover-test-post-1\.jpg$/);
    const img = await request(app).get('/img/blog-u/cover-test-post-1.jpg');
    expect(img.status).toBe(200);
    expect(img.headers['content-type']).toBe('image/jpeg');
    expect((await request(app).get('/img/blog-u/cover-test-post-9.jpg')).status).toBe(404);
  });

  it('administrators can use the API with their session; repo files are imported once and follow their file', async () => {
    expect((await admin.agent.get('/api/blog-admin/posts')).status).toBe(200);
    await syncRepoPosts(prisma);
    const row = await prisma.blogPost.findUnique({ where: { slug: 'carrier-follow-up-system' } });
    expect(row.source).toBe('repo');
    // Changed through the API: the repo file no longer overwrites it.
    await request(app).patch('/api/blog-admin/posts/carrier-follow-up-system').set(bearer(key)).send({ imageAlt: 'Edited through the API' });
    await prisma.blogPost.update({ where: { slug: 'carrier-follow-up-system' }, data: { repoHash: 'stale' } });
    await syncRepoPosts(prisma);
    expect((await prisma.blogPost.findUnique({ where: { slug: 'carrier-follow-up-system' } })).imageAlt).toBe('Edited through the API');
    await refreshBlog(prisma);
    expect(allPosts().some((p) => p.slug === 'carrier-follow-up-system')).toBe(true);
  });
});

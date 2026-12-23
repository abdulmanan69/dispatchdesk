// Demo COPY only (batch 13): moves the fictional community posts and comments forward so the newest is about two hours old.
const [db] = process.argv.slice(2);
if (!db || !/demo[\\/]b13[\\/]demo\.db$/.test(db)) { console.error('only the b13 copy'); process.exit(1); }
process.env.DATABASE_URL = 'file:' + db; process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const posts = await prisma.communityPost.findMany({ orderBy: { createdAt: 'desc' } });
const delta = Date.now() - 2 * 3600e3 - posts[0].createdAt.getTime();
for (const p of posts) { const d = new Date(p.createdAt.getTime() + delta); await prisma.communityPost.update({ where: { id: p.id }, data: { createdAt: d, updatedAt: d } }); }
for (const c of await prisma.communityComment.findMany()) { const d = new Date(Math.min(Date.now() - 20 * 60e3, c.createdAt.getTime() + delta)); await prisma.communityComment.update({ where: { id: c.id }, data: { createdAt: d, updatedAt: d } }); }
const cs = await prisma.communityComment.findMany({ include: { author: { select: { name: true } }, post: { select: { title: true } } }, orderBy: { createdAt: 'asc' } });
for (const c of cs) console.log(c.post.title.slice(0, 30), '|', c.author.name, '|', c.parentId ? 'reply' : 'root', '|', c.body.slice(0, 90));
console.log(delta / 864e5, 'days');
process.exit(0);

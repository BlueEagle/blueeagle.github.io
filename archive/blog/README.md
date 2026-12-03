# Archived blog

The blog was taken off ballou.rocks in December 2026. Nothing in this folder is built or deployed.

- `posts.json` — every post (`slug`, `title`, `date`, `author`, `tags`, `body`, optional `cover`)
- `blog.js` — helpers that sorted and formatted the posts (was `src/resources/blog.js`)
- `BlogPage.jsx`, `BlogPost.jsx` — the list section and the post page (were in `src/components/`)
- `blog.css` — their styles (were in `src/index.css`)
- `build-rss.cjs` — generated `public/rss.xml` (was `scripts/build-rss.cjs`)

## Bringing it back
1. Move the files back to the paths above, and paste `blog.css` back into `src/index.css`.
2. In `package.json`, restore `"rss": "node scripts/build-rss.cjs"`, `"predev": "npm run rss"` and `"prebuild": "npm run rss"`; add `/public/rss.xml` back to `.gitignore`.
3. Restore the `#/blog/<slug>` route and the `<BlogPage>` section in `App.jsx`, the Blog link in `NavBar.jsx`, the RSS links in `Footer.jsx` and `index.html`, and (optionally) the "Read the blog" button in `Bio.jsx`.

`git log -- archive/blog` finds the commit that removed it; reverting that commit does all of the above.

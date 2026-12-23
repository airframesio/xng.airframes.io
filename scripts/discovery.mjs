// Shared, vendored Airframes static discovery contract. No per-request rendering.
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { Resvg } from '@resvg/resvg-js';

const read = (p) => readFile(p, 'utf8');
const site = JSON.parse(await read('data/discovery.json'));
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const hash = (b) => createHash('sha256').update(b).digest('hex').slice(0, 12);
const canonical = (path) => site.origin + (site.trailingSlash && path !== '/' ? `${path}/` : path);
const file = (path) => path === '/' ? 'out/index.html' : site.trailingSlash ? `out${path}/index.html` : `out${path}.html`;
const unique = (xs) => new Set(xs).size === xs.length;
const paths = Object.keys(site.pages);
assert.ok(paths.includes('/') && paths.every(p=>/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(p)), 'invalid canonical path');
assert.ok(unique(paths.map(p=>site.pages[p].title)), 'duplicate titles');
assert.ok(unique(paths.map(p=>site.pages[p].description)), 'duplicate descriptions');
const write = async (name, value) => { await mkdir(dirname(name), { recursive:true }); await writeFile(name,value); };
function wrap(text,max) {
 const lines=[]; for(const word of text.split(' ')) { const last=lines.at(-1); if(last && (last+' '+word).length<=max)lines[lines.length-1]+=' '+word;else lines.push(word); } return lines;
}
async function dataUri(path) { return `data:image/${path.endsWith('.jpg')?'jpeg':'png'};base64,${(await readFile('public/'+path)).toString('base64')}`; }
const font={defaultFontFamily:process.platform==='darwin'?'Arial':'DejaVu Sans',loadSystemFonts:true};
function fitLines(lines, preferred, maxWidth, weight=400){
 const bounds = (line, size) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="200"><text x="10" y="100" font-size="${size}" font-weight="${weight}">${esc(line)}</text></svg>`,{font}).getBBox();
 let size=preferred;
 while(lines.some(line=>{const bbox=bounds(line,size); assert.ok(bbox,'Missing text glyphs'); return bbox.x+bbox.width-10>maxWidth;}))size--;
 assert.ok(size>=20,'Card text cannot fit legibly');
 return size;
}
async function card(page) {
 const copy=wrap(page.headline,25); assert.ok(copy.length<=3,'card headline too long: '+page.headline);
 const logo=await dataUri(site.icon); const visual=page.visual?await dataUri(page.visual):null;
 const subtitle=wrap(page.deck,43); assert.ok(subtitle.length<=2,'card subtitle too long');
 const headlineSize=fitLines(copy,53,620,700); const subtitleSize=fitLines(subtitle,25,620);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
 <defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#0a1019"/><stop offset="1" stop-color="#172a3b"/></linearGradient><pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#485a6e" opacity=".22"/></pattern><clipPath id="preview"><rect x="718" y="42" width="440" height="546" rx="22"/></clipPath></defs>
 <rect width="1200" height="630" fill="url(#bg)"/><rect x="718" y="42" width="440" height="546" rx="22" fill="#182536"/><rect x="718" y="42" width="440" height="546" rx="22" fill="url(#grid)"/>
 ${visual?`<image x="718" y="42" width="440" height="546" preserveAspectRatio="xMidYMid meet" clip-path="url(#preview)" xlink:href="${visual}"/>`:`<g stroke="${site.accent}" fill="none" stroke-width="3" opacity=".8"><path d="M762 323 L790 323 807 275 831 362 855 205 879 395 903 296 928 323 952 323 978 256 1004 353 1028 305 1050 323 1116 323"/><circle cx="938" cy="322" r="142" opacity=".24"/><circle cx="938" cy="322" r="98" opacity=".24"/><circle cx="938" cy="322" r="176" opacity=".18"/></g>`}
 <image x="54" y="50" width="62" height="62" preserveAspectRatio="xMidYMid meet" xlink:href="${logo}"/><text x="132" y="91" fill="#f4f7fa" font-size="31" font-weight="700">${esc(site.name)}</text>
 <text x="56" y="166" fill="${site.accent}" font-size="23" font-weight="700">${esc(page.kind.toUpperCase())}</text>
 ${copy.map((line,i)=>`<text x="56" y="${236+i*58}" fill="#f4f7fa" font-size="${headlineSize}" font-weight="700">${esc(line)}</text>`).join('')}
 ${subtitle.map((line,i)=>`<text x="56" y="${257+copy.length*58+i*31}" fill="#c0cbd8" font-size="${subtitleSize}">${esc(line)}</text>`).join('')}
 <path d="M56 548H120" stroke="${site.accent}" stroke-width="4"/><text x="56" y="583" fill="#a9bac9" font-size="23">${esc(new URL(site.origin).host)}</text></svg>`;
 return new Resvg(svg,{font}).render().asPng();
}
async function generate() {
 await rm('public/og',{recursive:true,force:true}); const manifest={};
 for(const path of paths) {
  const p=site.pages[path]; const png=await card(p); const image=`/og/${path==='/'?'home':path.slice(1).replaceAll('/','-')}-${hash(png)}.png`;
  await write('public'+image,png); manifest[path]= {...p, canonical:canonical(path), image:site.origin+image};
 }
 assert.ok(unique(Object.values(manifest).map(p=>p.image)));
 await write('lib/discovery-generated.json',JSON.stringify({site:{name:site.name,origin:site.origin,productType:site.productType,source:site.source,operatingSystem:site.operatingSystem},pages:manifest},null,2)+'\n');
 await write('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(p=>`  <url><loc>${esc(canonical(p))}</loc></url>`).join('\n')+'\n</urlset>\n');
 await write('public/robots.txt',`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /auth/\nSitemap: ${site.origin}/sitemap.xml\n`);
 await write('public/llms.txt',`# ${site.name}\n\n> ${site.pages['/'].description}\n\n## Public resources\n\n${paths.map(p=>`- [${site.pages[p].headline}](${canonical(p)}): ${site.pages[p].description}`).join('\n')}\n\n- [Project source and releases](${site.source})\n`);
 console.log(`Generated ${paths.length} route-specific social cards and discovery files for ${site.name}`);
}
const decode=(v)=>v?.replace(/&(?:amp|lt|gt|quot|#39|#x27|#x2F|#\d+);/gi,e=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'",'&#x27;':"'",'&#x2f;':'/'})[e.toLowerCase()]??String.fromCodePoint(Number(e.slice(2,-1))));
const attr=(tag,name)=>tag.match(new RegExp(`\\b${name}="([^"]*)"`,'i'))?.[1];
async function walk(dir) { const all=[]; for(const d of await readdir(dir,{withFileTypes:true})) {const p=join(dir,d.name);if(d.isDirectory()) {if(!['_next','og'].includes(d.name))all.push(...await walk(p));} else if(p.endsWith('.html'))all.push(p);}return all; }
async function verify(){
 const generated=JSON.parse(await read('lib/discovery-generated.json')).pages;
 const sitemap=await read('out/sitemap.xml');const robots=await read('out/robots.txt');const llms=await read('out/llms.txt');
 assert.equal((sitemap.match(/<loc>/g)||[]).length,paths.length);assert.ok(robots.includes(`Sitemap: ${site.origin}/sitemap.xml`));
 const hashes=[];
 const actual=(await walk('out')).map(p=>p.replaceAll('\\','/')).filter(p=>!/(?:^|\/)(?:404|500)(?:\/index)?\.html$/.test(p));
 assert.deepEqual(actual.sort(),paths.map(file).sort(),'Unregistered public export route');
 for(const path of paths){const p=generated[path];const html=await read(file(path));const head=html.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1];assert.ok(head,path+' missing head');
  const meta=(key)=>[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]).filter(t=>[attr(t,'name'),attr(t,'property')].includes(key));
  const one=(key,expected)=>{const tags=meta(key);assert.equal(tags.length,1,`${path} ${key} count`);if(expected)assert.equal(decode(attr(tags[0],'content')),expected,path+' '+key);};
  assert.equal((head.match(/<title\b[^>]*>/gi)||[]).length,1,path+' title');assert.equal(decode(head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]),p.title,path+' title value');one('description',p.description);one('og:title',p.title);one('og:description',p.description);one('twitter:title',p.title);one('twitter:description',p.description);one('og:url',p.canonical);one('og:image',p.image);one('twitter:image',p.image);one('twitter:card','summary_large_image');one('robots','index,follow,max-image-preview:large');
  const links=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]).filter(t=>attr(t,'rel')==='canonical');assert.equal(links.length,1,path+' canonical count');assert.equal(attr(links[0],'href'),p.canonical);
  const json=head.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);assert.ok(json,path+' missing schema');const graph=JSON.parse(json[1])['@graph'];assert.ok(Array.isArray(graph));assert.ok(graph.some(n=>n['@type']==='WebPage'&&n.url===p.canonical));for(const type of ['Organization','WebSite',site.productType])assert.ok(graph.some(n=>n['@type']===type),path+' missing '+type);
  assert.ok(/<h1\b/i.test(html),path+' missing prerendered H1');assert.ok(sitemap.includes(`<loc>${p.canonical}</loc>`)&&llms.includes(p.canonical));
  const png=await readFile(join('out',new URL(p.image).pathname));assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);assert.ok(p.image.endsWith(`-${hash(png)}.png`));hashes.push(hash(png));
 }
 assert.ok(unique(hashes),'Duplicate social images');console.log(`Verified ${paths.length} canonical pages, sitemap entries, valid JSON-LD graphs and unique 1200×630 cards`);
}
if(process.argv.includes('--verify'))await verify();else await generate();

'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { analyze, scenarios } = require('./studio.js');
test('flux normal', () => assert.deepEqual(analyze(scenarios.normal),{count:1,alert:false}));
test('pic de refus', () => assert.deepEqual(analyze(scenarios.burst),{count:4,alert:true}));
test('borne exclue à 60 secondes', () => assert.deepEqual(analyze(scenarios.boundary),{count:2,alert:false}));
test('seuil inclus à trois; 0 et 59 inclus', () => assert.deepEqual(analyze([[0,'deny'],[38,'deny'],[59,'deny']]),{count:3,alert:true}));
test('flux vide et autorisations', () => {assert.deepEqual(analyze([]),{count:0,alert:false});assert.equal(analyze([[0,'allow'],[59,'allow']]).count,0);});
test('données invalides rejetées', () => {for (const v of [null,[[-1,'deny']],[[1.5,'allow']],[['1','deny']],[[1,'unknown']],[[1,'deny',3]]]) assert.throws(()=>analyze(v),TypeError);});
test('site statique borné : aucune ressource distante et aucune exécution HTML dynamique', () => {
 const html = fs.readFileSync('index.html','utf8');
 const js = fs.readFileSync('studio.js','utf8');
 const css = fs.readFileSync('style.css','utf8');
 assert.match(html,/Content-Security-Policy/); assert.match(html,/connect-src 'none'/);
 assert.doesNotMatch(html,/(?:src|action)=["'](?:https?:)?\/\//i);
 assert.doesNotMatch(css,/@import|url\(\s*["']?(?:https?:)?\/\//i);
 assert.doesNotMatch(js,/\b(?:fetch|XMLHttpRequest|WebSocket|eval)\s*\(|\.innerHTML\s*=/);
 assert.match(css,/prefers-reduced-motion/);
 for (const name of ['normal','burst','boundary']) assert.ok(html.includes('data-case="'+name+'"'));
});

test('pages bilingues avec titres, canoniques, alternatives et ancres cohérentes', () => {
 const sitemap = fs.readFileSync('sitemap.xml','utf8');
 for (const [name,lang] of [['index.html','fr'],['en.html','en']]) {
  const html = fs.readFileSync(name,'utf8');
  assert.ok(html.includes('<html lang="'+lang+'">'));
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1];
  assert.ok(canonical.endsWith(lang === 'en' ? '/en.html' : '/zyad-studio/'));
  assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'));
  for (const language of ['fr','en','x-default']) assert.ok(html.includes('hreflang="'+language+'"'));
  for (const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="'+m[1]+'"'),m[1]);
  assert.equal((html.match(/<details>/g)||[]).length,3);
  assert.match(html,/connect-src 'none'/);
  assert.doesNotMatch(html,/(?:src|action)=["'](?:https?:)?\/\//i);
 }
});
test('animation finie et respect du mouvement réduit', () => {
 const css=fs.readFileSync('style.css','utf8');
 assert.match(css,/animation:orbit 4s[^}]+ 1/);
 assert.doesNotMatch(css,/\binfinite\b/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});

const immersion = require('./immersive.js');
test('whitelisted portfolio terminal commands only', () => {
 for(const cmd of ['help','whoami','skills','projects','clear']) assert.equal(immersion.parse(' '+cmd.toUpperCase()+' '),cmd);
 for(const cmd of ['help; ls','__proto__','constructor','',88]) assert.equal(immersion.parse(cmd),null);
});
test('simulation is deterministic, reaches threshold and excludes 60 seconds', () => {
 assert.equal(immersion.snapshot('spike',0).alert,false);
 assert.equal(immersion.snapshot('spike',3).denied,6);
 assert.equal(immersion.snapshot('spike',3).alert,true);
 assert.equal(immersion.snapshot('boundary',7).denied,3);
 assert.equal(immersion.snapshot('boundary',7).time,60);
 assert.throws(()=>immersion.snapshot('constructor',0),RangeError);
 assert.throws(()=>immersion.snapshot('routine',8),RangeError);
});
test('both languages retain Trace Lab and provide one interactive element per ID', () => {
 for(const file of ['index.html','en.html']){
  const h=fs.readFileSync(file,'utf8');
  for(const id of ['open-palette','palette','gold-particles','pulse-z','reseau','terminal','terminal-input','cyber-lab','sim-allow','sim-deny','laboratoire'])
    assert.equal((h.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
  for(const path of ['./immersive.js','./immersive.css']) assert.ok(h.includes(path));
 }
 const client=fs.readFileSync('immersive.js','utf8');
 assert.doesNotMatch(client,/\b(?:fetch|XMLHttpRequest|WebSocket|eval)\s*\(|\.innerHTML\s*=/);
});

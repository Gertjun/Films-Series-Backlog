import test from 'node:test';
import assert from 'node:assert/strict';
import { initialData, migrate, merge, validatePayload, getMutationTimestamp, reconcilePayload, SCHEMA, APP_ID } from '../js/data/foundation.js';
import { APP } from '../js/config.js';
import { validateVaultPayload } from '../js/data/vault-validation.js';
import { readFile } from 'node:fs/promises';

test('strict app identity and empty foundation',()=>{
  const data=initialData();
  assert.equal(data.stage,'domain');
  assert.equal(data.appId,APP_ID);
  assert.equal(data.schema,SCHEMA);
  assert.equal(validatePayload(data),true);
  for(const invalid of [{},{schema:1,items:[]},{schema:1,games:[]},{...data,appId:'project-tracker'},{...data,schema:2},{...data,stage:'foundation'},{...data,mediaTitles:null},{...data,__pwaSync:null}]) {
    assert.equal(validatePayload(invalid),false);
    assert.throws(()=>migrate(invalid));
    assert.throws(()=>merge(data,invalid));
  }
  const metadata={version:1,devices:{},deletions:{}};
  const source={...data,__pwaSync:metadata};
  assert.deepEqual(migrate(source),source);
  assert.notEqual(migrate(source).__pwaSync,metadata);
  assert.deepEqual(merge(data,source),data);
  assert.equal(getMutationTimestamp(data),null);
});
test('app identity, manifest and worker are aligned',async()=>{
  assert.equal(APP.storagePrefix,APP_ID);
  assert.equal(APP.defaultDataPath,APP_ID+'/vault.json');
  assert.equal(APP.coreVersion,'1.12.2');
  assert.equal(APP.restoreMode,'merge');
  assert.equal(APP.validatePayload,validateVaultPayload);
  assert.equal(APP.reconcilePayload,reconcilePayload);
  const manifest=JSON.parse(await readFile(new URL('../manifest.webmanifest',import.meta.url),'utf8'));
  const worker=await readFile(new URL('../sw.js',import.meta.url),'utf8');
  assert.equal(manifest.name,APP.name);
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  assert.ok(worker.includes("const VERSION = '"+APP.version+"'"));
  assert.ok(worker.includes('./js/data/foundation.js'));
  assert.ok(!worker.includes('./js/items.js'));
});

test('all app icons are valid PNG headers and dimensions',async()=>{
  for(const [name,n] of [['favicon-32.png',32],['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512],['icon-maskable-512.png',512]]){
    const data=await readFile(new URL('../icons/'+name,import.meta.url));
    assert.deepEqual([...data.subarray(0,8)],[137,80,78,71,13,10,26,10]);
    assert.equal(data.readUInt32BE(16),n);assert.equal(data.readUInt32BE(20),n);
  }
});

test('foundation opts in to all replacement routes without accepting foreign payload',()=>{
  const data=initialData();
  for(const operation of ['restore','download','force']) {
    assert.deepEqual(reconcilePayload(data,structuredClone(data),{operation}),data);
    assert.throws(()=>reconcilePayload(data,{schema:1,items:[]},{operation}));
  }
  assert.throws(()=>reconcilePayload(data,data,{operation:'unknown'}));
});

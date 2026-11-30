import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import ts from 'typescript';

// Import the real TypeScript evaluation module without bundling or changing app code.
const file=resolve('lib/annotation.ts');
const source=readFileSync(file,'utf8');
const transpiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2020}}).outputText;
const mod=await import('data:text/javascript;base64,'+Buffer.from(transpiled).toString('base64'));
const {evaluateAnnotations,intervalIoU,importedAnnotations,makeManifest,toCsv,validAnnotation}=mod;
const a=(id,type,start,end)=>({id,type,start,end});
const p=(type,start,end)=>({type,start,end});

test('interval geometry, disjoint intervals and per-class matching',()=>{
 assert.equal(intervalIoU(a('a','sustain',0,2),p('sustain',1,3)),1/3);
 assert.equal(intervalIoU(a('a','sustain',0,1),p('sustain',2,3)),0);
 const result=evaluateAnnotations([a('a','sustain',0,1),a('b','vibrato',1,2)],
                                  [p('sustain',0,1),p('pitch_slide_candidate',1,2)]);
 assert.deepEqual(result.overall,{tp:1,fp:1,fn:1,precision:.5,recall:.5,f1:.5});
 assert.deepEqual(result.matchedAnnotationIds,['a']);
 assert.deepEqual(result.matchedPredictionIndices,[0]);
});
test('one-to-one matching and bend/slide equivalence',()=>{
 const r=evaluateAnnotations([a('a','bend',0,1),a('b','slide',.1,.9)],[p('pitch_slide_candidate',0,1)]);
 assert.equal(r.overall.tp,1);assert.equal(r.overall.fn,1);
});
test('ordinary playing is unscored and zero denominators are undefined',()=>{
 const r=evaluateAnnotations([a('a','ordinary',0,1)],[]);
 assert.equal(r.overall.precision,null);assert.equal(r.overall.recall,null);assert.equal(r.overall.f1,null);
});
test('temporal overlap threshold rejects weak matches',()=>{
 const r=evaluateAnnotations([a('a','sustain',0,1)],[p('sustain',.8,1.8)],.3);
 assert.deepEqual([r.overall.tp,r.overall.fp,r.overall.fn],[0,1,1]);
 assert.equal(r.overall.f1,0);
});
test('JSON manifest exports and imports with Python-compatible label types',()=>{
 const labels=[a('x','bend',.25,1.1),a('y','ordinary',1.2,1.5)];
 const manifest=makeManifest('example.wav','session-1',labels);
 assert.equal(manifest.schema_version,'1.0');
 assert.equal(manifest.recordings[0].labels.length,1);
 assert.equal(manifest.recordings[0].labels[0].type,'bend');
 assert.deepEqual(importedAnnotations(manifest,2,'example.wav').map(x=>x.type),['bend']);
 assert.match(toCsv(labels),/ordinary/);
});
test('reject invalid intervals, invalid labels and mismatched manifests',()=>{
 assert.equal(validAnnotation(a('x','bend',.3,.3),1),false);
 assert.equal(validAnnotation(a('x','bend',.3,1.4),1),false);
 assert.throws(()=>importedAnnotations({labels:[{type:'imaginary',start:0,end:1}]},2));
 assert.throws(()=>importedAnnotations(makeManifest('another.wav','s',[a('x','bend',.1,.5)]),2,'example.wav'),/different WAV/i);
});

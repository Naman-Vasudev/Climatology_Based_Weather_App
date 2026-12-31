import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';

const vite = await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
const {filterDataByWindow} = await vite.ssrLoadModule('/src/services/analysisService.ts');
const {analyzePrecipitation} = await vite.ssrLoadModule('/src/services/analysis/precipitation.ts');
await vite.close();

test('New Year windows include the previous December in the same season',()=>{
  const rows=filterDataByWindow({T2M:{20231230:0,20231231:1,20240101:2,20240102:3}},'2030-01-01',1);
  assert.deepEqual(rows.map(row=>row.T2M),[1,2,3]);
  assert.ok(rows.every(row=>row.year===2024));
});

test('March dates stay aligned after leap days',()=>{
  const rows=filterDataByWindow({T2M:{20230228:0,20230301:1,20240229:2,20240301:3}},'2030-03-01',0);
  assert.deepEqual(rows.map(row=>row.T2M),[1,3]);
});

test('exclude missing rain and snow, subtract snow and include exactly 1 mm',()=>{
  const data=[[null,0],[2,null],[1,0],[1.2,1]].map(([PRECTOTCORR,PRECSNO])=>({PRECTOTCORR,PRECSNO,year:2020,T2M:5,RH2M:50}));
  const result=analyzePrecipitation(data);
  assert.equal(result.validDays,2);
  assert.equal(result.probRain,50);
  assert.throws(()=>analyzePrecipitation(data.slice(0,2)),/No valid/);
});

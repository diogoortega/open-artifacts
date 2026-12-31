import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseCloudflareConfig} from '../src/config.ts';
import {ACCESS_RETURN, primeFrame, returnToApp} from '../src/frame-access.ts';
const config=parseCloudflareConfig({
  OA_APP_ORIGIN:'https://library.example.com', OA_CONTENT_ORIGIN:'https://{id}-oa.example.com',
  OA_CONTENT_SAME_SITE:'true', OA_SAME_SITE_PAGES:'true', OA_OWNER_KEY:'s'.repeat(44), OA_SIGNING_KEYS:'k'.repeat(50)
});
const id='art_0myay6bre8fbc6df41b9b2167';
const base=config.appOrigin+'/a/'+id;
function run(path='',cookie='',status=200,dest='document',page=true){
  return primeFrame(new Request(base+path,{headers:{cookie,'sec-fetch-dest':dest}}),
    new Response('library',{status,headers:{'content-type':'text/html','set-cookie':'session=example'}}),config,id,'test',page,1);
}
test('Both frame origins are primed without credentials in URLs and the original session survives',async()=>{
  assert.equal((await run('','',200,'')).status,303);
  const first=await run();
  assert.equal(first.headers.get('location'),'https://art-'+id.slice(4)+'-oa.example.com'+ACCESS_RETURN);
  assert.equal(first.headers.get('set-cookie'),'session=example');
  const second=await run('?_oaStep=1');
  assert.match(second.headers.get('location')!,/^https:\/\/art-[a-z0-9]+--[a-z0-9]{24}-oa\.example\.com\/__open-artifacts\/frame-access$/);
  const last=await run('?_oaStep=2');
  assert.equal(last.headers.get('location'),base);
  assert.equal((await run('',last.headers.getSetCookie()[1]!.split(';')[0])).status,200);
  assert.equal(returnToApp(config,id,false).headers.get('location'),base+'?_oaStep=1');
  assert.equal(returnToApp(config,id,true).headers.get('location'),base+'?_oaStep=2');
  assert.equal((await run('?_oaStep=1','',200,'document',false)).headers.get('location'),base);
});
test('Never redirect a refusal, embedded request or URL with arbitrary parameters',async()=>{
  assert.equal((await run('','',403)).status,403);
  assert.equal((await run('','',200,'iframe')).status,200);
  assert.equal((await run('?return=https://example.org')).status,200);
});

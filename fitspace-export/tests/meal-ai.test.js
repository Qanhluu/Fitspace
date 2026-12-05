import test from 'node:test';
import assert from 'node:assert/strict';
import {mealAI} from '../server/meal-ai.js';

test('meal analysis rejects invalid images, handles Vietnamese and English mixed meals and provider failure',async()=>{
  const url=new URL('https://fitspace.example/api/nutrition/analyze');
  const request=input=>new Request(url,{method:'POST',headers:{Origin:url.origin,'Content-Type':'application/json'},body:JSON.stringify(input)});
  const env={OPENAI_API_KEY:'test',BUCKET:{get:async()=>null,put:async()=>({})}};
  const original=globalThis.fetch;
  try {
    assert.equal((await mealAI(request({image:'data:image/png;base64,AAAA',consent:true}),env,url,'test')).status,400);
    assert.equal((await mealAI(request({description:'rice'}),{},url,'test')).status,503);
    assert.equal((await mealAI(request({description:'rice'}),env,url,null)).status,401);
    for(const [lang,description] of [['vi','Cơm với thịt kho và rau muống'],['en','Rice with pork and greens']]) {
      globalThis.fetch=async (_url,options)=>{
        const body=JSON.parse(options.body);
        assert.equal(body.store,false);
        assert.equal(body.input[0].content[0].text,description);
        assert.match(body.instructions,lang==='vi'?/Vietnamese/:/English/);
        const items=['rice','pork','greens'].map(name=>({name,grams:100,low:70,high:170,protein:4,carbs:13,fat:3}));
        return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify({items,uncertainty:'Oil unknown'})}]}]});
      };
      assert.equal((await (await mealAI(request({lang,description}),env,url,'test')).json()).items.length,3);
    }
    globalThis.fetch=async()=>{throw new TypeError('offline');};
    assert.equal((await mealAI(request({description:'pho'}),env,url,'test')).status,502);
  } finally {globalThis.fetch=original;}
});

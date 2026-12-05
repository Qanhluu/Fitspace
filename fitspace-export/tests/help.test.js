import test from 'node:test';
import assert from 'node:assert/strict';
import {articles,faqs,glossary,tours,helpVersion} from '../public/help-content.js';
import {normalizeHelp,searchHelp} from '../public/help.js';

test('Help catalog is bilingual and all internal routes, related IDs and tours resolve',()=>{
  const ids=new Set(articles.map(item=>item.id));
  assert.equal(ids.size,articles.length);
  for(const item of articles) {
    for(const lang of ['en','vi'])assert.ok(item.title[lang]&&item.body[lang].every(Boolean));
    assert.ok(['workouts','exercises','progress','nutrition','profile'].includes(item.route));
    assert.equal(item.appVersion,helpVersion);
    assert.ok(item.related.every(id=>ids.has(id)));
  }
  assert.ok(faqs.every(item=>ids.has(item.related)));
  const terms=new Set(glossary.map(item=>item.id));
  assert.ok(glossary.every(item=>ids.has(item.article)&&terms.has(item.related)));
  assert.ok(tours.every(([id,steps])=>ids.has(id)&&steps.length>1&&articles.find(item=>item.id===id).availability==='available'));
});
test('Search handles EN, accented and unaccented VI, partials, categories and empty states',()=>{
  assert.equal(normalizeHelp('Đổi bài, tăng tạ'),'doi bai, tang ta');
  for(const query of ['tăng tạ','tang ta','progression','progressive overload'])assert.equal(searchHelp(query)[0]?.id,'progression');
  assert.ok(searchHelp('macronut','glossary').some(item=>item.id==='macros'));
  assert.ok(searchHelp('khong dang nhap','troubleshoot').some(item=>item.id==='login'));
  assert.equal(searchHelp('zq!not-a-help-query').length,0);
});

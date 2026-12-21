import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateContent,parseContent} from '../assets/js/content.js';
import {budgetSummary,stayReview} from '../assets/js/travel.js';
const raw=JSON.parse(await readFile(new URL('../data/site.json',import.meta.url),'utf8'));

test('forty-five direct-flight beach candidates (5 confirmed HanaTour Bohol + 40 archived Cebu/Bali/Hawaii/Guam/Nha Trang/Da Nang) satisfy confirmed June dates and complete budget allocations',()=>{
  const data=validateContent(raw);
  assert.equal(data.honeymoon.length,45);assert.equal(new Set(data.honeymoon.map(t=>t.id)).size,45);
  const expectedBoholHanaIds=[
    'pkg-bohol-hana-henann-premier','pkg-bohol-hana-southpalms','pkg-bohol-hana-henann-alona','pkg-bohol-hana-begrand','pkg-bohol-hana-airtel'
  ];
  const expectedCoreIds=[
    'cebu','cebu-bohol','cebu-crimson-villa','cebu-city-nustar','cebu-oslob-moalboal',
    'bali','hawaii','guam',
    ...['cebu','bali','hawaii','guam'].flatMap(dest=>['hanatour','modetour','interpark','ybtour','kyowon'].map(ag=>`pkg-${dest}-${ag}`))
  ];
  const expectedMoreIds=[
    'nhatrang','danang',
    ...['nhatrang','danang'].flatMap(dest=>['hanatour','modetour','interpark','ybtour','kyowon'].map(ag=>`pkg-${dest}-${ag}`))
  ];
  assert.deepEqual(data.honeymoon.map(t=>t.id),[...expectedBoholHanaIds,...expectedCoreIds,...expectedMoreIds]);
  for(const trip of data.honeymoon){
    const isSevenNights=trip.id==='guam'||trip.id==='danang'||/^pkg-(guam|danang)-/.test(trip.id);
    const isBoholHana=/^pkg-bohol-hana-/.test(trip.id);
    const isCebu=/^(?:cebu(?:-|$)|pkg-cebu-)/.test(trip.id);
    const isFourNights=isBoholHana||isCebu;
    assert.equal(trip.startDate,'2027-06-06');assert.equal(trip.endDate,isFourNights?'2027-06-11':'2027-06-13');
    assert.match(trip.plan.transport,/직항/);assert.doesNotMatch(trip.plan.transport.split(/\r?\n/)[0],/경유/);
    assert(trip.budget>0&&trip.budget<=10000000);assert.equal(budgetSummary(trip).unallocated,0);assert(trip.plan.costs.reserve>0);
    assert.equal(trip.plan.climateMonth,6);assert.equal(trip.plan.checkedOn,isBoholHana?'2026-12-21':(isCebu?'2026-12-13':'2026-11-08'));assert.equal(stayReview(trip).warnings.length,0);
    assert.equal(stayReview(trip).nights,isFourNights?4:(isSevenNights?7:6),trip.id);
    assert.match(trip.plan.researchNotes,/최종 요금은 확인되지/);assert(trip.plan.comparisonNote);assert.match(trip.plan.sourceUrl,/^https:\/\//);
    for(const reference of trip.plan.references){assert(reference.title);assert.match(reference.url,/^https:\/\//);}
    assert(![trip.startDate,trip.endDate,...trip.plan.stays.flatMap(s=>[s.checkIn,s.checkOut])].some(date=>date.startsWith('2027-05-')));
  }
  assert.deepEqual(parseContent(JSON.stringify(data)),data);
  assert.equal(data.invitation.date,'2027-06-05');assert.equal(data.invitation.time,'15:00');
  assert.equal(data.invitation.partner1,'김희엽');assert.equal(data.invitation.partner2,'유미혜');
  assert.equal(data.invitation.address,'전라남도 순천시 서면 압곡길 94 (압곡리 607)');
  assert.equal(data.invitation.mapUrl,'https://map.naver.com/p/search/%EC%88%9C%EC%B2%9C%EC%95%84%EB%AA%A8%EB%A5%B4%EC%9B%A8%EB%94%A9%EC%BB%A8%EB%B2%A4%EC%85%98');
  assert(data.invitation.message.trim().length > 0 && data.invitation.message.includes('6월'));
});

test('research provenance and safe source links survive round trips and reject malformed imports',()=>{
  const data=validateContent(raw),plan=data.honeymoon[0].plan;
  assert.equal(plan.researchNotes,raw.honeymoon[0].plan.researchNotes);assert.deepEqual(plan.references,raw.honeymoon[0].plan.references);
  for(const references of [null,{},Array(11).fill({title:'출처',url:'https://example.com'}),[null],[{title:'',url:'https://example.com'}],[{title:'출처',url:'javascript:alert(1)'}],[{title:'출처',url:'./relative'}]]){
    const bad=structuredClone(raw);bad.honeymoon[0].plan.references=references;
    // Omitted fields support old backups, but explicit null is not a valid source list.
    assert.throws(()=>validateContent(bad));
  }
  const legacy=structuredClone(raw);for(const key of ['references','researchNotes','comparisonNote'])delete legacy.honeymoon[0].plan[key];
  const restored=validateContent(legacy).honeymoon[0].plan;assert.deepEqual(restored.references,[]);assert.equal(restored.researchNotes,'');
});

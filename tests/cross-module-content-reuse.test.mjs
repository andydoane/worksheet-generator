import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildWorksheetRecipe,WORKSHEET_RECIPES,RecipeContentConflictError} from '../src/worksheetRecipes.ts';
import {buildReviewPreflight} from '../src/review/preflight.ts';
import {contentClaimsForModule} from '../src/lessonContentPool.ts';

const load=async path=>JSON.parse(await readFile(new URL('../curriculum/approved/'+path,import.meta.url),'utf8'));
const david=await load('ot-056-saul-is-jealous-of-david.lesson.json');
const birth=await load('nt-003-the-birth-of-jesus.lesson.json');
const build=(lesson,id)=>buildWorksheetRecipe(lesson,id,{purpose:'editorial-review',seed:1});
const moduleOf=(result,type)=>Object.values(result.draft.modules).find(m=>m.type===type);
function checkAll(lesson){
 const snapshot=JSON.stringify(lesson);
 const report=buildReviewPreflight(lesson);
 assert.equal(report.convertedCount,27);
 assert.deepEqual(report.issues,[]);
 for(const {id} of WORKSHEET_RECIPES)assert.equal(build(lesson,id).openSlots.length,0,id);
 assert.equal(JSON.stringify(lesson),snapshot,'Generation and preflight do not edit curriculum');
}

test('OT56 regression: Connect the Phrase may print a Story Order event verbatim',()=>{
 const lesson=structuredClone(david);
 const phrase=lesson.preparedActivities.storyOrder[4].text;
 lesson.preparedActivities.connectBigIdea.phrase=phrase;
 checkAll(lesson);
 const result=build(lesson,'preset-3');
 assert.equal(moduleOf(result,'connect-big-idea').idea,phrase);
 assert.ok(moduleOf(result,'story-order').events.split('\n').includes(phrase));
});

test('NT001 pattern: prepared search, Odd Words and Unscramble overlap even without vocabulary.entries',()=>{
 // Reproduce the small overlapping banks from the review file on a published
 // test lesson. The unapproved original file itself is not checked into Git.
 const lesson=structuredClone(birth);
 delete lesson.vocabulary.entries;
 const p=lesson.preparedActivities;
 p.mediumWordSearch.words=['ZECHARIAH','ELIZABETH','JOHN','GABRIEL','JESUS','TEMPLE'];
 p.unscrambleWords.answers=['GABRIEL','ELIZABETH'];
 p.wordSearch.words=['ZECHARIAH','ELIZABETH','JOHN','GABRIEL','MARY','JESUS','PRIEST','TEMPLE','INCENSE','HOLY SPIRIT','PROMISE','PRAISE'];
 p.oddWords.related=['Angel','baby','silence','Elizabeth','Zechariah'];
 p.oddWords.unrelated=['boat','lion','sword','camel','tent'];
 checkAll(lesson);
 const one=build(lesson,'preset-1');
 assert.deepEqual(moduleOf(one,'medium-word-search').words.split('\n'),p.mediumWordSearch.words);
 const scramble=moduleOf(one,'unscramble-words');
 assert.deepEqual([scramble.first,scramble.second],p.unscrambleWords.answers);
 for(const id of ['preset-2','preset-4']){
  const result=build(lesson,id);
  const odd=moduleOf(result,'odd-words'),search=moduleOf(result,'word-search');
  assert.deepEqual(odd.correct.split('\n'),p.oddWords.related);
  assert.deepEqual(search.words.split('\n'),p.wordSearch.words);
  assert.ok(contentClaimsForModule(odd,lesson).some(x=>contentClaimsForModule(search,lesson).includes(x)));
 }
});

test('Preset 1 still rejects repeated Draw a Picture content when there is no distinct choice',()=>{
 const lesson=structuredClone(david);
 // The repeated prompt is identical after case/space normalization,
 // even though its IDs and capitalization differ.
 const prompt=lesson.preparedActivities.drawPicture.prompt;
 lesson.drawingPrompts=[{id:'same-scene',prompt:prompt.toUpperCase(),origin:'adapted',teacherReviewRequired:true}];
 lesson.preparedActivities.drawStory=[];
 assert.throws(()=>build(lesson,'preset-1'),error=>{
  assert.ok(error instanceof RecipeContentConflictError);
  assert.equal(error.moduleId,'draw-picture');
  assert.equal(error.slot,'4:bottom-right-small');
  assert.ok(error.sources.every(source=>source.moduleId==='draw-picture'));
  return true;
 });
});

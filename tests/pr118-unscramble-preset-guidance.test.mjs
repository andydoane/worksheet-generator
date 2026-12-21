import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {
 buildWorksheetRecipe,
} from '../src/worksheetRecipes.ts';
import {buildReviewPreflight} from '../src/review/preflight.ts';
import {unscrambleProblems} from '../src/review/wordPuzzleEditors.ts';
import {validateModule} from '../src/modules.ts';

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const approved=JSON.parse(await read('curriculum/approved/ot-032-god-provides-in-the-wilderness.lesson.json'));
const jordanTerms=['JOSHUA','JORDAN','ARK','PRIESTS','STONES',
 'GILGAL','CANAAN','RIVER','TWELVE','MEMORIAL'];
function jordanLesson(){
 const lesson=structuredClone(approved);
 lesson.id='ot-040-conflict-regression-only';
 // Recreate the relevant content-only fields from OT40 without adding
 // unapproved lesson data to the repository. A six-word Medium Word Search
 // consumes six of ten valid scrambleable lesson vocabulary words.
 lesson.vocabulary??={};
 lesson.vocabulary.entries=jordanTerms.map((term,i)=>({
  id:'voc-'+String(i+1).padStart(2,'0'),term,
  scope:'story',origin:'adapted',teacherReviewRequired:true,
 }));
 lesson.preparedActivities.mediumWordSearch.words=[
  'JOSHUA','JORDAN','ARK','STONES','GILGAL','PRIESTS',
 ];
 lesson.preparedActivities.unscrambleWords.answers=['PRIESTS','JOSHUA'];
 return lesson;
}
test('OT40: the prepared scramble and search may use the same vocabulary',()=>{
 const lesson=jordanLesson(),original=JSON.stringify(lesson);
 const result=buildWorksheetRecipe(lesson,'preset-1',{purpose:'editorial-review'});
 assert.equal(result.openSlots.length,0);
 assert.deepEqual(result.draft.modules['2:bottom-medium'].words.split('\n'),
  lesson.preparedActivities.mediumWordSearch.words);
 const scramble=result.draft.modules['4:bottom-left-small'];
 assert.deepEqual([scramble.first,scramble.second],['PRIESTS','JOSHUA']);
 assert.equal(JSON.stringify(lesson),original);
 const preflight=buildReviewPreflight(lesson);
 assert.equal(preflight.convertedCount,27);
 assert.deepEqual(preflight.issues,[]);
});

test('Unscramble still rejects duplicate answers in the same instance',()=>{
 const lesson=jordanLesson();
 lesson.preparedActivities.unscrambleWords.answers=['JOSHUA','JOSHUA'];
 assert.ok(unscrambleProblems(lesson).length);
 assert.ok(validateModule({type:'unscramble-words',first:'JOSHUA',second:'JOSHUA',seed:1}).length);
 assert.ok(buildReviewPreflight(lesson).issues.some(issue=>issue.moduleId==='unscramble-words'));
});

test('Obsolete cross-type conflict guidance is removed; normal editing and review remain',async()=>{
 const [editor,app]=await Promise.all([
  read('src/review/UnscrambleReviewEditor.tsx'),read('src/review/ReviewApp.tsx'),
 ]);
 assert.doesNotMatch(editor,/Why the preset cannot use these words|Try unused words from this lesson/u);
 assert.doesNotMatch(app,/setLastUnscrambleConflict/u);
 assert.match(editor,/chooseUnscramble\(/u);
 assert.match(app,/onChange=\{applyStoryFactReview\}/u);
});

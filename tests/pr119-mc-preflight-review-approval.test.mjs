import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildReviewPreflight,reviewIssueTarget} from '../src/review/preflight.ts';
import {listReviewTasks} from '../src/review/model.ts';
import {
 multipleChoiceReviewProblems,markMultipleChoiceQuestionReviewed,
 clearMultipleChoiceQuestionReview,reviewChecklistCounts,
} from '../src/review/reviewProgress.ts';
import {
 editMultipleChoice,multipleChoiceIssues,removeMultipleChoice,
} from '../src/review/multipleChoiceEditor.ts';

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const ot31=JSON.parse(await read('curriculum/approved/ot-031-god-parts-the-red-sea.lesson.json'));
const original=JSON.stringify(ot31);
const questionIds=ot31.preparedActivities.multipleChoice.map(row=>row.id);

test('A >105-character preflight question cannot be marked reviewed until repaired',()=>{
 const id=questionIds[0];
 const long=editMultipleChoice(ot31,0,'question','Did the story say '+'a'.repeat(115)+'?');
 assert.match(multipleChoiceReviewProblems(long,id).join(' '),/1–105 characters/u);
 assert.ok(multipleChoiceIssues(long).some(x=>x.index===0&&/105/u.test(x.message)));
 assert.throws(()=>markMultipleChoiceQuestionReviewed(long,[],id),
  /Fix this Multiple Choice question before marking reviewed/u);
 const preflight=buildReviewPreflight(long);
 assert.ok(preflight.issues.some(issue=>issue.moduleId==='multiple-choice'||
  /multiple-choice|Multiple Choice/iu.test(issue.message)),
  'The real preflight must flag an overlong question');
 const fixed=editMultipleChoice(long,0,'question',
  'Why did God help the Israelites cross the sea?');
 assert.deepEqual(multipleChoiceReviewProblems(fixed,id),[]);
 const reviewed=markMultipleChoiceQuestionReviewed(fixed,[],id);
 assert.deepEqual(reviewed,['mc:'+id]);
 assert.deepEqual(markMultipleChoiceQuestionReviewed(fixed,reviewed,id),reviewed,
  'Review checkmarks must be idempotent');
 assert.equal(JSON.stringify(ot31),original,'Editor must not mutate imported lesson');
});

test('One repaired question retains other manually reviewed question decisions',()=>{
 const five=structuredClone(ot31);
 five.preparedActivities.multipleChoice=five.preparedActivities.multipleChoice.slice(0,5);
 const [first,second,third]=five.preparedActivities.multipleChoice.map(x=>x.id);
 let reviewed=['mc:'+first,'mc:'+second,'mc:'+third,'bsb-verse'];
 const edited=editMultipleChoice(five,1,'question','What did Moses tell the people?');
 reviewed=clearMultipleChoiceQuestionReview(reviewed,second);
 assert.deepEqual(reviewed,['mc:'+first,'mc:'+third,'bsb-verse']);
 assert.ok(!reviewed.includes('mc:'+second));
 assert.deepEqual(multipleChoiceReviewProblems(edited,second),[]);
 reviewed=markMultipleChoiceQuestionReviewed(edited,reviewed,second);
 assert.ok(reviewed.includes('mc:'+second));
 assert.ok(reviewed.includes('mc:'+first)&&reviewed.includes('mc:'+third));
 const removed=removeMultipleChoice(edited,1);
 reviewed=clearMultipleChoiceQuestionReview(reviewed,second);
 assert.ok(!reviewed.includes('mc:'+second),'Removed item cannot remain signed off');
 assert.equal(listReviewTasks(removed).filter(task=>task.id.startsWith('mc:')).length,4);
 const count=reviewChecklistCounts(removed,reviewed);
 assert.ok(count.total>=4);
 assert.equal(count.complete,
  listReviewTasks(removed).filter(task=>!task.optional&&reviewed.includes(task.id)).length);
 assert.equal(removed.preparedActivities.multipleChoice[0].id,first);
 assert.equal(JSON.stringify(five.preparedActivities.multipleChoice.slice(2)),
  JSON.stringify(edited.preparedActivities.multipleChoice.slice(2)));
});

test('Duplicate, missing and malformed Multiple Choice rows cannot gain false approvals',()=>{
 const id=questionIds[0];
 assert.match(multipleChoiceReviewProblems(ot31,'missing-id')[0],/missing or has a duplicated ID/u);
 assert.throws(()=>markMultipleChoiceQuestionReviewed(ot31,[],'missing-id'),/missing or has a duplicated ID/u);
 const duplicate=structuredClone(ot31);
 duplicate.preparedActivities.multipleChoice[1].id=id;
 assert.match(multipleChoiceReviewProblems(duplicate,id)[0],/duplicated ID/u);
 assert.throws(()=>markMultipleChoiceQuestionReviewed(duplicate,[],id),/duplicated ID/u);
 const malformed=structuredClone(ot31);
 malformed.preparedActivities.multipleChoice[0].choices=[];
 assert.ok(multipleChoiceReviewProblems(malformed,id).some(x=>/three answer choices/u.test(x)));
 assert.throws(()=>markMultipleChoiceQuestionReviewed(malformed,[],id),/three answer choices/u);
});

test('Question length errors still route to a real editable Review Studio destination',()=>{
 const id=questionIds[0];
 assert.equal(reviewIssueTarget('Multiple Choice '+id+' has a question over 105 characters').taskId,
  'mc:'+id);
 assert.equal(reviewIssueTarget('multiple-choice: Enter a question of 1–105 characters.').taskId,
  'multiple-choice-bank');
});

test('Both individual MC and bank repair editors expose an explicit validated review action',async()=>{
 const [app,bank,css,progress]=await Promise.all([
  read('src/review/ReviewApp.tsx'),
  read('src/review/MultipleChoiceBankReviewEditor.tsx'),
  read('src/review/review.css'),
  read('src/review/reviewProgress.ts'),
 ]);
 assert.match(bank,/Mark this question reviewed/u);
 assert.match(bank,/disabled=\{reviewProblems.length>0\}/u);
 assert.match(bank,/onClick=\{\(\)=>onMarkReviewed\(row.id\)\}/u);
 assert.match(bank,/apply\(\(\)=>editMultipleChoice\(lesson,index,'question',e.target.value\),row.id\)/u);
 assert.match(bank,/apply\(\(\)=>removeMultipleChoice\(lesson,index\),row.id\)/u);
 assert.match(app,/function markChoiceReviewed\(questionId:string\)/u);
 assert.match(app,/markMultipleChoiceQuestionReviewed\(lesson,reviewed,questionId\)/u);
 assert.match(app,/function applyMultipleChoiceBankReview\(next:Lesson,changedQuestionId\?:string\)/u);
 assert.match(app,/clearMultipleChoiceQuestionReview\(previous,changedQuestionId\)/u);
 assert.match(app,/activePreparedKey==='multipleChoice'\?\s*!id.startsWith\('mc:'\)/u);
 assert.match(app,/Edits save automatically in this browser\./u);
 assert.match(app,/Mark this question reviewed/u);
 assert.match(app,/reviewed=\{reviewed\} onChange=\{applyMultipleChoiceBankReview\}/u);
 assert.match(app,/onMarkReviewed=\{markChoiceReviewed\}/u);
 assert.match(progress,/multipleChoiceReviewProblems/u);
 assert.match(css,/review-mc-question-actions/u);
});

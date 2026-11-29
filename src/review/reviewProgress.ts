import {listReviewTasks,type Lesson} from './model.ts';
import {multipleChoiceIssues,multipleChoiceRows} from './multipleChoiceEditor.ts';

/** A checklist acknowledgement, not a content/rights/publication approval.
 * Keep already recorded review IDs, but never add optional repair-guide tasks
 * to the required checklist.
 */
export function markRequiredTasksReviewed(lesson:Lesson,already:readonly string[]):string[]{
 const required=listReviewTasks(lesson).filter(task=>!task.optional).map(task=>task.id);
 return [...new Set([...already,...required])];
}

export function reviewChecklistCounts(lesson:Lesson,reviewed:readonly string[]){
 const required=listReviewTasks(lesson).filter(task=>!task.optional);
 const done=required.filter(task=>reviewed.includes(task.id)).length;
 return {complete:done,total:required.length,remaining:required.length-done};
}


/** A prepared Multiple Choice question is reviewed individually, even when
 * the teacher arrived through the optional bank/preflight repair screen.
 * Do not let that optional screen bypass validation or manufacture a review
 * checkmark for a missing, duplicated, or non-printable question.
 */
export function multipleChoiceReviewProblems(lesson:Lesson,questionId:string):string[]{
 const rows=multipleChoiceRows(lesson);
 const indices=rows.flatMap((row,index)=>row?.id===questionId?[index]:[]);
 if(!questionId||indices.length!==1)return [
  'This question is missing or has a duplicated ID. Repair the question bank first.',
 ];
 const index=indices[0];
 return multipleChoiceIssues(lesson).filter(issue=>issue.index===index)
  .map(issue=>issue.message);
}

export function markMultipleChoiceQuestionReviewed(
 lesson:Lesson,already:readonly string[],questionId:string,
):string[]{
 const problems=multipleChoiceReviewProblems(lesson,questionId);
 if(problems.length)throw Error('Fix this Multiple Choice question before marking reviewed: '+
  problems.join(' '));
 return [...new Set([...already,'mc:'+questionId])];
}

/** Only the edited/deleted question loses its review checkmark.
 * Changing one question must not silently unreview unrelated questions.
 */
export function clearMultipleChoiceQuestionReview(
 already:readonly string[],questionId:string,
):string[]{
 return already.filter(id=>id!=='mc:'+questionId);
}

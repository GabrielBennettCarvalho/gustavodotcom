import { view } from '../../app/navigation.js';
import { C } from '../../app/store.js';
import { calcSync } from '../parts/calculator.js';
import { fxClose } from '../parts/formula-card.js';
import { Bank } from '../screens/bank.js';
import { afterBuildRender, bdLeave, BuildList, BuildScreen } from '../screens/build.js';
import { Courses } from '../screens/courses.js';
import { ExamReview } from '../screens/exam-review.js';
import { Exam } from '../screens/exam.js';
import { Formulas } from '../screens/formulas.js';
import { afterGrindRender, Grind } from '../screens/grind.js';
import { Home } from '../screens/home.js';
import { afterGraphLabRender, GraphLab } from '../screens/lab.js';
import { LessonScreen } from '../screens/lesson.js';
import { Matter } from '../screens/matter.js';
import { Notes } from '../screens/notes.js';
import { OpenList, OpenScreen } from '../screens/open.js';
import { Past } from '../screens/past.js';
import { afterProblemRender, Problem, ProblemPick } from '../screens/problem.js';
import { afterQuizRender, Quiz } from '../screens/quiz.js';
import { Reader } from '../screens/reader.js';
import { Recap } from '../screens/recap.js';
import { Results } from '../screens/results.js';
import { Review } from '../screens/review.js';
import { BriefScreen, RoutePick } from '../screens/route.js';
import { Settings } from '../screens/settings.js';
import { Sheet } from '../screens/sheet.js';
import { afterSyncRender, Sync } from '../screens/sync.js';
import { Top } from './top.js';

// name of the view → [screen, what to run once it is on the page]. FOCUS: screens with their own frame, without the top bar
const SCREENS = {
  courses: [Courses], home: [Home], matter: [Matter], exam: [Exam], review: [Review], settings: [Settings], reader: [Reader], formulas: [Formulas], past: [Past], sheet: [Sheet], notes: [Notes], bank: [Bank],
  sync: [Sync, afterSyncRender], results: [Results], examreview: [ExamReview], routepick: [RoutePick], prob: [ProblemPick], opens: [OpenList], builds: [BuildList], glab: [GraphLab, afterGraphLabRender],
  quiz: [Quiz, afterQuizRender], lesson: [LessonScreen, afterQuizRender], brief: [BriefScreen, afterQuizRender], problem: [Problem, afterProblemRender], recap: [Recap], grind: [Grind, afterGrindRender], open: [OpenScreen], build: [BuildScreen, afterBuildRender],
};
const FOCUS = ['quiz', 'lesson', 'brief', 'problem', 'recap', 'grind', 'open', 'build'];
export const scrollTop = () => window.scrollTo({ top: 0, behavior: 'instant' });
export function drawView() {
  fxClose(); bdLeave();   // leaving a diagram exercise keeps it where it stopped
  const v = !C && view.name !== 'sync' ? 'courses' : SCREENS[view.name] ? view.name : 'home', [Screen, after] = SCREENS[v], html = Screen(), framed = html.startsWith('<div class="focus');
  const root = document.documentElement; root.dataset.course = C && v !== 'courses' && v !== 'sync' ? C.id : ''; root.dataset.frame = FOCUS.includes(v) && framed ? 'focus' : 'page';
  document.getElementById('app').innerHTML = framed ? html : Top() + html;
  document.title = C && v !== 'courses' ? `${C.code}, Estudo IST` : 'Estudo IST';
  if (after) after();
  calcSync();
}
export const showToast = msg => { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); };

// Punto de entrada del domain: application/ y ui/ importan desde aquí, no de archivos sueltos.
export type { Assignee, Confirmation, Step, Task, TaskStatus } from './task/Task';
export { computeStatus } from './task/status';
export { DUE_SOON_THRESHOLD_MS, isDueSoon, minutesUntilDue, msUntilDue } from './task/dueSoon';
export { computeProgress } from './task/progress';
export type { Progress } from './task/progress';
export { STATUS_ORDER, countByStatus, groupForBoard } from './task/sort';
export type { TaskGroup } from './task/sort';
export { checkConfirmation, diffSteps, shouldAskToConfirmAfterSave } from './task/confirmation';
export type { ConfirmCheck, StepChange } from './task/confirmation';
export {
  DEFAULT_EVENT_TIMEZONE,
  calendarDayDiff,
  formatTime,
  relativeDay,
} from './time/relativeDay';
export type { RelativeDay } from './time/relativeDay';
export { isUnread } from './notice/Notice';
export type { Notice, NoticeData, NoticeType } from './notice/Notice';
export {
  NO_PANIC_THRESHOLD,
  computeUrgencySignal,
  countUrgency,
  pickUrgencyPhrase,
} from './notice/urgencySignal';
export type { UrgencyCounts, UrgencyPhrase, UrgencySignal } from './notice/urgencySignal';
export { isAdmin } from './user/User';
export type { Role, UserProfile } from './user/User';

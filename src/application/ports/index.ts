// Contrato front ↔ back (plan §1). Si cambia una firma, se actualiza primero la spec 00.
export type { AuthService, Session } from './AuthService';
export type { Clock } from './Clock';
export type { NoticeRepository } from './NoticeRepository';
export type { TaskInput, TaskRepository, TaskStepInput } from './TaskRepository';
export type { NewStudentInput, StudentInput, UserRepository } from './UserRepository';
export type { PlaceRepository } from './PlaceRepository';

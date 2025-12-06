import { base44 } from './base44Client';

// Note: AdmissionPeriod is merged into Batch in the new API
// For backward compatibility, we'll use Batch
export const AdmissionPeriod = base44.entities.Batch;

export const Application = base44.entities.Application;

export const Attendance = base44.entities.Attendance;

export const Examination = base44.entities.Examination;

export const ExamResult = base44.entities.ExamResult;

export const Resource = base44.entities.Resource;

export const SiteSettings = base44.entities.SiteSettings;

export const Asset = base44.entities.Asset;

export const Batch = base44.entities.Batch;

export const Announcement = base44.entities.Announcement;

export const Message = base44.entities.Message;

// auth sdk:
export const User = base44.auth;
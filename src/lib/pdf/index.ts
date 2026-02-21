// PDF Generation Library
// Export all PDF-related functionality

export {
    generateReportCardPDF,
    generateBatchReportCards,
    generateReportCardFilename,
    generateReportCardHTML,
    SCHOOL_CONFIG,
    GRADE_REMARKS,
    AFFECTIVE_LABELS,
    PSYCHOMOTOR_LABELS,
    DEFAULT_PDF_OPTIONS,
} from './report-card-pdf';

export type {
    SchoolInfo,
    StudentReportInfo,
    TermReportInfo,
    SubjectScoreReport,
    PsychomotorReport,
    AffectiveDomainReport,
    AttendanceReport,
    ReportCardData,
    ReportCardPDFOptions,
} from './types';

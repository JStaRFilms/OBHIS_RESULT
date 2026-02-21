// Report Card PDF Types

export interface SchoolInfo {
    name: string;
    address: string;
    email: string;
    phone: string;
    motto?: string;
    logo?: string;
}

export interface StudentReportInfo {
    id: string;
    name: string;
    regNo: string;
    class: string;
    house: string;
    photo?: string;
}

export interface TermReportInfo {
    id: string;
    session: string;
    name: string;
    nextTermBegins?: Date;
}

export interface SubjectScoreReport {
    subjectId: string;
    subjectName: string;
    subjectCode: string;
    ca1: number;
    ca2: number;
    ca3: number;
    exam: number;
    total: number;
    grade: string;
    remark: string;
}

export interface PsychomotorReport {
    handwriting: string;
    creativeActivities: string;
    physicalActivity: string;
    music: string;
}

export interface AffectiveDomainReport {
    punctuality: number;
    attentiveness: number;
    honesty: number;
    obedience: number;
    cooperation: number;
    selfControl: number;
    neatness: number;
    leadership: number;
    responsibility: number;
}

export interface AttendanceReport {
    timesSchoolOpened: number;
    timesPresent: number;
    timesAbsent: number;
}

export interface ReportCardData {
    school: SchoolInfo;
    student: StudentReportInfo;
    term: TermReportInfo;
    results: {
        scores: SubjectScoreReport[];
        totalScore: number;
        averageScore: number;
        position: number;
        totalStudents: number;
    };
    psychomotor?: PsychomotorReport;
    affectiveDomain?: AffectiveDomainReport;
    attendance?: AttendanceReport;
    comments: {
        teacher: string;
        teacherName: string;
        headTeacher?: string;
    };
    generatedAt: Date;
}

export interface ReportCardPDFOptions {
    format?: 'A4';
    margin?: {
        top: string;
        bottom: string;
        left: string;
        right: string;
    };
    printBackground?: boolean;
}

export const DEFAULT_PDF_OPTIONS: ReportCardPDFOptions = {
    format: 'A4',
    margin: {
        top: '10mm',
        bottom: '10mm',
        left: '10mm',
        right: '10mm',
    },
    printBackground: true,
};

// School configuration (can be moved to database later)
export const SCHOOL_CONFIG: SchoolInfo = {
    name: 'Olive Blessed Hands International School',
    address: 'Plot 1 Policia Street Federal Housing Estate M',
    email: 'obhschool@gmail.com',
    phone: '+234 903 476 6352',
    motto: 'Excellence in Education',
};

// Grade to remark mapping
export const GRADE_REMARKS: Record<string, string> = {
    A: 'EXCELLENT',
    B: 'V.GOOD',
    C: 'GOOD',
    D: 'AVERAGE',
    F: 'FAIL',
};

// Affective domain labels
export const AFFECTIVE_LABELS: { key: keyof AffectiveDomainReport; label: string }[] = [
    { key: 'punctuality', label: 'Punctuality' },
    { key: 'neatness', label: 'Neatness' },
    { key: 'attentiveness', label: 'Politeness' },
    { key: 'honesty', label: 'Honesty' },
    { key: 'cooperation', label: 'Teamwork' },
    { key: 'leadership', label: 'Leadership' },
    { key: 'selfControl', label: 'Attitude To School Work' },
    { key: 'obedience', label: 'Obedience' },
];

// Psychomotor labels
export const PSYCHOMOTOR_LABELS: { key: keyof PsychomotorReport; label: string }[] = [
    { key: 'creativeActivities', label: 'Creative Activities' },
    { key: 'physicalActivity', label: 'Handling Tools' },
    { key: 'handwriting', label: 'Hand Writing' },
    { key: 'physicalActivity', label: 'Physical Activity' },
    { key: 'music', label: 'Music' },
];

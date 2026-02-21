/**
 * Report Card Service - Business logic for report card generation
 * Uses Convex for data fetching
 */

import { ConvexHttpClient } from 'convex/browser';

// Initialize Convex client for server-side use
const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

// Types
export interface ReportCardDataResponse {
    student: {
        id: string;
        name: string;
        regNo: string;
        class: string;
        house: string;
    };
    term: {
        id: string;
        name: string;
        session: string;
        nextTermBegins?: number;
    };
    scores: Array<{
        subjectId: string;
        subjectName: string;
        subjectCode: string;
        ca1: number;
        ca2: number;
        ca3: number;
        exam: number;
        total: number;
        grade: string;
    }>;
    termResult: {
        totalScore: number;
        averageScore: number;
        position?: number;
        totalStudents?: number;
        psychomotor?: {
            handwriting?: string;
            creativeActivities?: string;
            physicalActivity?: string;
            music?: string;
        };
        affectiveDomain?: {
            punctuality: number;
            attentiveness: number;
            honesty: number;
            obedience: number;
            cooperation: number;
            selfControl: number;
            neatness: number;
            leadership: number;
            responsibility: number;
        };
        teacherComment?: string;
        headTeacherComment?: string;
        timesSchoolOpened?: number;
        timesPresent?: number;
    } | null;
    teacherName: string;
}

export interface StudentWithResult {
    id: string;
    regNo: string;
    name: string;
    class: string;
    hasResult: boolean;
    status: string | null;
    averageScore: number | null;
    position: number | null;
    hasHeadTeacherComment: boolean;
}

export const reportCardService = {
    /**
     * Get report card data for a student
     */
    async getReportCardData(studentId: string, termId: string): Promise<ReportCardDataResponse | null> {
        try {
            // Use any to bypass the strict type checking since convex is excluded from tsconfig
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const data = await (convex as any).query('scores:getReportCardData', { studentId, termId });
            return data as ReportCardDataResponse | null;
        } catch (error) {
            console.error('Error fetching report card data:', error);
            return null;
        }
    },

    /**
     * Get students with results for a class and term
     */
    async getStudentsWithResults(className: string, termId: string): Promise<StudentWithResult[]> {
        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const data = await (convex as any).query('scores:getStudentsWithResultsForClass', {
                className,
                termId
            });
            return data as StudentWithResult[];
        } catch (error) {
            console.error('Error fetching students with results:', error);
            return [];
        }
    },

    /**
     * Update head teacher comment
     */
    async updateHeadTeacherComment(
        studentId: string,
        termId: string,
        comment: string
    ): Promise<{ success: boolean }> {
        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            await (convex as any).mutation('scores:updateHeadTeacherComment', {
                studentId,
                termId,
                comment
            });
            return { success: true };
        } catch (error) {
            console.error('Error updating head teacher comment:', error);
            throw error;
        }
    },
};

/* eslint-disable */
/**
 * Generated data model types for Convex.
 *
 * USAGE:
 *  import { Id, Doc, TableNames } from "convex/_generated/dataModel";
 */
import type { DataModelFromSchemaDefinition } from "convex/server";
import type { defineSchema, defineTable } from "convex/server";
import type { v } from "convex/values";

// Schema definition types
type SchemaDefinition = {
    users: {
        name: string | undefined;
        email: string;
        role: string;
        isActive: boolean;
    };
    students: {
        regNo: string;
        firstName: string;
        lastName: string;
        middleName: string | undefined;
        dateOfBirth: number;
        gender: string;
        currentClass: string;
        house: string;
        address: string | undefined;
        bloodGroup: string | undefined;
        medicalConditions: string | undefined;
        isActive: boolean;
        admissionSession: string;
        userId: string | undefined;
    };
    parents: {
        userId: string;
        phone: string | undefined;
        address: string | undefined;
    };
    teachers: {
        userId: string;
        staffId: string;
        department: string | undefined;
    };
    studentParents: {
        studentId: string;
        parentId: string;
        relationship: string;
        isPrimary: boolean;
    };
    academicSessions: {
        name: string;
        startDate: number;
        endDate: number;
        isCurrent: boolean;
    };
    terms: {
        sessionId: string;
        name: string;
        startDate: number;
        endDate: number;
        nextTermBegins: number | undefined;
        isCurrent: boolean;
    };
    subjects: {
        name: string;
        code: string;
        category: string;
        ca1MaxScore: number;
        ca2MaxScore: number;
        ca3MaxScore: number;
        examMaxScore: number;
        isActive: boolean;
    };
    subjectAssignments: {
        teacherId: string;
        subjectId: string;
        sessionId: string;
        classes: string[];
    };
    gradingScales: {
        name: string;
        applicableClasses: string[];
        isDefault: boolean;
    };
    gradeRanges: {
        scaleId: string;
        grade: string;
        minScore: number;
        maxScore: number;
        remark: string;
    };
    subjectScores: {
        studentId: string;
        termId: string;
        subjectId: string;
        ca1: number;
        ca2: number;
        ca3: number;
        exam: number;
        total: number;
        grade: string;
        status: string;
        enteredById: string;
        submittedAt: number | undefined;
        approvedById: string | undefined;
        approvedAt: number | undefined;
        rejectedById: string | undefined;
        rejectedAt: number | undefined;
        rejectionReason: string | undefined;
    };
    termResults: {
        studentId: string;
        termId: string;
        totalScore: number;
        averageScore: number;
        position: number | undefined;
        totalStudents: number | undefined;
        status: string;
        psychomotor: {
            handwriting: string;
            creativeActivities: string;
            physicalActivity: string;
            music: string;
        } | undefined;
        affectiveDomain: {
            punctuality: number;
            attentiveness: number;
            honesty: number;
            obedience: number;
            cooperation: number;
            selfControl: number;
            neatness: number;
            leadership: number;
            responsibility: number;
        } | undefined;
        teacherComment: string | undefined;
        headTeacherComment: string | undefined;
        daysPresent: number | undefined;
        daysAbsent: number | undefined;
        timesPresent: number | undefined;
        timesSchoolOpened: number | undefined;
    };
};

// Table names
export type TableNames = keyof SchemaDefinition;

// Document type for a table
export type Doc<TableName extends TableNames> = SchemaDefinition[TableName] & {
    _id: Id<TableName>;
    _creationTime: number;
};

// ID type for a table
export type Id<TableName extends TableNames> = string & {
    __tableName: TableName;
};

// Data model type
export type DataModel = {
    [TableName in TableNames]: {
        doc: Doc<TableName>;
        tableNames: TableName;
        indexes: never;
        searchIndexes: never;
        vectorIndexes: never;
    };
};

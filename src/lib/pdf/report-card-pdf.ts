// Report Card PDF Generation using Puppeteer
// Server-side only - requires Node.js environment

import puppeteer from 'puppeteer';
import {
    ReportCardData,
    ReportCardPDFOptions,
    DEFAULT_PDF_OPTIONS,
} from './types';
import { generateReportCardHTML } from './report-card-template';

/**
 * Helper function to wait for a specified time
 */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Generates a PDF from report card data
 */
export async function generateReportCardPDF(
    data: ReportCardData,
    options: ReportCardPDFOptions = DEFAULT_PDF_OPTIONS
): Promise<Buffer> {
    const html = generateReportCardHTML(data);

    const browser = await puppeteer.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
        ],
    });

    try {
        const page = await browser.newPage();

        // Set content and wait for fonts to load
        await page.setContent(html, {
            waitUntil: ['networkidle0', 'load', 'domcontentloaded'],
        });

        // Wait a bit for fonts to render
        await wait(500);

        // Generate PDF
        const pdf = await page.pdf({
            format: options.format || 'A4',
            printBackground: options.printBackground ?? true,
            margin: options.margin || DEFAULT_PDF_OPTIONS.margin!,
        });

        return Buffer.from(pdf);
    } finally {
        await browser.close();
    }
}

/**
 * Generates multiple report cards and returns them as a Map
 */
export async function generateBatchReportCards(
    dataList: ReportCardData[],
    options: ReportCardPDFOptions = DEFAULT_PDF_OPTIONS
): Promise<Map<string, Buffer>> {
    const results = new Map<string, Buffer>();

    // Launch browser once for all PDFs
    const browser = await puppeteer.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
        ],
    });

    try {
        for (const data of dataList) {
            const html = generateReportCardHTML(data);
            const page = await browser.newPage();

            try {
                await page.setContent(html, {
                    waitUntil: ['networkidle0', 'load', 'domcontentloaded'],
                });

                await wait(300);

                const pdf = await page.pdf({
                    format: options.format || 'A4',
                    printBackground: options.printBackground ?? true,
                    margin: options.margin || DEFAULT_PDF_OPTIONS.margin!,
                });

                results.set(data.student.regNo, Buffer.from(pdf));
            } finally {
                await page.close();
            }
        }
    } finally {
        await browser.close();
    }

    return results;
}

/**
 * Generates a filename for the report card PDF
 */
export function generateReportCardFilename(
    studentRegNo: string,
    termName: string,
    session: string
): string {
    const sanitizedSession = session.replace(/\//g, '-');
    const sanitizedTerm = termName.toLowerCase();
    return `report-card-${studentRegNo}-${sanitizedTerm}-${sanitizedSession}.pdf`;
}

// Re-export types and template for convenience
export { generateReportCardHTML } from './report-card-template';
export * from './types';

// Report Card HTML Template Generator
// Generates HTML that matches the existing Excel format exactly

import {
    ReportCardData,
    SCHOOL_CONFIG,
    GRADE_REMARKS,
    AFFECTIVE_LABELS,
} from './types';

/**
 * Formats a date to a readable string
 */
function formatDate(date: Date | undefined): string {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

/**
 * Formats term name to display format
 */
function formatTermName(name: string): string {
    const termNames: Record<string, string> = {
        FIRST: 'First',
        SECOND: 'Second',
        THIRD: 'Third',
    };
    return termNames[name] || name;
}

/**
 * Converts rating number to letter for affective domain
 */
function ratingToLetter(rating: number): string {
    const letters: Record<number, string> = {
        5: 'A',
        4: 'B',
        3: 'C',
        2: 'D',
        1: 'E',
    };
    return letters[rating] || '';
}

/**
 * Generates the HTML for the report card
 */
export function generateReportCardHTML(data: ReportCardData): string {
    const { school, student, term, results, psychomotor, affectiveDomain, attendance, comments } = data;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Report Card - ${student.name}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Lora:wght@700&display=swap" rel="stylesheet">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Inter', Arial, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      background: white;
    }
    
    .school-name {
      font-family: 'Lora', serif;
    }
    
    .page-container {
      width: 210mm;
      min-height: 297mm;
      padding: 8mm;
      margin: 0 auto;
      background: white;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10px;
    }
    
    th, td {
      border: 1px solid #000;
      padding: 3px 5px;
    }
    
    .header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    
    .logo-placeholder {
      width: 80px;
      height: 80px;
      background: #dcfce7;
      border: 2px solid #16a34a;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    
    .logo-text {
      color: #166534;
      font-weight: bold;
      font-size: 10px;
      text-align: center;
      line-height: 1.2;
    }
    
    .school-info {
      text-align: center;
      flex: 1;
      padding: 0 16px;
    }
    
    .school-title {
      font-family: 'Lora', serif;
      font-size: 20px;
      font-weight: bold;
      color: #16a34a;
      text-transform: uppercase;
      line-height: 1.2;
      margin-bottom: 4px;
    }
    
    .school-address {
      font-size: 10px;
      font-weight: bold;
      text-transform: uppercase;
    }
    
    .school-contact {
      font-size: 9px;
    }
    
    .student-photo {
      width: 80px;
      height: 80px;
      background: #f3f4f6;
      border: 1px solid #9ca3af;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    
    .student-details {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 12px;
    }
    
    .details-table td {
      font-size: 10px;
      padding: 2px 6px;
    }
    
    .details-table td:first-child {
      width: 100px;
      font-weight: bold;
      background: #f9fafb;
    }
    
    .section-title {
      font-weight: bold;
      font-size: 11px;
      text-transform: uppercase;
      border-bottom: 2px solid black;
      display: inline-block;
      margin-bottom: 6px;
      padding-bottom: 2px;
    }
    
    .scores-table th {
      background: #f9fafb;
      font-size: 9px;
      text-align: center;
    }
    
    .scores-table td {
      text-align: center;
      font-size: 10px;
    }
    
    .scores-table td:first-child,
    .scores-table th:first-child {
      text-align: left;
    }
    
    .scores-table td:last-child,
    .scores-table th:last-child {
      text-align: left;
      width: 80px;
    }
    
    .two-column {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 12px;
    }
    
    .psychomotor-table td,
    .psychomotor-table th {
      font-size: 9px;
    }
    
    .psychomotor-table th {
      background: #f9fafb;
    }
    
    .grade-table {
      font-size: 9px;
    }
    
    .grade-table th {
      background: #f9fafb;
    }
    
    .attendance-table td,
    .attendance-table th {
      font-size: 9px;
    }
    
    .attendance-table th {
      background: #f9fafb;
    }
    
    .affective-table th {
      background: #f9fafb;
      font-size: 9px;
      text-align: center;
      width: 20px;
    }
    
    .affective-table td {
      font-size: 9px;
      text-align: center;
    }
    
    .affective-table td:first-child {
      text-align: left;
    }
    
    .rating-key {
      font-size: 8px;
      font-style: italic;
      color: #6b7280;
      margin-top: 4px;
    }
    
    .comments-section {
      border: 2px solid black;
      padding: 8px;
      margin-top: 12px;
      font-size: 10px;
    }
    
    .comment-row {
      margin-bottom: 6px;
      padding-bottom: 6px;
      border-bottom: 1px solid #d1d5db;
    }
    
    .comment-row:last-child {
      margin-bottom: 0;
      padding-bottom: 0;
      border-bottom: none;
    }
    
    .comment-label {
      font-weight: bold;
      margin-right: 8px;
    }
    
    .comment-text {
      font-style: italic;
    }
    
    .teacher-name {
      text-transform: uppercase;
    }
    
    .footer {
      margin-top: 16px;
      text-align: center;
      font-size: 9px;
      color: #9ca3af;
    }
    
    .grade-bold {
      font-weight: bold;
    }
    
    .total-bold {
      font-weight: bold;
    }
    
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      .page-container {
        width: 100%;
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="page-container">
    <!-- Header -->
    <div class="header">
      <div class="logo-placeholder">
        <span class="logo-text">OBHIS<br>LOGO</span>
      </div>
      
      <div class="school-info">
        <h1 class="school-title">${school.name}</h1>
        <p class="school-address">${school.address}</p>
        <p class="school-contact">Email: ${school.email} Tel: ${school.phone}</p>
      </div>
      
      <div class="student-photo">
        ${student.photo
            ? `<img src="${student.photo}" alt="Student" style="width: 100%; height: 100%; object-fit: cover;">`
            : '<span style="font-size: 8px; color: #9ca3af;">No Photo</span>'
        }
      </div>
    </div>
    
    <!-- Student Details -->
    <div class="student-details">
      <table class="details-table">
        <tr>
          <td>Name</td>
          <td style="font-weight: 600; text-transform: uppercase;">${student.name}</td>
        </tr>
        <tr>
          <td>Reg. No.</td>
          <td>${student.regNo}</td>
        </tr>
        <tr>
          <td>Class</td>
          <td style="text-transform: uppercase;">${student.class}</td>
        </tr>
        <tr>
          <td>Session</td>
          <td>${term.session}</td>
        </tr>
        <tr>
          <td>Term</td>
          <td style="text-transform: uppercase;">${formatTermName(term.name)}</td>
        </tr>
      </table>
      
      <table class="details-table">
        <tr>
          <td>House</td>
          <td style="text-transform: capitalize;">${student.house.toLowerCase()}</td>
        </tr>
        <tr>
          <td>Next Term Begins</td>
          <td>${formatDate(term.nextTermBegins)}</td>
        </tr>
        <tr>
          <td>Average</td>
          <td style="font-weight: bold;">${results.averageScore.toFixed(2)}</td>
        </tr>
        <tr>
          <td>Total</td>
          <td style="font-weight: bold;">${results.totalScore}</td>
        </tr>
      </table>
    </div>
    
    <!-- Examination Details -->
    <div>
      <h3 class="section-title">Examination Details</h3>
      <table class="scores-table">
        <thead>
          <tr>
            <th style="width: 35%;">Subject</th>
            <th>CA1 (20%)</th>
            <th>CA2 (20%)</th>
            <th>CA3 (20%)</th>
            <th>EXAM (40%)</th>
            <th>TOTAL (100)</th>
            <th>GRADE</th>
            <th>Remark</th>
          </tr>
        </thead>
        <tbody>
          ${results.scores.map(score => `
            <tr>
              <td>${score.subjectName}</td>
              <td>${score.ca1}</td>
              <td>${score.ca2}</td>
              <td>${score.ca3}</td>
              <td>${score.exam}</td>
              <td class="total-bold">${score.total}</td>
              <td class="grade-bold">${score.grade}</td>
              <td style="font-size: 9px;">${score.remark}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    
    <!-- Psychomotor & Affective, Grade Details -->
    <div class="two-column">
      <!-- Left Column -->
      <div>
        <!-- Psychomotor -->
        ${psychomotor ? `
        <div style="margin-bottom: 8px;">
          <table class="psychomotor-table">
            <tr>
              <th style="text-align: left;">PSYCHOMOTOR SKILL</th>
              <th style="width: 40px;">Rating</th>
            </tr>
            <tr>
              <td>Creative Activities</td>
              <td style="text-align: center;">${psychomotor.creativeActivities || '-'}</td>
            </tr>
            <tr>
              <td>Handling Tools</td>
              <td style="text-align: center;">${psychomotor.physicalActivity || '-'}</td>
            </tr>
            <tr>
              <td>Hand Writing</td>
              <td style="text-align: center;">${psychomotor.handwriting || '-'}</td>
            </tr>
            <tr>
              <td>Physical Activity</td>
              <td style="text-align: center;">${psychomotor.physicalActivity || '-'}</td>
            </tr>
            <tr>
              <td>Music</td>
              <td style="text-align: center;">${psychomotor.music || '-'}</td>
            </tr>
          </table>
        </div>
        ` : ''}
        
        <!-- Grading Scale -->
        <div style="margin-bottom: 8px;">
          <table class="grade-table">
            <tr>
              <th style="text-align: left;" colspan="2">GRADE DETAILS</th>
            </tr>
            <tr>
              <td style="width: 70px; font-weight: bold;">80% - 100%</td>
              <td>A Excellent</td>
            </tr>
            <tr>
              <td style="font-weight: bold;">70% - 79%</td>
              <td>B Very Good</td>
            </tr>
            <tr>
              <td style="font-weight: bold;">60% - 69%</td>
              <td>C Good</td>
            </tr>
            <tr>
              <td style="font-weight: bold;">50% - 59%</td>
              <td>D Average</td>
            </tr>
            <tr>
              <td style="font-weight: bold;">0% - 49%</td>
              <td>F Fail</td>
            </tr>
          </table>
        </div>
        
        <!-- Attendance -->
        ${attendance ? `
        <div>
          <table class="attendance-table">
            <tr>
              <th style="text-align: left;" colspan="2">Attendance</th>
            </tr>
            <tr>
              <td>No. of times opened</td>
              <td style="text-align: center; width: 40px;">${attendance.timesSchoolOpened}</td>
            </tr>
            <tr>
              <td>No. of time present</td>
              <td style="text-align: center;">${attendance.timesPresent}</td>
            </tr>
            <tr>
              <td>No. of time absent</td>
              <td style="text-align: center;">${attendance.timesAbsent}</td>
            </tr>
          </table>
        </div>
        ` : ''}
      </div>
      
      <!-- Right Column: Affective -->
      ${affectiveDomain ? `
      <div>
        <table class="affective-table">
          <thead>
            <tr>
              <th style="text-align: left;">AFFECTIVE DOMAIN</th>
              <th>A</th>
              <th>B</th>
              <th>C</th>
              <th>D</th>
              <th>E</th>
            </tr>
          </thead>
          <tbody>
            ${AFFECTIVE_LABELS.map(({ key, label }) => {
            const rating = affectiveDomain[key];
            const letter = ratingToLetter(rating);
            return `
                <tr>
                  <td>${label}</td>
                  <td>${letter === 'A' ? '•' : ''}</td>
                  <td>${letter === 'B' ? '•' : ''}</td>
                  <td>${letter === 'C' ? '•' : ''}</td>
                  <td>${letter === 'D' ? '•' : ''}</td>
                  <td>${letter === 'E' ? '•' : ''}</td>
                </tr>
              `;
        }).join('')}
          </tbody>
        </table>
        <p class="rating-key">* Rating Key: A=5 (Excellent), E=1 (Poor)</p>
      </div>
      ` : '<div></div>'}
    </div>
    
    <!-- Footer Comments -->
    <div class="comments-section">
      <div class="comment-row">
        <span class="comment-label">Class Teacher:</span>
        <span class="teacher-name">${comments.teacherName}</span>
      </div>
      <div class="comment-row">
        <span class="comment-label">Class Teacher's Comment:</span>
        <span class="comment-text">${comments.teacher || 'No comment provided.'}</span>
      </div>
      <div class="comment-row">
        <span class="comment-label">Head Teacher's Comment:</span>
        <span class="comment-text">${comments.headTeacher || 'No comment provided.'}</span>
      </div>
    </div>
    
    <div class="footer">
      Generated by OBHIS-RMS • ${formatDate(data.generatedAt)}
    </div>
  </div>
</body>
</html>`;
}

export const SYNTHETIC_EMAIL_ANALYSIS = {
  sourceId: 'synthetic-cs2040-project-brief-001',
  subject: 'CS2040 project checkpoint and consultation details',
  sender: 'Synthetic Lecturer <lecturer@example.test>',
  summary: 'The project checkpoint requires a short progress submission, and optional consultation slots are available before the deadline.',
  keyInformation: [
    'Submit one PDF containing the current design and a short progress reflection.',
    'Name the file using the student number followed by “checkpoint”.',
    'Consultation is optional and must be booked separately.',
  ],
  importantDates: [
    { description: 'Project checkpoint deadline', date: '2026-12-18' },
    { description: 'Last day to request a consultation', date: '2026-12-16' },
  ],
  suggestedActions: [
    { id: 'prepare-checkpoint', title: 'Prepare the CS2040 project checkpoint PDF', deadline: '2026-12-18' },
    { id: 'book-consultation', title: 'Decide whether to book a project consultation', deadline: null },
  ],
  priority: 'high',
  sourceReference: 'synthetic://personalflow/day-3/sample-email',
}

export const SYNTHETIC_EMAIL_ANALYSIS_JSON = JSON.stringify(SYNTHETIC_EMAIL_ANALYSIS, null, 2)

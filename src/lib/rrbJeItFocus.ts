/**
 * RRB JE (Information Technology) — focus areas aligned with the usual CBT-1 / CBT-2 pattern:
 * CBT-1: Mathematics, GI & Reasoning, General Awareness, General Science.
 * CBT-2: GA, Physics & Chemistry, Basics of Computers, Environment, plus IT technical (DBMS, OS/networks, programming, web, SE, DSA).
 * Sources: RRB JE notification–style breakdowns (e.g. Testbook, Jagran Josh, carrier sites summarizing section weights).
 */

export type RrbJeItFocusArea = {
  /** Primary label shown when no DB subject matches */
  syllabusTitle: string;
  /** Short context line under the title */
  detail: string;
  /** Lowercase tokens to match user's `subjects.name` */
  matchKeywords: string[];
};

export const RRB_JE_IT_FOCUS_AREAS: RrbJeItFocusArea[] = [
  {
    syllabusTitle: 'Mathematics',
    detail: 'CBT-1 · Number systems, time & work, profit/loss, mensuration (~30 Q)',
    matchKeywords: ['math', 'mathematics', 'quant', 'aptitude', 'numerical'],
  },
  {
    syllabusTitle: 'General Intelligence & Reasoning',
    detail: 'CBT-1 · Analogies, coding-decoding, series, Venn diagrams (~25 Q)',
    matchKeywords: ['reasoning', 'logic', 'intelligence', 'verbal', 'non-verbal'],
  },
  {
    syllabusTitle: 'General Awareness',
    detail: 'CBT-1 & CBT-2 · History, polity, economy, current affairs (~15 Q each stage)',
    matchKeywords: ['awareness', 'gk', 'general knowledge', 'current affairs', 'polity'],
  },
  {
    syllabusTitle: 'General Science',
    detail: 'CBT-1 · Physics, chemistry, life science basics (~30 Q)',
    matchKeywords: ['general science', 'science', 'biology', 'life science'],
  },
  {
    syllabusTitle: 'Physics & Chemistry',
    detail: 'CBT-2 · Applied basics (~15 Q)',
    matchKeywords: ['physics', 'chemistry', 'physical science'],
  },
  {
    syllabusTitle: 'Basics of Computers & Applications',
    detail: 'CBT-2 · Hardware, software, MS Office, internet (~10 Q)',
    matchKeywords: ['computer application', 'computer basics', 'ms office', 'ict', 'fundamentals of computer'],
  },
  {
    syllabusTitle: 'Environment & Pollution Control',
    detail: 'CBT-2 · Climate, waste, sustainability (~10 Q)',
    matchKeywords: ['environment', 'pollution', 'ecology', 'sustainable'],
  },
  {
    syllabusTitle: 'Programming (C / C++ / Java / Python)',
    detail: 'CBT-2 Technical IT · Syntax, OOP, debugging',
    matchKeywords: [
      'programming',
      'python',
      'java',
      'c++',
      'cpp',
      'coding',
      'language',
      'computer science',
      'information technology',
    ],
  },
  {
    syllabusTitle: 'DBMS & SQL',
    detail: 'CBT-2 Technical IT · RDBMS, normalization, queries',
    matchKeywords: ['dbms', 'database', 'sql', 'rdbms', 'normalization', 'query'],
  },
  {
    syllabusTitle: 'Operating Systems & Networks',
    detail: 'CBT-2 Technical IT · OS concepts, TCP/IP, security basics',
    matchKeywords: [
      'operating system',
      'operating systems',
      'networking',
      'computer network',
      'network security',
      'tcp',
    ],
  },
  {
    syllabusTitle: 'Data Structures & Algorithms',
    detail: 'CBT-2 Technical IT · Arrays, trees, graphs, complexity',
    matchKeywords: ['data structure', 'dsa', 'algorithm', 'complexity'],
  },
  {
    syllabusTitle: 'Web Technologies',
    detail: 'CBT-2 Technical IT · HTML, CSS, JavaScript, HTTP',
    matchKeywords: ['web', 'html', 'css', 'javascript', 'frontend', 'http'],
  },
  {
    syllabusTitle: 'Software Engineering & SDLC',
    detail: 'CBT-2 Technical IT · Models, testing, design',
    matchKeywords: ['software engineering', 'sdlc', 'testing', 'agile', 'design pattern'],
  },
];

function localDayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0);
  const diffMs = d.getTime() - start.getTime();
  return Math.floor(diffMs / 86400000);
}

export function getTodaysRrbJeItFocusArea(date = new Date()): RrbJeItFocusArea {
  const idx = localDayOfYear(date) % RRB_JE_IT_FOCUS_AREAS.length;
  return RRB_JE_IT_FOCUS_AREAS[idx]!;
}

type SubjectRow = { name: string; total_topics?: number | null };

/**
 * Prefer a user subject whose name overlaps syllabus keywords; otherwise use syllabus title.
 */
export function resolveTodaysFocusDisplay(
  area: RrbJeItFocusArea,
  subjects: SubjectRow[] | null | undefined
): { headline: string; examContext: string; footnote: string | null } {
  if (!subjects?.length) {
    return {
      headline: area.syllabusTitle,
      examContext: area.detail,
      footnote: 'Add subjects in your planner to match focus to your courses.',
    };
  }

  const normalized = subjects.map((s) => ({
    ...s,
    lower: s.name.toLowerCase(),
  }));

  let best: { subject: SubjectRow; score: number } | null = null;

  for (const s of normalized) {
    let score = 0;
    const n = ` ${s.lower} `;
    for (const kw of area.matchKeywords) {
      const k = kw.toLowerCase().trim();
      if (!k) continue;
      if (s.lower.includes(k) || n.includes(` ${k} `)) score += 2;
    }
    const titlePart = area.syllabusTitle.toLowerCase();
    if (s.lower.includes(titlePart) || titlePart.includes(s.lower)) score += 4;
    if (score > 0 && (!best || score > best.score)) {
      best = { subject: s, score };
    }
  }

  const headline = best?.subject.name ?? area.syllabusTitle;
  const examContext = area.detail;

  const total = best?.subject.total_topics;
  let footnote: string | null = null;
  if (typeof total === 'number' && total > 0) {
    footnote = `${total} topic${total === 1 ? '' : 's'} in this subject`;
  } else if (best) {
    footnote = 'Set topic counts on this subject to track progress.';
  }

  return { headline, examContext, footnote };
}

# Claude study guide

An independent study classroom for the [Claude certification program](https://anthropic-partners.skilljar.com/page/partner-certifications). [Open the study index](https://curso-claude-web.vercel.app/es/ruta).

| Exam | Current guide | Domains | Topics | Items per practice form |
| --- | --- | ---: | ---: | ---: |
| Associate Foundations | 1.1 | 6 | 21 | 70 |
| Developer Foundations | 1.1 | 8 | 24 | 70 |
| Developer Professional | 1.0 | 8 | 25 | 70 |
| Architect Foundations | 1.2 | 5 | 30 | 60 |
| Architect Professional | 1.1 | 7 | 39 | 70 |

The December 2026 catalog includes topic-level page references to the official guides. Architect Foundations uses the 30 numbered task statements as its units. The knowledge and skill bullets under those statements are not counted as separate lessons. The four July 2026 editions retain their original content and deep links. The Architect Foundations November revision concerned administration.

The interface, introductions and interactive labs are available in Spanish, English, French and Japanese. The expanded topic notes are in Spanish. Practice uses English terminology. Each of 180 original incidents supports four decision, diagnosis or verification exercises. Forms A and B reuse situations with different questions. This material is designed for preparation and does not predict a scaled score.

## Development

Use Node.js 22 or newer and the committed lockfile.

```sh
npm ci
npm run dev
npm run audit:study
npm run build
npm start
```

The public checkout includes everything required for the build. The optional historical content importer is for maintainers with access to the original Markdown sources. It is not needed for regular development or deployment.

- Update edition metadata, domain weights, quotas and page references in `src/content/editions.json`. A changed topic order requires reviewing the mapping in `src/lib/academy.ts`.
- Each incident contains the observed problem, intervention, verification, flawed alternative and Spanish rationale. Keep the primary cases in objective order. Add supplemental cases with explicit mappings.
- Run the audit after changing a guide. It checks each objective against written notes and both simulated forms, validates keys, quotas, coverage and archive presence, and exercises the lab mapping.
- Verify the home, study path, lesson, quiz, archive and backup at desktop and mobile widths. Storage stays local to the browser. Export preserves current and July records separately.

See the official program for eligibility, terms, pricing and registration. This project is independent of Anthropic.

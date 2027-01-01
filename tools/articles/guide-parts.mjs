// Small pieces shared by the printing guides (UCM-GUIDES-01).
export const GS1 = 'https://ref.gs1.org/standards/genspecs/';
export const page = (slug, text) => `<a href="./${slug}.html">${text}</a>`;

/** Keeps a number and its unit on one line in a narrow table. */
const keep = (text) => text.replace(/ (?=mm|cm|in\)|× )/g, '&nbsp;');

/** A table whose first column names the row. `label` is what screen readers call it. */
export const table = (label, head, rows) => `
        <div class="article-table-wrap" role="region" aria-label="${label}" tabindex="0"><table class="article-table">
          <thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
          <tbody>
${rows.map(([first, ...rest]) => `            <tr><th scope="row">${first}</th>${rest.map((c) => `<td>${keep(c)}</td>`).join('')}</tr>`).join('\n')}
          </tbody>
        </table></div>`;

/** Four columns of sizes fit a phone without sideways scrolling. */
export const PHONE_TABLES = '@media (max-width: 600px) { .article-table th, .article-table td { padding: 0.5rem 0.35rem; font-size: 0.8rem; } .article-table th { font-size: 0.7rem; letter-spacing: 0; text-transform: none; } }';

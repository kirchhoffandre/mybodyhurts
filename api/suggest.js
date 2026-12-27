/**
 * Receives the suggestion form and files each suggestion as an issue in a private GitHub repository. Runs on Vercel.
 * Settings (Vercel > Project > Settings > Environment Variables):
 *   SUGGESTIONS_REPO   owner/name of a PRIVATE repository: people may write health details even when asked not to
 *   SUGGESTIONS_TOKEN  fine-grained GitHub token for that one repository, permission "Issues: read and write"
 * Without them the app does not show the form.
 */
const KINDS = { wrong: 'Mistake', missing: 'Missing', idea: 'Idea' };
const answer = (status) => new Response(null, { status, headers: { 'cache-control': 'no-store' } });
const ready = () => /^[\w.-]+\/[\w.-]+$/.test(process.env.SUGGESTIONS_REPO || '') && !!process.env.SUGGESTIONS_TOKEN;
const line = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** Lets the app ask whether the form can be offered. */
export function GET() {
  return answer(ready() ? 204 : 503);
}

export async function POST(request) {
  if (!ready()) return answer(503);
  // only from the app itself, not from forms on other sites
  let from = '';
  try {
    from = new URL(request.headers.get('origin')).host;
  } catch {}
  if (!from || from !== request.headers.get('host')) return answer(403);

  let d;
  try {
    const raw = await request.text();
    if (raw.length > 20000) return answer(413);
    d = JSON.parse(raw);
  } catch {
    return answer(400);
  }
  if (!d || typeof d !== 'object') return answer(400);
  if (d.website) return answer(201); // a field people cannot see: only programs fill it in
  const text = typeof d.text === 'string' ? d.text.trim() : '',
    about = line(d.about, 160);
  if (!Object.hasOwn(KINDS, d.kind) || text.length < 5 || text.length > 2000) return answer(400);

  // In a code block nothing of it can become a link, a picture or a mention. The fence is longer than any inside the text.
  const fence = '`'.repeat(Math.max(3, ...(text.match(/`+/g) || []).map((q) => q.length + 1)));
  const issue = {
    title: `${KINDS[d.kind]}: ${line([about, text].filter(Boolean).join(' - '), 90)}`,
    body: [
      `About: \`${about.replaceAll('`', "'") || '-'}\``,
      `Language of the app: ${d.lang === 'de' ? 'German' : 'English'}`,
      '',
      fence + 'text',
      text,
      fence,
    ].join('\n'),
  };
  try {
    const r = await fetch(`https://api.github.com/repos/${process.env.SUGGESTIONS_REPO}/issues`, {
      method: 'POST',
      headers: {
        accept: 'application/vnd.github+json',
        authorization: `Bearer ${process.env.SUGGESTIONS_TOKEN}`,
        'content-type': 'application/json',
        'user-agent': 'suggestion-form',
        'x-github-api-version': '2022-11-28',
      },
      body: JSON.stringify(issue),
      signal: AbortSignal.timeout(8000),
    });
    if (r.status === 201) return answer(201);
    console.error('GitHub did not take the suggestion:', r.status);
  } catch (e) {
    console.error('GitHub could not be reached:', e.name);
  }
  return answer(502);
}

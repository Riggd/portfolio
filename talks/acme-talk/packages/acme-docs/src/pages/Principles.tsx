import { Page, Section } from '../app/Page';
import { Tag } from '../app/Tag';
import { rules } from '../data/rules';

const toc = [
  { id: 'principles', title: 'Principles' },
  { id: 'token-rules', title: 'Token rules' },
  { id: 'error-categories', title: 'Error categories' },
];

const detectTone = { yes: 'success', partly: 'warning', no: 'neutral' } as const;
const detectLabel = { yes: 'Linter: yes', partly: 'Linter: partly', no: 'Linter: no' } as const;

export function Principles() {
  const ruleGroups = rules.categories
    .map((c) => ({ category: c, items: rules.tokens.rules.filter((r) => r.category === c.id) }))
    .filter((g) => g.items.length > 0);

  return (
    <Page
      path="/principles"
      eyebrow="Getting started"
      title="Principles"
      toc={toc}
      lead={
        <p>
          How to build with Acme. These come straight from <code>acme.rules.json</code>, the same file the linter, the
          review prompts and the agent context are generated from.
        </p>
      }
    >
      <Section id="principles" title="Principles">
        <ol className="principles">
          {rules.principles.map((p, i) => (
            <li key={i}>
              <span className="principles__num" aria-hidden="true">
                {i + 1}
              </span>
              <p>{p}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="token-rules"
        title="Token rules"
        lead={<p>Rules for styling with tokens, grouped by the error category a violation falls into.</p>}
      >
        {ruleGroups.map(({ category, items }) => (
          <div key={category.id} className="rule-group">
            <h3>
              {category.name} <code className="muted-code">{category.id}</code>
            </h3>
            <ul className="rule-list">
              {items.map((r) => (
                <li key={r.id}>
                  <p>{r.rule}</p>
                  <code className="muted-code">{r.id}</code>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p>
          Spacing scale: {rules.tokens.spacingScale.map((s, i) => (
            <span key={s}>
              {i ? ', ' : ''}
              <code>{s}</code>
            </span>
          ))}
          .
        </p>
      </Section>

      <Section
        id="error-categories"
        title="Error categories"
        lead={<p>The {rules.categories.length} ways a screen can break the rules. Reviews and the adherence bench score against these.</p>}
      >
        <div className="category-list">
          {rules.categories.map((c) => (
            <article key={c.id} className="category-card" aria-labelledby={`cat-${c.id}`}>
              <header>
                <h3 id={`cat-${c.id}`}>{c.name}</h3>
                <Tag tone={detectTone[c.linterDetectable as keyof typeof detectTone] ?? 'neutral'}>
                  {detectLabel[c.linterDetectable as keyof typeof detectLabel] ?? c.linterDetectable}
                </Tag>
              </header>
              <p>{c.question}</p>
              <p className="category-card__example">
                <span className="muted">Example: </span>
                <code>{c.example}</code>
              </p>
            </article>
          ))}
        </div>
      </Section>
    </Page>
  );
}

// Parses .feature files and runs their scenarios against step definitions.
import { AstBuilder, GherkinClassicTokenMatcher, Parser } from "@cucumber/gherkin";
import { IdGenerator } from "@cucumber/messages";

export function parseFeature(source, uri) {
  const parser = new Parser(new AstBuilder(IdGenerator.uuid()), new GherkinClassicTokenMatcher());
  const doc = parser.parse(source);
  const feature = doc.feature;
  if (!feature) throw new Error(`${uri}: no Feature`);
  const background = feature.children.find(c => c.background)?.background?.steps ?? [];
  const scenarios = feature.children.filter(c => c.scenario).map(c => c.scenario);
  return {
    uri, name: feature.name, description: feature.description?.trim() ?? "",
    scenarios: scenarios.map(s => ({
      name: s.name,
      steps: [...background, ...s.steps].map(st => ({
        keyword: st.keyword.trim(), text: st.text, docString: st.docString?.content,
      })),
    })),
  };
}

export async function runScenario(scenario, steps, world) {
  for (const step of scenario.steps) {
    const def = steps.find(([re]) => re.test(step.text));
    if (!def) throw new Error(`No step definition for: ${step.keyword} ${step.text}`);
    const match = step.text.match(def[0]);
    try {
      await def[1](world, ...match.slice(1), step.docString);
    } catch (error) {
      error.message = `${step.keyword} ${step.text}\n${error.message}`;
      throw error;
    }
  }
}

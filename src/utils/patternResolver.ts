import { OperationInfo } from '../types/OperationInfo.js';

export const PRESETS: Record<string, string> = {
  reactApolloHooks: 'use${Name}${Type}',
  camelCase: '${camelName}',
  rawOperationName: '${name}',
  documentVariable: '${Name}Document',
};

export function resolvePatterns(patterns?: string[]): string[] {
  if (!patterns || patterns.length === 0) {
    return [PRESETS.reactApolloHooks];
  }

  const resolved: string[] = [];

  for (const entry of patterns) {
    if (entry in PRESETS) {
      resolved.push(PRESETS[entry]);
    } else if (entry.includes('${')) {
      resolved.push(entry);
    } else {
      console.warn(
        `gqlPrune: Unknown usage pattern "${entry}" — not a known preset and contains no \${...} template variables. Skipping.`,
      );
    }
  }

  return resolved;
}

export function expandTemplate(template: string, op: OperationInfo): string {
  const variables: Record<string, string> = {
    name: op.name,
    Name: op.name,
    camelName: op.name.charAt(0).toLowerCase() + op.name.slice(1),
    type: op.type,
    Type: op.type.charAt(0).toUpperCase() + op.type.slice(1),
  };

  return template.replace(/\$\{(\w+)\}/g, (match, varName) => {
    if (varName in variables) {
      return variables[varName];
    }
    console.warn(
      `gqlPrune: Unknown template variable "\${${varName}}" in pattern "${template}". Leaving unexpanded.`,
    );
    return match;
  });
}

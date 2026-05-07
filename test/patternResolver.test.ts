import { PRESETS, resolvePatterns, expandTemplate } from '../src/utils/patternResolver';
import { OperationInfo } from '../src/types/OperationInfo';

let originalConsoleWarn: any;

beforeAll(() => {
  originalConsoleWarn = console.warn;
  console.warn = jest.fn();
});

afterEach(() => {
  (console.warn as jest.Mock).mockClear();
});

afterAll(() => {
  console.warn = originalConsoleWarn;
});

describe('PRESETS', () => {
  it('should contain reactApolloHooks preset', () => {
    expect(PRESETS.reactApolloHooks).toBe('use${Name}${Type}');
  });

  it('should contain camelCase preset', () => {
    expect(PRESETS.camelCase).toBe('${camelName}');
  });

  it('should contain rawOperationName preset', () => {
    expect(PRESETS.rawOperationName).toBe('${name}');
  });

  it('should contain documentVariable preset', () => {
    expect(PRESETS.documentVariable).toBe('${Name}Document');
  });
});

describe('resolvePatterns', () => {
  it('should return default reactApolloHooks when called with undefined', () => {
    expect(resolvePatterns(undefined)).toEqual(['use${Name}${Type}']);
  });

  it('should return default reactApolloHooks when called with empty array', () => {
    expect(resolvePatterns([])).toEqual(['use${Name}${Type}']);
  });

  it('should expand known preset names to templates', () => {
    expect(resolvePatterns(['camelCase'])).toEqual(['${camelName}']);
  });

  it('should pass through custom templates unchanged', () => {
    expect(resolvePatterns(['${Name}Hook'])).toEqual(['${Name}Hook']);
  });

  it('should handle mix of presets and custom templates', () => {
    expect(resolvePatterns(['reactApolloHooks', '${camelName}Fn'])).toEqual([
      'use${Name}${Type}',
      '${camelName}Fn',
    ]);
  });

  it('should warn and skip entries that are neither preset nor template', () => {
    const result = resolvePatterns(['notAPreset']);
    expect(result).toEqual([]);
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('notAPreset'),
    );
  });
});

describe('expandTemplate', () => {
  const op: OperationInfo = {
    name: 'UpdateBlackbaudSchoolLevels',
    type: 'mutation',
    filePath: './test.gql',
  };

  it('should expand ${name} to raw operation name', () => {
    expect(expandTemplate('${name}', op)).toBe('UpdateBlackbaudSchoolLevels');
  });

  it('should expand ${Name} to raw operation name (PascalCase alias)', () => {
    expect(expandTemplate('${Name}', op)).toBe('UpdateBlackbaudSchoolLevels');
  });

  it('should expand ${camelName} to first-letter-lowercased name', () => {
    expect(expandTemplate('${camelName}', op)).toBe('updateBlackbaudSchoolLevels');
  });

  it('should expand ${type} to lowercase operation type', () => {
    expect(expandTemplate('${type}', op)).toBe('mutation');
  });

  it('should expand ${Type} to PascalCase operation type', () => {
    expect(expandTemplate('${Type}', op)).toBe('Mutation');
  });

  it('should expand the full reactApolloHooks template', () => {
    expect(expandTemplate('use${Name}${Type}', op)).toBe(
      'useUpdateBlackbaudSchoolLevelsMutation',
    );
  });

  it('should expand documentVariable template', () => {
    expect(expandTemplate('${Name}Document', op)).toBe(
      'UpdateBlackbaudSchoolLevelsDocument',
    );
  });

  it('should warn and leave unknown variables unexpanded', () => {
    const result = expandTemplate('${unknownVar}', op);
    expect(result).toBe('${unknownVar}');
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('unknownVar'),
    );
  });

  it('should handle templates with mixed known and unknown variables', () => {
    const result = expandTemplate('${Name}_${unknownVar}', op);
    expect(result).toBe('UpdateBlackbaudSchoolLevels_${unknownVar}');
  });
});

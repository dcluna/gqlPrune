import inquirer from 'inquirer';
import yaml from 'js-yaml';
import fs from 'fs';

export async function generateConfig() {
  const questions = [
    {
      type: 'input',
      name: 'graphqlDir',
      message: 'Enter the path to your GraphQL directory:',
      default: './path/to/graphql',
    },
    {
      type: 'input',
      name: 'srcDir',
      message: 'Enter the path to your source directory:',
      default: './path/to/src',
    },
    {
      type: 'input',
      name: 'excludedFolders',
      message: 'Enter the folders to exclude (comma separated if multiple):',
      default: 'node_modules',
      filter: (input: string) =>
        input.split(',').map((folder) => folder.trim()),
    },
    {
      type: 'input',
      name: 'usagePatterns',
      message:
        'Usage patterns to check (comma separated).\n' +
        '  Presets: reactApolloHooks, camelCase, rawOperationName, documentVariable\n' +
        '  Custom: use ${...} templates like "use${Name}Document"\n' +
        '  Default:',
      default: 'reactApolloHooks',
      filter: (input: string) =>
        input.split(',').map((p) => p.trim()),
    },
  ];

  const answers = await inquirer.prompt(questions);

  // Write the answers to a configuration file
  fs.writeFileSync('./gqlPrune.config.yaml', yaml.dump(answers));
  console.log('Configuration generated successfully!');
}

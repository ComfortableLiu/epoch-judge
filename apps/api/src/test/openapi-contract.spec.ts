import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

const root = path.resolve(__dirname, '../../../..');

function sourceFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(file) : [file];
  });
}

describe('OpenAPI response contract', () => {
  it('declares required properties and primitive types on every response DTO', () => {
    const files = sourceFiles(path.join(root, 'apps/api/src')).filter(
      (file) => file.endsWith('-responses.dto.ts') || file.endsWith('users-stats.dto.ts'),
    );
    const violations: string[] = [];

    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
      const relative = path.relative(root, file);

      function visit(node: ts.Node): void {
        if (ts.isPropertyDeclaration(node) && node.type) {
          const owner = node.parent;
          if (ts.isClassDeclaration(owner) && owner.name?.text === 'SolvedProblemsQueryDto') {
            return;
          }
          const decorators = ts.getDecorators(node) ?? [];
          for (const decorator of decorators) {
            if (!ts.isCallExpression(decorator.expression)) continue;
            const name = decorator.expression.expression.getText(sf);
            if (name !== 'ApiProperty' && name !== 'ApiPropertyOptional') continue;
            const location = `${relative}:${sf.getLineAndCharacterOfPosition(node.pos).line + 1} ${node.name.getText(sf)}`;
            if (name === 'ApiPropertyOptional') {
              violations.push(`${location} uses ApiPropertyOptional for a required response field`);
            }
            const options = decorator.expression.arguments[0];
            const optionText = options?.getText(sf) ?? '';
            const propertyType = node.type!.getText(sf).replace(/\s/g, '');
            const primitive = /^(string|number|boolean)(\|null)?$/.test(propertyType)
              ? propertyType.replace('|null', '')
              : /Value$|^ContestStatus$|^ProblemPassStatus$|^'.*'$/.test(propertyType)
                ? 'string'
                : null;
            if (primitive) {
              const expected = primitive[0].toUpperCase() + primitive.slice(1);
              if (!new RegExp(`type\\s*:\\s*${expected}\\b`).test(optionText)) {
                violations.push(`${location} needs type: ${expected}`);
              }
              if (propertyType.includes('|null') && !/nullable\s*:\s*true/.test(optionText)) {
                violations.push(`${location} needs nullable: true`);
              }
            }
          }
        }
        ts.forEachChild(node, visit);
      }
      visit(sf);
    }

    expect(violations.slice(0, 40)).toEqual([]);
  });

  it('uses actual Nest default status codes for these POST endpoints', () => {
    const document = JSON.parse(
      fs.readFileSync(path.join(root, 'docs/openapi.json'), 'utf8'),
    );
    const paths = [
      '/auth/login',
      '/auth/refresh',
      '/classes/join',
      '/contests/{number}/verify-password',
      '/admin/rejudge/candidates',
      '/admin/rejudge/preview',
      '/admin/rejudge',
    ];

    for (const route of paths) {
      expect(document.paths[route]?.post?.responses).toHaveProperty('201');
    }
  });

  it('keeps nullable primitives and always-present fields aligned in generated schemas', () => {
    const document = JSON.parse(
      fs.readFileSync(path.join(root, 'docs/openapi.json'), 'utf8'),
    );
    const schemas = document.components.schemas;

    expect(schemas.HomeworkListItemResponseDto.properties.completedProblems).toMatchObject({
      type: 'number',
      nullable: true,
    });
    expect(schemas.ProblemListItemResponseDto.properties.createdById).toMatchObject({
      type: 'string',
      nullable: true,
    });
    expect(schemas.ContestScoreboardRowResponseDto.required).toEqual(
      expect.arrayContaining(['score', 'solved', 'penalty']),
    );
    expect(schemas.SubmissionDetailResponseDto.required).toContain('sourceCode');
    expect(schemas.SubmitContextResponseDto.required).toContain('contest');
  });
});

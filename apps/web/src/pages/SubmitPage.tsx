import { useMutation, useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Form, Select } from 'antd';
import { appMessage } from '../lib/app-message';
import { useEffect, type ReactNode } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { createSubmission, type CreateSubmissionRequest } from '../api/submissions';
import { getSubmitContext } from '../api/problems';
import type { CreateSubmissionResponse, JudgeModeValue, LanguageValue, SubmitContextResponse } from '@epoch-judge/shared';
import { CodeEditor } from '../components/CodeEditor';
import { useBreadcrumbLabel } from '../contexts/BreadcrumbContext';

const LANGS = ['JAVASCRIPT', 'PYTHON', 'JAVA', 'C', 'CPP', 'GO', 'RUST', 'KOTLIN'] as const;
const TEMPLATES: Record<string, string> = {
  JAVASCRIPT:
    'import fs from "node:fs";\nconst [a, b] = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\nconsole.log(a + b);\n',
  PYTHON: 'a, b = map(int, input().split())\nprint(a + b)\n',
  JAVA: `import java.util.*;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    System.out.println(sc.nextInt() + sc.nextInt());
  }
}
`,
  C: '#include <stdio.h>\nint main() { int a,b; if(scanf("%d %d",&a,&b)==2) printf("%d\\n", a+b); return 0; }\n',
  CPP: '#include <iostream>\nusing namespace std;\nint main() { int a,b; cin>>a>>b; cout<<a+b<<endl; return 0; }\n',
  GO: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvar a, b int\n\tfmt.Scan(&a, &b)\n\tfmt.Println(a + b)\n}\n',
  RUST: 'use std::io::Read;\n\nfn main() {\n\tlet mut input = String::new();\n\tstd::io::stdin().read_to_string(&mut input).unwrap();\n\tlet mut iter = input.split_whitespace();\n\tlet a: i64 = iter.next().unwrap().parse().unwrap();\n\tlet b: i64 = iter.next().unwrap().parse().unwrap();\n\tprintln!("{}", a + b);\n}\n',
  KOTLIN: 'fun main() {\n\tval (a, b) = readLine()!!.split(" ").map { it.toInt() }\n\tprintln(a + b)\n}\n',
};

type SubmitContext = SubmitContextResponse;

export function SubmitPage(): ReactNode {
  const { number } = useParams();
  const [searchParams] = useSearchParams();
  const contestId = searchParams.get('contestId') ?? undefined;
  const nav = useNavigate();
  const { t } = useTranslation();
  const [form] = Form.useForm();

  const ctx = useQuery({
    queryKey: ['submit-context', number, contestId],
    queryFn: (): Promise<SubmitContextResponse> => getSubmitContext(number!, contestId),
    enabled: Boolean(number),
  });

  useBreadcrumbLabel(ctx.data?.title ?? (number ? `#${number}` : undefined));

  useEffect(() => {
    if (!ctx.data) return;
    const lang = ctx.data.language;
    form.setFieldsValue({
      language: lang,
      judgeMode: ctx.data.judgeMode,
      sourceCode: TEMPLATES[lang] ?? TEMPLATES.PYTHON,
    });
  }, [ctx.data, form]);

  const mutate = useMutation({
    mutationFn: (body: CreateSubmissionRequest): Promise<CreateSubmissionResponse> => createSubmission(body),
    onSuccess: (res: CreateSubmissionResponse): void => {
      nav(`/submissions/${res.number}`);
    },
    onError: (e: Error): unknown => appMessage.error(e instanceof Error ? e.message : 'Error'),
  });

  const language = Form.useWatch('language', form) ?? 'PYTHON';
  const sourceCode = Form.useWatch('sourceCode', form) ?? TEMPLATES.PYTHON;
  const locked = ctx.data?.judgeModeLocked ?? false;

  return (
    <Card
      title={ctx.data?.title ?? (number ? `Submit — #${number}` : 'Submit')}
      loading={ctx.isLoading}
    >
      {ctx.data?.contest && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message={t('submit.contestMode', {
            title: ctx.data.contest.title,
            mode: ctx.data.contest.judgeMode,
          })}
        />
      )}

      <Form
        form={form}
        layout="vertical"
        initialValues={{
          language: 'PYTHON',
          judgeMode: 'ACM',
          sourceCode: TEMPLATES.PYTHON,
        }}
        onFinish={(v: { language: LanguageValue; judgeMode: JudgeModeValue; sourceCode: string }): void =>
          mutate.mutate({
            problemId: ctx.data!.problemId,
            language: v.language,
            judgeMode: v.judgeMode,
            sourceCode: v.sourceCode,
            contestId,
          })
        }
      >
        <Form.Item name="language" label={t('submit.language')}>
          <Select
            options={LANGS.map((l) => ({ value: l, label: l }))}
            onChange={(l: LanguageValue): void => form.setFieldValue('sourceCode', TEMPLATES[l] ?? '')}
          />
        </Form.Item>
        <Form.Item
          name="judgeMode"
          label={t('submit.judgeMode')}
          extra={locked ? t('submit.judgeModeLocked') : undefined}
        >
          <Select
            disabled={locked}
            options={[
              { value: 'ACM', label: 'ACM' },
              { value: 'OI', label: 'OI' },
            ]}
          />
        </Form.Item>
        <Form.Item name="sourceCode" label={t('submit.code')} rules={[{ required: true }]}>
          <CodeEditor
            language={language}
            value={sourceCode}
            onChange={(v: string): void => form.setFieldValue('sourceCode', v)}
          />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={mutate.isPending}>
          {t('problems.submit')}
        </Button>
      </Form>
    </Card>
  );
}

import type {
  ApiErrorResponse,
  SubmissionStreamEvent,
} from '@epoch-judge/shared';
import {
  buildAuthHeaders,
  clearSessionAndRedirect,
  getToken,
  tryRefreshToken,
} from './auth-session';

/** SSE via fetch so Authorization Bearer can be sent (EventSource cannot). */
export async function subscribeSubmissionStream(
  submissionNumber: string,
  opts: {
    signal?: AbortSignal;
    onMessage: (event: SubmissionStreamEvent) => void;
    onError?: (err: Error) => void;
  },
): Promise<void> {
  const token = getToken();
  if (!token) {
    opts.onError?.(new Error('Not authenticated'));
    return;
  }

  const url = `/api/v1/submissions/${submissionNumber}/stream`;

  const openStream = async (retried: boolean): Promise<void> => {
    let res: Response;
    try {
      res = await fetch(url, {
        headers: {
          ...buildAuthHeaders(),
          Accept: 'text/event-stream',
        },
        signal: opts.signal,
      });
    } catch (e) {
      if (opts.signal?.aborted) return;
      opts.onError?.(e instanceof Error ? e : new Error(String(e)));
      return;
    }

    if (res.status === 401 && !retried) {
      const ok = await tryRefreshToken();
      if (ok) {
        await openStream(true);
        return;
      }
      clearSessionAndRedirect('登录已过期，请重新登录');
      opts.onError?.(new Error('Unauthorized'));
      return;
    }

    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as Partial<ApiErrorResponse>;
      const detail = Array.isArray(err.message)
        ? err.message.join(', ')
        : err.message;
      opts.onError?.(new Error(detail ?? res.statusText ?? 'Stream failed'));
      return;
    }

    const reader = res.body?.getReader();
    if (!reader) return;

    const decoder = new TextDecoder();
    let buffer = '';

    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let sep: number;
        while ((sep = buffer.indexOf('\n\n')) >= 0) {
          const block = buffer.slice(0, sep);
          buffer = buffer.slice(sep + 2);
          for (const line of block.split('\n')) {
            if (line.startsWith('data:')) {
              const event = JSON.parse(
                line.slice(5).trimStart(),
              ) as SubmissionStreamEvent;
              opts.onMessage(event);
            }
          }
        }
      }
    } catch (e) {
      if (opts.signal?.aborted) return;
      opts.onError?.(e instanceof Error ? e : new Error(String(e)));
    }
  };

  await openStream(false);
}

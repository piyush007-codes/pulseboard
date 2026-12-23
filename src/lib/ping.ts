export type PingResult = {
  isUp: boolean;
  statusCode: number | null;
  responseTimeMs: number;
  error: string | null;
};

export async function pingUrl(
  url: string,
  method: 'GET' | 'HEAD' | 'POST' = 'GET',
  timeoutMs = 5000,
  expectedStatus = 200
): Promise<PingResult> {
   const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const startTime = Date.now();

  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      cache: 'no-store',
    });

    const responseTimeMs = Date.now() - startTime;
    const isUp = response.status === expectedStatus;

    return {
      isUp,
      statusCode: response.status,
      responseTimeMs,
      error: isUp ? null : `Expected status ${expectedStatus}, got ${response.status}`,
    };
  } catch (error: unknown) {
    const responseTimeMs = Date.now() - startTime;
    const isTimeout = error instanceof Error && error.name === 'AbortError';

    return {
      isUp: false,
      statusCode: null,
      responseTimeMs,
      error: isTimeout
        ? `Timeout after ${timeoutMs}ms`
        : error instanceof Error
          ? error.message
          : 'Unknown network error',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
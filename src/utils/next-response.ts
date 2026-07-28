/**
 * Enterprise NextResponse Utility Class
 * Provides Next.js compatible NextResponse helper methods for API route handlers.
 */
export class NextResponse extends Response {
  static json(data: any, init?: ResponseInit): Response {
    const headers = new Headers(init?.headers);
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json; charset=utf-8');
    }
    const body = JSON.stringify(data);
    return new Response(body, {
      ...init,
      headers,
    });
  }
}

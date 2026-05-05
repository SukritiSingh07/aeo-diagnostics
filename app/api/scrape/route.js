import { NextResponse } from 'next/server';
import { scrapeUrl } from '@/lib/scraper';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const { url } = body ?? {};

  if (!url || typeof url !== 'string' || !url.trim()) {
    return NextResponse.json({ error: '`url` is required.' }, { status: 400 });
  }

  // Basic URL validation
  let parsedUrl;
  try {
    parsedUrl = new URL(url.trim());
  } catch {
    return NextResponse.json({ error: 'Invalid URL.' }, { status: 400 });
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return NextResponse.json({ error: 'Only http and https URLs are supported.' }, { status: 400 });
  }

  try {
    console.log(`[scrape] Fetching: ${parsedUrl.href}`);
    const result = await scrapeUrl(parsedUrl.href);
    console.log(`[scrape] Extracted: provider="${result.provider_name}" | desc=${result.description ? 'yes' : 'no'}`);
    return NextResponse.json(result);
  } catch (err) {
    console.error('[scrape] Error:', err.message);
    return NextResponse.json(
      { error: 'Could not fetch or parse that URL.', message: err.message },
      { status: 502 }
    );
  }
}

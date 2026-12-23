export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await fetch('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json', {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error('Failed to fetch KEV feed');
    const data = await res.json();
    return Response.json(data);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

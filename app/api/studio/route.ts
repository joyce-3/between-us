// Local edition. Keep the legacy endpoint closed even for callers using an older page.
export const dynamic = 'force-dynamic'
const disabled = (status: number) =>
  Response.json(
    { enabled: false, mode: 'local' },
    { status, headers: { 'Cache-Control': 'no-store' } },
  )
export function GET() {
  return disabled(200)
}
export function POST() {
  return disabled(403)
}

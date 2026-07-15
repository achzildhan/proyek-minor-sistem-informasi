import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getBaseUrl } from "@/lib/base-url";
import type { Booking, Court } from "@/lib/types";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// The in-memory DB is mutable module state, not a Next.js-tracked dynamic
// data source (no cookies()/fetch()), so we must opt out of static
// rendering/caching explicitly to guarantee fresh data on every request.
export const dynamic = "force-dynamic";

// Server Component: fetches from the actual API routes (not a direct repo
// import) so it always reflects the same in-memory state that mutations
// go through. After every mutation, the client dashboard calls
// `router.refresh()` which re-runs this component and streams new props
// down — no manual page reload needed.
export default async function AdminPage() {
  const baseUrl = await getBaseUrl();

  const [courtsRes, bookingsRes] = await Promise.all([
    fetch(`${baseUrl}/api/courts`, { cache: "no-store" }),
    fetch(`${baseUrl}/api/bookings`, { cache: "no-store" }),
  ]);
  const courtsJson = (await courtsRes.json()) as ApiResponse<Court[]>;
  const bookingsJson = (await bookingsRes.json()) as ApiResponse<Booking[]>;

  return (
    <AdminDashboard initialCourts={courtsJson.data ?? []} initialBookings={bookingsJson.data ?? []} />
  );
}

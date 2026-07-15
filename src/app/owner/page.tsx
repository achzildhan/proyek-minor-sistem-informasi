import { OwnerDashboard } from "@/components/owner/OwnerDashboard";
import { getBaseUrl } from "@/lib/base-url";
import type { Booking, Court } from "@/lib/types";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// The in-memory DB is mutable module state, not a Next.js-tracked dynamic
// data source, so we must opt out of static rendering/caching explicitly.
export const dynamic = "force-dynamic";

// Server Component: fetches from the actual API routes (not a direct repo
// import) on every navigation, so it always reflects the same in-memory
// state that mutations go through — real data, no mock. The interactive
// date-range filter and CSV export live in the client dashboard below.
export default async function OwnerPage() {
  const baseUrl = await getBaseUrl();
  const [bookingsRes, courtsRes] = await Promise.all([
    fetch(`${baseUrl}/api/bookings`, { cache: "no-store" }),
    fetch(`${baseUrl}/api/courts`, { cache: "no-store" }),
  ]);
  const bookingsJson = (await bookingsRes.json()) as ApiResponse<Booking[]>;
  const courtsJson = (await courtsRes.json()) as ApiResponse<Court[]>;

  return <OwnerDashboard allBookings={bookingsJson.data ?? []} courts={courtsJson.data ?? []} />;
}


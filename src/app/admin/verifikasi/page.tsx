import { VerificationDashboard } from "@/components/admin/VerificationDashboard";
import { getBaseUrl } from "@/lib/base-url";
import type { Booking, Court, Payment } from "@/lib/types";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// The in-memory DB is mutable module state, not a Next.js-tracked dynamic
// data source, so we must opt out of static rendering/caching explicitly.
export const dynamic = "force-dynamic";

export interface VerificationItem {
  booking: Booking;
  court: Court | null;
  payment: Payment | null;
}

// Server Component: fetches from the actual API routes on every navigation,
// so it always reflects the same in-memory state that mutations go through.
export default async function VerifikasiPage() {
  const baseUrl = await getBaseUrl();

  const [bookingsRes, courtsRes, paymentsRes] = await Promise.all([
    fetch(`${baseUrl}/api/bookings`, { cache: "no-store" }),
    fetch(`${baseUrl}/api/courts`, { cache: "no-store" }),
    fetch(`${baseUrl}/api/payments`, { cache: "no-store" }),
  ]);
  const bookingsJson = (await bookingsRes.json()) as ApiResponse<Booking[]>;
  const courtsJson = (await courtsRes.json()) as ApiResponse<Court[]>;
  const paymentsJson = (await paymentsRes.json()) as ApiResponse<Payment[]>;

  const courts = courtsJson.data ?? [];
  const payments = paymentsJson.data ?? [];

  const items: VerificationItem[] = (bookingsJson.data ?? [])
    .filter((b) => b.status_pesanan === "MENUNGGU_VERIFIKASI")
    .map((booking) => ({
      booking,
      court: courts.find((c) => c.id === booking.court_id) ?? null,
      // A booking may have more than one payment attempt; show the latest.
      payment:
        payments
          .filter((p) => p.booking_id === booking.id)
          .sort((a, b) => b.waktu_upload.localeCompare(a.waktu_upload))[0] ?? null,
    }));

  return <VerificationDashboard items={items} />;
}

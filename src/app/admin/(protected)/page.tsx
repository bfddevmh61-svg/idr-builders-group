import { count, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db/client";
import { enquiries, enquiryStatus } from "@/db/schema";
import { logout, setEnquiryStatus } from "@/server/admin-actions";
import { requireAdmin } from "@/server/auth";

const PAGE_SIZE = 25;
const statuses = enquiryStatus.enumValues;
type Status = (typeof statuses)[number];
type Props = { searchParams: Promise<{ status?: string | string[]; page?: string | string[] }> };

const dateFormat = new Intl.DateTimeFormat("en-MY", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kuala_Lumpur" });

export default async function EnquiriesPage({ searchParams }: Props) {
  const admin = await requireAdmin();
  const query = await searchParams;
  const status: Status = statuses.find((value) => value === query.status) ?? "new";
  const page = Math.min(Math.max(Math.trunc(Number(query.page)) || 1, 1), 10_000);

  const [rows, totals] = await Promise.all([
    db.select().from(enquiries).where(eq(enquiries.status, status)).orderBy(desc(enquiries.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ status: enquiries.status, total: count() }).from(enquiries).groupBy(enquiries.status),
  ]);
  const total = (value: Status) => totals.find((row) => row.status === value)?.total ?? 0;
  const link = (toPage: number) => `/admin?status=${status}&page=${toPage}`;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl">Enquiries</h1>
        <form action={logout} className="flex items-center gap-4 text-sm">
          <span className="text-muted-foreground">{admin.email}</span>
          <button type="submit" className="border bg-white px-3 py-1.5 font-medium">Sign out</button>
        </form>
      </div>

      <nav aria-label="Filter" className="mb-6 flex gap-2">
        {statuses.map((value) => (
          <Link key={value} href={`/admin?status=${value}`} aria-current={value === status ? "page" : undefined} className={`border px-4 py-2 text-sm font-medium capitalize ${value === status ? "bg-ink text-white" : "bg-white"}`}>
            {value} ({total(value)})
          </Link>
        ))}
      </nav>

      {rows.length === 0 && <p className="border bg-white p-8 text-center text-muted-foreground">No {status} enquiries.</p>}
      <ul className="grid gap-4">
        {rows.map((row) => (
          <li key={row.id} className="border bg-white p-5">
            <div className="flex flex-wrap justify-between gap-2">
              <strong>{row.name}</strong>
              <time dateTime={row.createdAt.toISOString()} className="text-sm text-muted-foreground">{dateFormat.format(row.createdAt)}</time>
            </div>
            <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
              <a href={`mailto:${row.email}`} className="text-primary underline">{row.email}</a>
              {row.phone && <span>{row.phone}</span>}
              <span className="text-muted-foreground">from {row.sourcePage}</span>
            </p>
            <p className="mt-3 whitespace-pre-wrap [overflow-wrap:anywhere]">{row.message}</p>
            <form action={setEnquiryStatus} className="mt-4 flex gap-2">
              <input type="hidden" name="id" value={row.id} />
              {statuses.filter((value) => value !== row.status).map((value) => (
                <button key={value} type="submit" name="status" value={value} className="border px-3 py-1.5 text-sm hover:bg-muted">Mark as {value}</button>
              ))}
            </form>
          </li>
        ))}
      </ul>

      {total(status) > PAGE_SIZE && (
        <nav aria-label="Pages" className="mt-6 flex justify-between text-sm font-medium">
          {page > 1 ? <Link href={link(page - 1)}>← Newer</Link> : <span />}
          {page * PAGE_SIZE < total(status) && <Link href={link(page + 1)}>Older →</Link>}
        </nav>
      )}
    </main>
  );
}

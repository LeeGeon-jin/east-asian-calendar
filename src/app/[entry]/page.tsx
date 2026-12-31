import { notFound } from "next/navigation";
import { CalendarApp } from "@/components/CalendarApp";
import { ENTRY_SLUGS, isEntrySlug } from "@/lib/locale-entries";

export function generateStaticParams() {
  return ENTRY_SLUGS.map((entry) => ({ entry }));
}

export default async function EntryPage({
  params,
}: {
  params: Promise<{ entry: string }>;
}) {
  const { entry } = await params;
  if (!isEntrySlug(entry)) notFound();
  return <CalendarApp />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { APP_NAMES } from "@/i18n";
import {
  ENTRY_DESCRIPTIONS,
  ENTRY_SLUG_TO_LOCALE,
  OG_LOCALE,
  entryPathForSlug,
  hreflangLanguages,
  isEntrySlug,
  manifestPathForSlug,
  type EntrySlug,
} from "@/lib/locale-entries";

type Props = {
  children: React.ReactNode;
  params: Promise<{ entry: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { entry } = await params;
  if (!isEntrySlug(entry)) return {};
  const slug = entry as EntrySlug;
  const locale = ENTRY_SLUG_TO_LOCALE[slug];
  const name = APP_NAMES[locale];
  const description = ENTRY_DESCRIPTIONS[locale];
  const path = entryPathForSlug(slug);

  return {
    title: name,
    description,
    applicationName: name,
    appleWebApp: {
      capable: true,
      title: name,
      statusBarStyle: "black-translucent",
    },
    manifest: manifestPathForSlug(slug),
    openGraph: {
      title: name,
      description,
      locale: OG_LOCALE[locale],
      url: path,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: name,
      description,
    },
    alternates: {
      canonical: path,
      languages: hreflangLanguages(),
    },
  };
}

export default async function EntryLayout({ children, params }: Props) {
  const { entry } = await params;
  if (!isEntrySlug(entry)) notFound();
  return children;
}

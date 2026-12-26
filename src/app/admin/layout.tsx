import type { Metadata } from "next";

// The admin is private: keep it out of search results and link previews.
export const metadata: Metadata = {
  title: { absolute: "Admin" },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}

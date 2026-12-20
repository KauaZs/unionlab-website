import { Metadata } from "next";
import AdminNav from "@/components/admin/AdminNav";
import SiteLogs from "@/views/admin/SiteLogs";

export const metadata: Metadata = {
  title: "Logs do site - Union Lab",
  robots: { index: false, follow: false },
};

export default function SiteLogsRoute() {
  return (
    <>
      <AdminNav />
      <SiteLogs />
    </>
  );
}

import { Metadata } from "next";
import AdminNav from "@/components/admin/AdminNav";
import SeasonsAdmin from "@/views/admin/SeasonsAdmin";

export const metadata: Metadata = {
  title: "Gerenciar temporadas - Union Lab",
  robots: { index: false, follow: false },
};

export default function SeasonsAdminRoute() {
  return (
    <>
      <div className="mx-auto max-w-3xl">
        <AdminNav />
      </div>
      <SeasonsAdmin />
    </>
  );
}

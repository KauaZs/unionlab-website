import { Metadata } from "next";
import SeasonsAdmin from "@/views/admin/SeasonsAdmin";

export const metadata: Metadata = {
  title: "Gerenciar temporadas - Union Lab",
  robots: { index: false, follow: false },
};

export default function SeasonsAdminRoute() {
  return <SeasonsAdmin />;
}

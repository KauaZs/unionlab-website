import data from "@/data/agradecimentos-2026.json";
import { OG_COLORS, OG_SIZE, OG_TYPE, discordAvatar, ogImage } from "@/lib/og";
import type { ThanksPerson } from "@/lib/thanks";

export const alt = "Mural de agradecimentos da Union Lab em 2026";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function Image() {
  const people = data as ThanksPerson[];
  const faces = people.filter((p) => p.size > 1 && p.avatar).slice(0, 16);
  return ogImage(
    <div style={{ display: "flex", alignItems: "center", gap: 56, width: "100%" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <span style={{ fontSize: 88, fontWeight: 800, lineHeight: 0.98, letterSpacing: -4 }}>Obrigado, 2026.</span>
        <span style={{ fontSize: 30, lineHeight: 1.35, color: OG_COLORS.MUTED, marginTop: 26 }}>{`${people.length} pessoas fizeram a Union Lab este ano. Cada uma tem a sua resenha.`}</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", width: 440, gap: 8 }}>
        {faces.map((p) => <img key={p.id} src={discordAvatar(p.id, p.avatar)} width={104} height={104} style={{ borderRadius: 14 }} alt="" />)}
      </div>
    </div>,
    { accent: "#818cf8", footer: "unionlab.app/agradecimentos" }
  );
}

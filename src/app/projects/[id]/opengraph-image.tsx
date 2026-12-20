import { fetchJson, getServerApiUrl } from "@/lib/api";
import { OG_COLORS, OG_SIZE, OG_TYPE, Stat, ogImage, plain } from "@/lib/og";
import { PROJECT_TYPE_BY_ID } from "@/lib/projectTypes";
import type { Project } from "@/lib/types";

export const alt = "Projeto no Union Lab";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 600;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await fetchJson<Project>(`${getServerApiUrl()}/api/public/projects/${id}`, { next: { revalidate } }).catch(() => null);
  if (!project || project.status !== "approved") return ogImage(<span style={{ fontSize: 64, fontWeight: 800 }}>Projetos da comunidade</span>);

  const type = PROJECT_TYPE_BY_ID[project.type] ?? PROJECT_TYPE_BY_ID.other;
  const rating = project.feedbackCount && project.rating ? project.rating.toFixed(1).replace(".", ",") : null;
  return ogImage(
    <div style={{ display: "flex", alignItems: "center", gap: 52, width: "100%" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
        <span style={{ display: "flex", alignSelf: "flex-start", fontSize: 24, fontWeight: 800, color: "#0b0b12", background: type.accent, padding: "6px 18px", borderRadius: 9999 }}>{type.label}</span>
        <span style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, marginTop: 22 }}>{plain(project.title, 40)}</span>
        <span style={{ fontSize: 28, color: OG_COLORS.MUTED, marginTop: 16, lineHeight: 1.35 }}>{plain(project.summary, 110)}</span>
        <div style={{ display: "flex", gap: 52, marginTop: 36 }}>
          <Stat value={project.votes.toLocaleString("pt-BR")} label="votos na temporada" />
          {rating && <Stat value={rating} label={`${project.feedbackCount} avaliações`} color="#fbbf24" />}
          {project.ownerName && <Stat value={plain(project.ownerName, 16)} label="autor" />}
        </div>
      </div>
      {project.coverImage && <img src={project.coverImage} width={420} height={420} style={{ borderRadius: 40, objectFit: "cover", border: "6px solid #1e1e2a" }} alt="" />}
    </div>,
    { accent: type.accent, footer: "Vote em unionlab.app" }
  );
}

import type { Metadata } from "next";
import ProjectList from "@/components/ProjectList";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = { title: "projects" };

export default function ProjectsPage() {
  const projects = getProjects();

  return (
    <>
      <h1 className="page-title">projects</h1>
      <p className="page-lede">Things I&apos;ve built, shipped, or tinkered with.</p>
      {projects.length > 0 ? <ProjectList projects={projects} /> : <p className="empty">Projects coming soon.</p>}
    </>
  );
}

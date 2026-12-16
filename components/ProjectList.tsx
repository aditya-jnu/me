import type { Project } from "@/lib/types";
import { asset } from "@/lib/utils";

export default function ProjectList({ projects, showImages = true }: { projects: Project[]; showImages?: boolean }) {
  return (
    <ul className="project-list">
      {projects.map((p) => {
        const href = p.url || p.repo;
        return (
          <li key={p.id} className="project">
            {showImages && p.image && <img className="project-thumb" src={asset(p.image)} alt="" loading="lazy" />}
            <div className="project-body">
              <h3>
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {p.title}
                  </a>
                ) : (
                  p.title
                )}
                {p.year && <span className="year">{p.year}</span>}
              </h3>
              {p.description && <p>{p.description}</p>}
              <div className="project-meta">
                {p.tags.length > 0 && (
                  <span className="tags">
                    {p.tags.map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                  </span>
                )}
                {p.url && (
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    site ↗
                  </a>
                )}
                {p.repo && (
                  <a href={p.repo} target="_blank" rel="noopener noreferrer">
                    code ↗
                  </a>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

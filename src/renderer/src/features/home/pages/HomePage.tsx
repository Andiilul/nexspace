import GitHubPanel from "../../github/components/GitHubPanel";
import { Link, useNavigate } from "react-router";
import { useWorkspace } from "../../../app/workspace";
import PageHeading from "../../../components/ui/PageHeading";
import ProjectCard from "../../projects/components/ProjectCard";
export default function HomePage() {
  const { profile, projects } = useWorkspace();
  const navigate = useNavigate();
  return (
    <>
      <PageHeading
        eyebrow="MAKE ROOM FOR WHAT MATTERS"
        title={`Welcome back, ${profile.name.split(" ")[0]}.`}
        description="A fresh perspective. A little progress. Your space is ready."
      />
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="hero-tag">YOUR NEXT CHAPTER</span>
          <h2>
            Big ideas start
            <br />
            with a little space.
          </h2>
          <p>
            Bring your projects together.
            <br />
            Find your focus and make something yours.
          </p>
          <Link className="primary-link" to="/projects?new=1">
            Create a project <span>↗</span>
          </Link>
        </div>
        <div className="orbit-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <span className="orbit-center">
            n<span>.</span>
          </span>
          <span className="orbit-star">✦</span>
          <span className="orbit-small" />
          <span className="art-caption">A UNIVERSE OF POSSIBILITIES</span>
        </div>
      </section>
      <div className="stats-grid">
        {[
          {
            label: "Total projects",
            value: projects.length,
            detail: "Ideas with a place to grow",
            icon: "▦",
          },
          {
            label: "In progress",
            value: projects.filter((p) => p.status === "In progress").length,
            detail: "A little closer every day",
            icon: "◷",
          },
          {
            label: "Completed",
            value: projects.filter((p) => p.status === "Completed").length,
            detail: "Things you brought to life",
            icon: "✓",
          },
        ].map((stat) => (
          <section className="stat-card" key={stat.label}>
            <div>
              <span>{stat.label}</span>
              <span className="stat-icon">{stat.icon}</span>
            </div>
            <strong>{String(stat.value).padStart(2, "0")}</strong>
            <p>{stat.detail}</p>
          </section>
        ))}
      </div>
      <GitHubPanel overview />
      <div className="section-heading">
        <h2>
          Your Recent Ptrojects <span className="count">{projects.length}</span>
        </h2>
        <Link to="/projects">View all projects ↗</Link>
      </div>
      <div className="project-grid">
        {projects.slice(0, 2).map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onOpen={() => navigate(`/projects?project=${project.id}`)}
          />
        ))}
      </div>
    </>
  );
}

import { colors } from "../../../../../shared/palette";
import "../../../hero.css";
import { Box } from "@chakra-ui/react";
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
      <Box
        display="grid"
        gridTemplateColumns="repeat(3, 1fr)"
        gap={{
          base: "8px",
          sm: "8px",
          md: "14px",
          lg: "14px",
        }}
        marginBottom="32px"
      >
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
          <Box
            as="section"
            key={stat.label}
            background={colors.surface}
            border="1px solid var(--nexspace-border)"
            borderRadius="10px"
            padding={{
              base: "13px 10px",
              sm: "13px 10px",
              md: "18px 21px",
              lg: "18px 21px",
            }}
          >
            <Box
              display="flex"
              justifyContent="space-between"
              fontSize={{
                base: "10px",
                sm: "10px",
                md: "11px",
                lg: "11px",
              }}
              color={colors.textMuted}
            >
              <span>{stat.label}</span>
              <Box as="span" color={colors.textAccent}>
                {stat.icon}
              </Box>
            </Box>
            <Box
              as="strong"
              display="block"
              fontSize="29px"
              letterSpacing="-1px"
              fontWeight="500"
              margin="10px 0 5px"
            >
              {String(stat.value).padStart(2, "0")}
            </Box>
            <Box
              as="p"
              fontSize={{
                base: "9px",
                sm: "9px",
                md: "10px",
                lg: "10px",
              }}
              color={colors.textMuted}
            >
              {stat.detail}
            </Box>
          </Box>
        ))}
      </Box>
      <GitHubPanel overview />
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        marginBottom="17px"
      >
        <Box
          as="h2"
          margin="0"
          fontSize="16px"
          fontWeight="600"
          letterSpacing="-0.3px"
        >
          Your Recent Ptrojects{" "}
          <Box
            as="span"
            display="inline-block"
            fontSize="10px"
            background={colors.surfaceHover}
            color={colors.textAccent}
            padding="2px 7px"
            borderRadius="5px"
            marginLeft="7px"
            verticalAlign="middle"
          >
            {projects.length}
          </Box>
        </Box>
        <Box asChild fontSize="10px" color={colors.textAccent}>
          <Link to="/projects">View all projects ↗</Link>
        </Box>
      </Box>
      <Box
        display="grid"
        gridTemplateColumns={{
          base: "1fr",
          sm: "1fr",
          md: "repeat(2, minmax(0, 1fr))",
          lg: "repeat(2, minmax(0, 1fr))",
        }}
        gap="16px"
      >
        {projects.slice(0, 2).map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onOpen={() => navigate(`/projects?project=${project.id}`)}
          />
        ))}
      </Box>
    </>
  );
}

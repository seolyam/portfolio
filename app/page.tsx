import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

export default function Home() {
  const selectedProjects = projects.filter((project) => project.listing === "selected");

  return (
    <main id="main">
      <h1>{site.name}</h1>
      <p>{site.role}</p>
      <ol>
        {selectedProjects.map((project) => (
          <li key={project.slug}>
            <h2>{project.title}</h2>
            <p>{project.role}</p>
            <p>{project.summary}</p>
          </li>
        ))}
      </ol>
    </main>
  );
}

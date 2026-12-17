import { Mail } from "lucide-react";
import { BrandMark, SectionTitle } from "./components/SectionTitle";
import { experience, projects, techStackCategories } from "./data";

function App() {
  const year = new Date().getFullYear();
  const featuredTechStack = techStackCategories.slice(0, 2);
  const supportingTechStack = techStackCategories.slice(2);

  return (
    <div className="min-h-screen bg-bg text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.12),transparent_35%),radial-gradient(circle_at_80%_30%,rgba(168,85,247,0.14),transparent_30%)]" />

      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-56 border-r border-slate-800 bg-bg/90 p-6 backdrop-blur md:flex md:flex-col">
        <BrandMark />
        <nav className="mt-8 flex flex-col gap-4 font-mono text-sm uppercase tracking-wider text-slate-300">
          <a href="#skills" className="hover:text-neonBlue">Skills</a>
          <a href="#experience" className="hover:text-neonBlue">Experience</a>
          <a href="#projects" className="hover:text-neonBlue">Projects</a>
          <a href="#contact" className="hover:text-neonBlue">Contact</a>
        </nav>
      </aside>

      <header className="sticky top-0 z-20 border-b border-slate-800 bg-bg/80 backdrop-blur md:hidden">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <BrandMark compact />
          <div className="flex gap-4 font-mono text-xs uppercase tracking-wider text-slate-300">
            <a href="#skills" className="hover:text-neonBlue">Skills</a>
            <a href="#experience" className="hover:text-neonBlue">Experience</a>
            <a href="#projects" className="hover:text-neonBlue">Projects</a>
            <a href="#contact" className="hover:text-neonBlue">Contact</a>
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex max-w-6xl flex-col gap-20 px-4 pb-16 pt-10 md:ml-56 md:max-w-none md:px-8 md:pt-16">
        <section
          className="rounded-2xl border border-slate-800 bg-card/80 p-6 shadow-neon md:p-10"
        >
          <div>
            <p className="mb-3 inline-block rounded-full border border-neonPurple/50 px-3 py-1 font-mono text-xs uppercase tracking-widest text-neonPurple">
              Portfolio
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-wide text-white md:text-5xl">
              <span className="block">Dawid Chryc</span>
              <span className="block">QA Specialist & IT Engineer</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm text-slate-300 md:text-base">
              Software Test Engineer with 3.5+ years of experience ensuring reliable, high-quality web applications
              through manual, API, and automated testing. I help teams release faster with confidence by preventing
              production issues, improving test coverage, and delivering clear, business-focused quality insights. I also
              apply AI-enabled QA workflows to accelerate test design, defect analysis, and delivery efficiency.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs md:text-sm">
              {["Automation Testing", "API Verification", "Validation QA", "CI/CD Mindset"].map((chip) => (
                <span key={chip} className="rounded-full border border-neonBlue/40 bg-slate-900 px-3 py-1 font-mono text-xs text-neonBlue md:text-sm">
                  {chip}
                </span>
              ))}
            </div>
            <a
              href="#contact"
              className="mt-8 inline-flex rounded-lg bg-neonBlue px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-slate-950 transition hover:shadow-neon"
            >
              Hire Me
            </a>
          </div>
        </section>

        <section id="skills">
          <SectionTitle
            eyebrow="Core Toolkit"
            title="Tech Stack"
            subtitle="Primary QA strengths first, followed by supporting tools in a clean enterprise-style layout."
          />
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {featuredTechStack.map(({ title, icon: Icon, items }) => (
                <article
                  key={title}
                  className="group relative overflow-hidden rounded-2xl border border-neonBlue/30 bg-gradient-to-br from-slate-900/90 to-slate-950/80 p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:border-neonBlue/70 hover:shadow-neon"
                >
                  <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-neonBlue/80 to-transparent opacity-80" />
                  <div className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(circle_at_15%_15%,rgba(34,211,238,0.18),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(168,85,247,0.16),transparent_40%)]" />
                  <div className="relative">
                    <div className="mb-4 flex items-center gap-3">
                      <span className="rounded-xl border border-neonPurple/40 bg-slate-900/80 p-3 text-xl text-neonBlue transition group-hover:text-white">
                        <Icon />
                      </span>
                      <h3 className="font-display text-lg font-semibold tracking-wide text-white">{title}</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {items.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-xs text-slate-100 transition group-hover:border-neonPurple/50 md:px-3 md:py-1 md:text-sm"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {supportingTechStack.map(({ title, icon: Icon, items }) => (
                <article
                  key={title}
                  className="group relative flex h-full overflow-hidden rounded-xl border border-slate-800 bg-slate-900/75 p-4 backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:border-neonPurple/50 hover:shadow-purple"
                >
                  <span className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-neonPurple/70 to-transparent opacity-80" />
                  <div className="pointer-events-none absolute inset-0 opacity-25 [background:radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.14),transparent_45%)]" />
                  <div className="relative flex h-full flex-col">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-neonBlue transition group-hover:text-white">
                        <Icon />
                      </span>
                      <h3 className="font-display text-sm font-semibold tracking-wide text-white">{title}</h3>
                    </div>
                    <div className="mt-auto flex flex-wrap gap-2">
                      {items.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 transition group-hover:border-neonBlue/40 md:px-3 md:py-1 md:text-sm"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="experience">
          <SectionTitle
            eyebrow="Journey"
            title="Experience Timeline"
            subtitle="From operational excellence to validation and QA delivery in regulated and fast-paced environments."
          />
          <div className="space-y-4 border-l border-neonBlue/40 pl-4 md:pl-6">
            {experience.map((item) => (
              <div key={item.company} className="relative rounded-xl border border-slate-800 bg-card p-4">
                <span className="absolute -left-[1.7rem] top-6 h-3 w-3 rounded-full bg-neonBlue md:-left-[2rem]" />
                <p className="text-xs font-mono uppercase tracking-widest text-neonPurple">{item.period}</p>
                <h3 className="mt-1 font-display text-lg font-semibold tracking-wide text-white">{item.company}</h3>
                <p className="font-mono text-sm text-neonBlue">{item.role}</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-300">
                  {item.highlights.map((point) => (
                    <li key={point} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-neonBlue/70" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="projects">
          <SectionTitle
            eyebrow="Builds"
            title="Featured Projects"
            subtitle="Testing-focused projects with GitHub links and practical demo concepts for vibecoding workflows."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {projects.map((project) => (
              <article key={project.title} className="rounded-xl border border-slate-800 bg-card p-5">
                <h3 className="font-display text-lg font-semibold tracking-wide text-white">{project.title}</h3>
                <p className="mt-3 text-sm text-slate-300">{project.description}</p>
                <div className="mt-5 flex gap-3 text-sm">
                  <a className="text-neonBlue hover:text-white" href={project.github} target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                  <a className="text-neonPurple hover:text-white" href={project.demo} target="_blank" rel="noopener noreferrer">
                    Demo
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="contact">
          <SectionTitle
            eyebrow="Connect"
            title="Contact"
            subtitle="Looking for a QA specialist to improve your release confidence? Let us talk."
          />
          <div className="rounded-xl border border-slate-800 bg-card p-5">
            <p className="text-sm text-slate-300">Find me online:</p>
            <div className="mt-4 space-y-3 text-sm">
              <a href="mailto:dawid.chryc.99@gmail.com" className="flex items-center gap-2 text-neonBlue hover:text-white">
                <Mail aria-hidden="true" size={16} /> Email
              </a>
              <a href="https://www.linkedin.com/in/dawid-c-2aa79521b/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-neonBlue hover:text-white">
                LinkedIn
              </a>
              <a href="https://github.com/Shongini" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-neonBlue hover:text-white">
                GitHub
              </a>
              <span>CV temporarily unavailable</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-slate-800 py-6 text-center font-mono text-xs text-slate-500 md:ml-56">
        <p>{year} Dawid Chryc. Crafted in React + Vite + Tailwind.</p>
      </footer>
    </div>
  );
}

export default App;

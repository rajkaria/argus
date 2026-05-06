import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

export const baseOptions: BaseLayoutProps = {
  nav: {
    title: (
      <span className="flex items-center gap-2 font-medium">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="11" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
          <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1" />
          <circle cx="12" cy="12" r="2.5" fill="#5fa9ff" />
        </svg>
        Argus
      </span>
    ),
  },
  links: [
    { text: "Home", url: "/" },
    { text: "Docs", url: "/docs", active: "nested-url" },
    { text: "GitHub", url: "https://github.com/rajkaria/argus", external: true },
  ],
  githubUrl: "https://github.com/rajkaria/argus",
};

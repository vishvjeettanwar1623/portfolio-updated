import NotFound from "@/components/ui/not-found/NotFound";
import { SITE_CONFIG } from "@/config/site";

const CONTACT_PILL =
  "inline-flex h-[34px] items-center rounded-full bg-[var(--nf-button)] px-[15px] text-[13px] leading-none font-normal text-[color:var(--nf-ink)] no-underline [transition:background-color_0.2s_ease] hover:bg-[var(--nf-button-hover)]";

export default function NotFoundPage() {
  return (
    <NotFound
      code="404"
      title="Page not found"
      message="This page is currently under development"
      homeHref="/"
      homeLabel="Back to home"
      accent="#ff6a1a"
      theme="dark"
      secondary={
        <>
          <a
            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE_CONFIG.email)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={CONTACT_PILL}
          >
            {SITE_CONFIG.email}
          </a>
          <a
            href={SITE_CONFIG.socials.linkedin.href}
            target="_blank"
            rel="noopener noreferrer"
            className={CONTACT_PILL}
          >
            LinkedIn
          </a>
          <a
            href={SITE_CONFIG.socials.twitter.href}
            target="_blank"
            rel="noopener noreferrer"
            className={CONTACT_PILL}
          >
            Twitter / X
          </a>
        </>
      }
    />
  );
}

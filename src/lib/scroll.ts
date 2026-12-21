import { getActiveLenis } from "@/components/ui/SmoothScroll";

export function scrollToSection(sectionId: string, offset = 40): void {
  if (typeof window === "undefined") return;

  const lenis = getActiveLenis();

  if (sectionId === "home") {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.35 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return;
  }

  const el = document.getElementById(sectionId);
  if (el) {
    if (lenis) {
      lenis.scrollTo(el, { offset: -offset, duration: 1.35 });
    } else {
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }
}

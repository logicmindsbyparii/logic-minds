import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import CustomCursor from "./components/CustomCursor";
import ScrollProgress from "./components/ScrollProgress";
import HeroSection from "./sections/HeroSection";
import AboutSection from "./sections/AboutSection";
import ServicesSection from "./sections/ServicesSection";
import ProjectsSection from "./sections/ProjectsSection";
import ProcessSection from "./sections/ProcessSection";
import WhyUsSection from "./sections/WhyUsSection";
import ContactSection from "./sections/ContactSection";
import { useSmoothScroll } from "./hooks/useSmoothScroll";
import { useFinePointer, useReducedMotion } from "./hooks/useReducedMotion";
import { initSectionReveals } from "./animations/scrollAnimations";
import { mountScenesWhenStill, preloadScenes } from "./three/scenes";
import { ScrollTrigger } from "./lib/scroll";

export default function App() {
  const reduced = useReducedMotion();
  const finePointer = useFinePointer();
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useSmoothScroll(!reduced);

  useEffect(() => {
    if (reduced) return;
    return initSectionReveals(document.getElementById("main"));
  }, [reduced]);

  // Once the hero is up, fetch the section scenes in the background so they are ready on arrival.
  useEffect(() => {
    if (!ready) return;
    preloadScenes();
    // Build the section scenes ahead of time, while the visitor isn't scrolling, so none of
    // them is built mid-scroll. Phones skip the contact scene, which they don't show.
    const phone = window.matchMedia("(max-width: 767px)").matches;
    mountScenesWhenStill(phone ? ["about", "services", "process"] : ["about", "services", "process", "contact"]);
  }, [ready]);

  // Late-loading images and fonts change section heights: re-measure the scroll triggers.
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => ScrollTrigger.refresh(), 300);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => {
      clearTimeout(id);
      window.removeEventListener("load", onLoad);
    };
  }, [ready]);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only z-[110] rounded-full bg-navy px-5 py-3 text-paper focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <Loader ready={ready} />
      <ScrollProgress />
      <Navbar />
      {finePointer && !reduced && <CustomCursor />}
      <main id="main">
        <HeroSection onReady={onReady} started={ready} />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection />
        <ProcessSection />
        <WhyUsSection />
        <ContactSection />
      </main>
      <Footer />
    </MotionConfig>
  );
}

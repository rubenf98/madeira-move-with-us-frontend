import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function HashScroll() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    let attempts = 0;
    let animationFrame;

    const scrollToElement = () => {
      const id = decodeURIComponent(location.hash.substring(1));
      const element = document.getElementById(id);

      if (element) {
        const navbarOffset = 100; // Adjust to your navbar height

        const top =
          element.getBoundingClientRect().top + window.scrollY - navbarOffset;

        window.scrollTo({
          top,
          behavior: "smooth",
        });

        return;
      }

      // Keep checking while the destination page renders.
      if (attempts < 60) {
        attempts++;
        animationFrame = requestAnimationFrame(scrollToElement);
      }
    };

    animationFrame = requestAnimationFrame(scrollToElement);

    return () => cancelAnimationFrame(animationFrame);
  }, [location.pathname, location.hash, location.key]);

  return null;
}

export default HashScroll;

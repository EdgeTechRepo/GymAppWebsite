import { useEffect, useRef, useState } from "react";

// A muted, looping screen recording, used in place of an animated GIF.
// `src` is the path without an extension: `${src}.webm`, `${src}.mp4` and
// the poster `${src}.webp` must exist. Unless `eager`, the video files are
// only fetched once the player is near the viewport.
const LoopVideo = ({ src, title, width, height, className, eager = false }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(eager);

  useEffect(() => {
    if (visible || !ref.current) return;
    // Every browser that plays these videos has IntersectionObserver (Safari
    // since iOS 12.2), so there is no fallback: without it the poster stays.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    // Sources added after mount need an explicit load() before they play.
    if (visible && ref.current) {
      ref.current.load();
      ref.current.play().catch(() => {});
    }
  }, [visible]);

  return (
    <video
      ref={ref}
      className={className}
      width={width}
      height={height}
      poster={`${src}.webp`}
      title={title}
      aria-label={title}
      autoPlay
      muted
      loop
      playsInline
      preload={eager ? "auto" : "none"}
    >
      {visible && <source src={`${src}.webm`} type="video/webm" />}
      {visible && <source src={`${src}.mp4`} type="video/mp4" />}
    </video>
  );
};

export default LoopVideo;

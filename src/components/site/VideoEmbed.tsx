import { useId, useState, type ReactNode } from "react";
import { Play } from "@/components/site/icons";
import { Container, Section, SectionHeading } from "@/components/site/system";
import { SITE_URL } from "@/lib/seo";
import { playlistUrl, VIDEOS, type Video, type VideoKey } from "@/data/videos";

const embed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}`;

/** schema.org VideoObject for one embedded video. */
export function videoJsonLd(v: Video) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.description,
    thumbnailUrl: `${SITE_URL}${v.thumbnail}`,
    uploadDate: v.uploadDate,
    embedUrl: embed(v.id),
    contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
    publisher: { "@type": "Organization", name: "Onam", url: SITE_URL },
  };
}

/**
 * Click-to-play YouTube facade (compliance SME verdict, 12 Dec 2026).
 *
 * Before the click the page shows only our own cover from /public and a notice, "Playing this loads YouTube
 * (Google).": no request to youtube*, ytimg*, google* or gstatic*. Pressing "Play video" swaps in the
 * youtube-nocookie.com player without autoplay, so the visitor starts playback in the player. Playing does not
 * depend on the analytics choice.
 */
export function VideoFacade({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  const noticeId = useId();
  return (
    <div
      className={`relative ${video.vertical ? "mx-auto aspect-[9/16] max-w-[340px]" : "aspect-video"} w-full overflow-hidden rounded-sm border border-line bg-night `}
    >
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`${embed(video.id)}?rel=0`}
          title={video.title}
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <>
          <img
            src={video.thumbnail}
            alt=""
            loading="lazy"
            decoding="async"
            width={video.vertical ? 540 : 480}
            height={video.vertical ? 960 : 360}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span className="absolute inset-0 bg-night/40" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-x-4 gap-y-2 bg-night/85 px-4 py-3">
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-describedby={noticeId}
              className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-white px-4 text-sm font-semibold text-ink transition hover:bg-paper-2 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-on-dark"
            >
              <Play className="h-4 w-4 fill-ink text-ink" aria-hidden />
              Play video
              <span className="sr-only">: {video.title}</span>
            </button>
            <p id={noticeId} className="text-sm text-white">
              Playing this loads YouTube (Google).
            </p>
          </div>
        </>
      )}
    </div>
  );
}

/** Caption under every embed: AI-voice disclosure + link to the matching playlist. */
export function VideoCaption({ video }: { video: Video }) {
  return (
    <p className="mt-3 text-sm text-body">
      Voices are AI-generated. More short videos:{" "}
      <a
        href={playlistUrl(video.playlist)}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-brand hover:text-brand-hover underline underline-offset-2"
      >
        {video.playlist.name}
      </a>
    </p>
  );
}

/** A page band with heading, the click-to-play video, caption and VideoObject JSON-LD. */
export function VideoSection({
  video: key,
  eyebrow = "Watch",
  title,
  lead,
  children,
}: {
  video: VideoKey;
  eyebrow?: ReactNode;
  title?: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  const video: Video = VIDEOS[key];
  return (
    <Section id="video">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd(video)) }}
      />
      <Container className="max-w-4xl">
        <SectionHeading
          align="center"
          eyebrow={eyebrow}
          title={title ?? "The short Q&A"}
          lead={lead}
        />
        <div className="mt-10">
          <VideoFacade video={video} />
          <VideoCaption video={video} />
          {children}
        </div>
      </Container>
    </Section>
  );
}

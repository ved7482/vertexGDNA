document.addEventListener("DOMContentLoaded", async () => {
  const marquee = document.getElementById("video-marquee");
  const track = document.getElementById("video-marquee-track");

  if (!marquee || !track) return;

  const style = document.createElement("style");

  style.textContent = `
        .video-marquee {
            position: relative;
            width: 100%;
            overflow: visible;
            padding: 1.75rem 0 2.25rem;
        }

        .video-marquee-viewport {
            width: 100%;
            overflow: hidden;
            padding: 1.35rem 0 1.5rem;
            -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
            mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
        }

        .video-marquee-track {
            display: flex;
            width: max-content;
            will-change: transform;
            animation: 25s linear 0s infinite normal none running marquee-left;
        }

        .video-marquee-group {
            display: flex;
            align-items: stretch;
            gap: 1.5rem;
            flex-shrink: 0;
            padding-right: 1.5rem;
        }

        .video-marquee-card {
            position: relative;
            flex: 0 0 clamp(280px, 30vw, 430px);
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.14);
            border-radius: 1rem;
            background: rgba(2, 6, 23, 0.48);
            -webkit-backdrop-filter: blur(20px) saturate(120%);
            backdrop-filter: blur(20px) saturate(120%);
            box-shadow: 0 18px 45px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.04);
            text-decoration: none;
            transition: transform 350ms cubic-bezier(0.22, 1, 0.36, 1), filter 350ms ease, opacity 350ms ease, border-color 350ms ease, box-shadow 350ms ease;
        }

        .video-marquee-card:hover {
            transform: scale(1.025);
            border-color: rgba(244, 63, 94, 0.42);
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.38), 0 0 0 1px rgba(244, 63, 94, 0.08), 0 0 34px rgba(236, 72, 153, 0.10);
        }

        .video-marquee.is-hovering .video-marquee-card:not(.is-hovered) {
            filter: blur(6px);
            opacity: 0.22;
        }

        .video-marquee-card.is-hovered {
            z-index: 4;
        }

        .video-marquee-thumb {
            position: relative;
            aspect-ratio: 16 / 9;
            overflow: hidden;
            background: #111827;
        }

        .video-marquee-thumb img {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 500ms ease;
        }

        .video-marquee-card:hover .video-marquee-thumb img {
            transform: scale(1.04);
        }

        .video-marquee-overlay {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(180deg, rgba(2, 6, 23, 0.02) 0%, rgba(2, 6, 23, 0.12) 55%, rgba(2, 6, 23, 0.38) 100%);
        }

        .video-marquee-play {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 3.25rem;
            height: 3.25rem;
            border: 1px solid rgba(255, 255, 255, 0.34);
            border-radius: 9999px;
            background: rgba(77, 32, 122, 0.96);
            color: #fff;
            font-size: 1.15rem;
            line-height: 1;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.34);
            transition: transform 250ms ease, box-shadow 250ms ease;
        }

        .video-marquee-card:hover .video-marquee-play {
            transform: scale(1.08);
            box-shadow: 0 12px 34px rgba(220, 38, 38, 0.28);
        }

        .video-marquee-info {
            padding: 1rem 1.1rem 1.15rem;
        }

        .video-marquee-title {
            display: -webkit-box;
            overflow: hidden;
            margin: 0;
            color: #fff;
            font-size: 1.05rem;
            line-height: 1.35;
            font-weight: 500;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
        }

        .video-marquee-meta {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.45rem;
            margin: 0.55rem 0 0;
            color: rgba(255, 255, 255, 0.58);
            font-size: 0.82rem;
        }

        .video-marquee-track:hover {
            animation-play-state: paused;
        }

        @keyframes marquee-left {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
        }

        @media (min-width: 768px) {
            .video-marquee {
                padding-top: 2.25rem;
                padding-bottom: 2.75rem;
            }

            .video-marquee-viewport {
                padding-top: 1.65rem;
                padding-bottom: 1.8rem;
            }
        }

        @media (max-width: 640px) {
            .video-marquee {
                padding-top: 1.1rem;
                padding-bottom: 1.65rem;
            }

            .video-marquee-viewport {
                padding-top: 1.15rem;
                padding-bottom: 1.3rem;
            }

            .video-marquee-group {
                gap: 1rem;
                padding-right: 1rem;
            }

            .video-marquee-card {
                flex-basis: min(78vw, 340px);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .video-marquee-track {
                animation: none;
                transform: none;
            }

            .video-marquee-card,
            .video-marquee-thumb img,
            .video-marquee-play {
                transition: none;
            }
        }
    `;

  document.head.appendChild(style);

  const getVideoId = (url) => {
    try {
      const parsed = new URL(url);

      if (parsed.hostname === "youtu.be") {
        return parsed.pathname.slice(1).split("/")[0] || null;
      }

      if (parsed.hostname.endsWith("youtube.com")) {
        if (parsed.pathname.startsWith("/embed/")) {
          return parsed.pathname.split("/embed/")[1].split("/")[0] || null;
        }

        return parsed.searchParams.get("v");
      }
    } catch (error) {
      return null;
    }

    return null;
  };

  const createCard = (video, index) => {
    const url = typeof video === "string" ? video : video.url;
    const videoId = getVideoId(url || "");

    if (!url || !videoId) return null;

    const title =
      typeof video === "object" && video.title
        ? video.title
        : `YouTube Video ${index + 1}`;

    const views =
      typeof video === "object" && video.views ? video.views : "Not provided";

    const likes =
      typeof video === "object" && video.likes ? video.likes : "Not provided";

    const card = document.createElement("a");
    card.className = "video-marquee-card";
    card.href = url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.setAttribute("aria-label", `Watch ${title} on YouTube`);

    const thumbnail = document.createElement("div");
    thumbnail.className = "video-marquee-thumb";

    const image = document.createElement("img");
    image.src = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
    image.alt = title;
    image.loading = "lazy";
    image.onerror = () => {
      image.onerror = null;
      image.src = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/mqdefault.jpg`;
    };

    const overlay = document.createElement("div");
    overlay.className = "video-marquee-overlay";

    const playButton = document.createElement("span");
    playButton.className = "video-marquee-play";
    playButton.setAttribute("aria-hidden", "true");
    playButton.textContent = "▶";

    overlay.appendChild(playButton);
    thumbnail.append(image, overlay);

    const info = document.createElement("div");
    info.className = "video-marquee-info";

    const titleElement = document.createElement("p");
    titleElement.className = "video-marquee-title";
    titleElement.textContent = title;

    const meta = document.createElement("p");
    meta.className = "video-marquee-meta";

    const viewsElement = document.createElement("span");
    viewsElement.textContent = `${views} Views`;

    const separator = document.createElement("span");
    separator.textContent = "•";
    separator.setAttribute("aria-hidden", "true");

    const likesElement = document.createElement("span");
    likesElement.textContent = `${likes} Likes`;

    meta.append(viewsElement, separator, likesElement);
    info.append(titleElement, meta);
    card.append(thumbnail, info);

    return card;
  };

  try {
    const response = await fetch("videos.json", { cache: "no-cache" });

    if (!response.ok) {
      throw new Error(`Unable to load videos.json (${response.status})`);
    }

    const data = await response.json();
    const videos = Array.isArray(data.videos) ? data.videos : [];

    if (!videos.length) {
      marquee.style.display = "none";
      return;
    }

    const groupOne = document.createElement("div");
    const groupTwo = document.createElement("div");

    groupOne.className = "video-marquee-group";
    groupTwo.className = "video-marquee-group";

    videos.forEach((video, index) => {
      const cardOne = createCard(video, index);
      const cardTwo = createCard(video, index);

      if (cardOne) groupOne.appendChild(cardOne);
      if (cardTwo) groupTwo.appendChild(cardTwo);
    });

    if (!groupOne.children.length) {
      marquee.style.display = "none";
      return;
    }

    track.replaceChildren(groupOne, groupTwo);

    marquee.querySelectorAll(".video-marquee-card").forEach((card) => {
      card.addEventListener("mouseenter", () => {
        marquee.classList.add("is-hovering");
        card.classList.add("is-hovered");
      });

      card.addEventListener("mouseleave", () => {
        marquee.classList.remove("is-hovering");
        card.classList.remove("is-hovered");
      });
    });
  } catch (error) {
    console.error("Error loading video marquee:", error);
  }
});

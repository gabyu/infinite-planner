// The videos recorded for the previous help page, kept on the device guides until new ones exist.
// They are on YouTube, so they do not load in mainland China.
const VIDEOS = {
  "desktop-flightaware": { src: "https://www.youtube.com/embed/1PxZdh3p6Xg", title: "Computer, with FlightAware" },
  "ipad-flightradar": { src: "https://www.youtube.com/embed/Gk6QbA9K-Uw", title: "iPad, with FlightRadar24" },
  "android-flightradar": { src: "https://www.youtube.com/embed/wfDFqH65rCc", title: "Android, with FlightRadar24" },
}

export function DeviceVideo({ id }: { id: keyof typeof VIDEOS }) {
  const video = VIDEOS[id]

  return (
    <>
      <h2>Video</h2>
      <p>{video.title}. It was recorded on an earlier version of the site, so the screens look different today.</p>
      <iframe
        className="aspect-video w-full rounded-lg"
        src={video.src}
        title={video.title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </>
  )
}

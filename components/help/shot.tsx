// A screenshot of the manual. Width and height reserve its place before it loads; it never overflows a phone.
export function Shot({ src, alt, width, height }: { src: string; alt: string; width: number; height: number }) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      className="my-3 h-auto max-h-[36rem] w-auto max-w-full rounded-xl border"
    />
  )
}

// Phone screenshots side by side on a wide screen, one under the other on a phone.
export function ShotRow({ children }: { children: React.ReactNode }) {
  return <div className="grid items-start gap-3 sm:grid-cols-3">{children}</div>
}

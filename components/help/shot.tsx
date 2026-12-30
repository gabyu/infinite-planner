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

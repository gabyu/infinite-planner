// Numbered steps: each one is short enough to be read aloud as one line of a video script.
export function Steps({ children }: { children: React.ReactNode }) {
  return <ol className="list-decimal space-y-4 pl-5 marker:font-mono marker:text-muted-foreground">{children}</ol>
}

export function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li className="space-y-2 pl-1">
      <strong className="block">{title}</strong>
      {children}
    </li>
  )
}

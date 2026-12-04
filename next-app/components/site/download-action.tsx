import { Download } from "lucide-react"

import { buttonVariants, type ButtonVariants } from "@/components/ui/button"
import { isAvailable, type DownloadStatus } from "@/lib/downloads"
import { cn } from "@/lib/utils"

type DownloadActionProps = {
  entry: { url: string; status: DownloadStatus }
  label: string
  variant?: ButtonVariants["variant"]
  size?: ButtonVariants["size"]
  className?: string
}

export function DownloadAction({
  entry,
  label,
  variant = "default",
  size = "xl",
  className,
}: DownloadActionProps) {
  const classes = cn(buttonVariants({ variant, size }), className)

  if (!isAvailable(entry)) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        className={cn(classes, "cursor-not-allowed opacity-50 shadow-none")}
      >
        <Download aria-hidden="true" size={20} strokeWidth={2.5} />
        Coming soon
      </button>
    )
  }

  return (
    <a href={entry.url} target="_blank" rel="noopener noreferrer" className={classes}>
      <Download aria-hidden="true" size={20} strokeWidth={2.5} />
      {label}
    </a>
  )
}

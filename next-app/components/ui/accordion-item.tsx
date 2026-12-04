"use client"

import { useState, type ReactNode } from "react"
import { Minus, Plus } from "lucide-react"

type AccordionItemProps = {
  id: string
  title: string
  children: ReactNode
  className?: string
}

export function AccordionItem({ id, title, children, className }: AccordionItemProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className={className}>
      <div className="overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow">
        <h3>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            id={`${id}-trigger`}
            onClick={() => setOpen((value) => !value)}
            className="flex min-h-14 w-full items-center justify-between gap-4 p-5 text-left text-base font-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <span>{title}</span>
            {open ? (
              <Minus aria-hidden="true" size={20} strokeWidth={2.5} />
            ) : (
              <Plus aria-hidden="true" size={20} strokeWidth={2.5} />
            )}
          </button>
        </h3>
        <div
          id={`${id}-panel`}
          role="region"
          aria-labelledby={`${id}-trigger`}
          hidden={!open}
          className="border-t-2 border-border p-5"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

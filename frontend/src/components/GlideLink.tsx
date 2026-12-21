import { addTransitionType, startTransition, type MouseEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { COMPANY_GLIDE } from '../transitions.ts'

interface GlideLinkProps {
  to: string
  className?: string
  children: ReactNode
}

/**
 * A link that opens a company page (or leads back to the list) as a change of type "company-glide", so the company's
 * badge and name glide from the old page to the new one. The link opens the page itself, inside the transition that
 * carries the type (a type added in a separate step would be lost). Clicks that open a new tab (⌘/Ctrl, middle button)
 * stay the browser's own.
 */
function GlideLink({ to, className, children }: GlideLinkProps) {
  const navigate = useNavigate()

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    startTransition(() => {
      addTransitionType(COMPANY_GLIDE)
      navigate(to)
    })
  }

  return (
    <Link to={to} className={className} onClick={handleClick}>
      {children}
    </Link>
  )
}

export default GlideLink

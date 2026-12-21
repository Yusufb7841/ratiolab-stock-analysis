import { ViewTransition, type ReactNode } from 'react'
import { COMPANY_GLIDE } from '../transitions.ts'

interface CompanyGlideProps {
  ticker: string
  part: 'badge' | 'name'
  /** One element: the badge, or the element with the name */
  children: ReactNode
  /** false: no glide, the element is shown as it is (e.g. in a list that must not glide) */
  enabled?: boolean
}

/**
 * Gives a company's badge or name a view-transition name such as "badge-AAPL". When a company is opened from a list
 * (a page change of type company-glide), React finds the same name in the list and on the company page, and the browser
 * glides the element from its old place to the new one. For every other change the name is switched off ("none").
 */
function CompanyGlide({ ticker, part, children, enabled = true }: CompanyGlideProps) {
  if (!enabled) return children
  return (
    <ViewTransition name={`${part}-${ticker}`} default="none" share={{ [COMPANY_GLIDE]: 'company-glide', default: 'none' }}>
      {children}
    </ViewTransition>
  )
}

export default CompanyGlide

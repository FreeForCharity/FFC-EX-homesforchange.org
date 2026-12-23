import React from 'react'
import { render, screen } from '@testing-library/react'

// Import page components and their metadata exports
import DonationPolicyPage, { metadata as donationMeta } from '../../src/app/donation-policy/page'
import SecurityAckPage, {
  metadata as securityMeta,
} from '../../src/app/security-acknowledgements/page'
import CookiePolicyPage, { metadata as cookieMeta } from '../../src/app/cookie-policy/page'
import TermsPage, { metadata as termsMeta } from '../../src/app/terms-of-service/page'
import PrivacyPage, { metadata as privacyMeta } from '../../src/app/privacy-policy/page'
import VulnDisclosurePage, {
  metadata as vulnMeta,
} from '../../src/app/vulnerability-disclosure-policy/page'

const pages = [
  { name: 'Donation Policy', Component: DonationPolicyPage, meta: donationMeta },
  { name: 'Security Acknowledgements', Component: SecurityAckPage, meta: securityMeta },
  { name: 'Cookie Policy', Component: CookiePolicyPage, meta: cookieMeta },
  { name: 'Terms of Service', Component: TermsPage, meta: termsMeta },
  { name: 'Privacy Policy', Component: PrivacyPage, meta: privacyMeta },
  { name: 'Vulnerability Disclosure Policy', Component: VulnDisclosurePage, meta: vulnMeta },
]

describe('Policy page metadata', () => {
  it.each(pages)('$name should export a title', ({ meta }) => {
    expect(meta.title).toBeDefined()
    expect(typeof meta.title).toBe('string')
    expect((meta.title as string).length).toBeGreaterThan(0)
  })

  it.each(pages)('$name should export a description', ({ meta }) => {
    expect(meta.description).toBeDefined()
    expect(typeof meta.description).toBe('string')
    expect((meta.description as string).length).toBeGreaterThan(0)
  })

  // The donation, cookie, terms and privacy pages speak for the charity. The
  // security pages are Free For Charity's own policies and keep its name.
  const charityPages = ['Cookie Policy', 'Terms of Service', 'Privacy Policy']
  it.each(pages.filter((page) => page.name !== 'Donation Policy'))(
    '$name title should name the organization it speaks for',
    ({ name, meta }) => {
      expect(meta.title).toContain(
        charityPages.includes(name) ? 'Homes for Change' : 'Free For Charity'
      )
    }
  )

  it('Donation Policy title should contain the site name', () => {
    expect(donationMeta.title).toContain('Homes for Change')
  })
})

describe('Policy page rendering', () => {
  it.each(pages)(
    '$name owns exactly one main landmark with the skip target id',
    ({ Component }) => {
      render(<Component />)
      const mains = screen.getAllByRole('main')

      expect(mains).toHaveLength(1)
      expect(mains[0]).toHaveAttribute('id', 'main-content')
    }
  )

  it('Donation Policy renders heading and does not fabricate a validated 501(c)(3) determination', () => {
    render(<DonationPolicyPage />)
    expect(screen.getByText('Donation Policy')).toBeInTheDocument()
    // No validated EIN/501(c)(3) determination exists in FFC's own records
    // for this charity yet — the page must never fabricate one (see
    // src/lib/site.config.ts).
    expect(screen.queryByText(/46-2471893/)).not.toBeInTheDocument()
  })

  it('Donation Policy contains expected sections', () => {
    render(<DonationPolicyPage />)
    expect(screen.getByText('Tax Deductibility')).toBeInTheDocument()
    expect(screen.getByText('Use of Donations')).toBeInTheDocument()
    expect(screen.getByText('Donation Processing')).toBeInTheDocument()
  })

  it('Donation Policy links to the real PayPal donation destination', () => {
    render(<DonationPolicyPage />)
    const paypalLink = screen.getByRole('link', { name: /PayPal/ })
    expect(paypalLink).toHaveAttribute(
      'href',
      'https://www.paypal.com/donate/?hosted_button_id=EDGPK4WY95N5E'
    )
  })

  it('Donation Policy has a contact email link', () => {
    render(<DonationPolicyPage />)
    // The address appears twice (Tax Deductibility hedge + Contact Us).
    const emailLinks = screen.getAllByText('info@homesforchange.org')
    expect(emailLinks.length).toBeGreaterThan(0)
    for (const emailLink of emailLinks) {
      expect(emailLink.closest('a')).toHaveAttribute('href', 'mailto:info@homesforchange.org')
    }
  })

  it('Security Acknowledgements renders heading', () => {
    render(<SecurityAckPage />)
    expect(screen.getByText('Security Acknowledgements')).toBeInTheDocument()
  })

  it('Security Acknowledgements links to vulnerability disclosure policy', () => {
    render(<SecurityAckPage />)
    const link = screen.getByText('Vulnerability Disclosure Policy')
    expect(link.closest('a')).toHaveAttribute('href', '/vulnerability-disclosure-policy')
  })

  it('Cookie Policy renders heading', () => {
    render(<CookiePolicyPage />)
    expect(screen.getByText('Cookie Policy')).toBeInTheDocument()
  })

  it('Terms of Service renders heading', () => {
    render(<TermsPage />)
    expect(screen.getByRole('heading', { name: /Terms of Service/ })).toBeInTheDocument()
  })

  it('Privacy Policy renders heading', () => {
    render(<PrivacyPage />)
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument()
  })

  it('Vulnerability Disclosure Policy renders heading', () => {
    render(<VulnDisclosurePage />)
    expect(
      screen.getByRole('heading', { name: /Vulnerability Disclosure Policy/ })
    ).toBeInTheDocument()
  })
})

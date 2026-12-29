# Well Architected

- [Operational Excellence](<Well Architected/Operational Excellence.md>) - Delivery targets for the site and harness release: deploy on merge, DORA metrics, revert rollback, incident review, and the Tag Manager container exception
- [Security](<Well Architected/Security.md>) - Security targets for the public site and npm channel: identities, least privilege, HTTPS, MFA, audit, CSP, and consent before analytics
- [Reliability](<Well Architected/Reliability.md>) - Reliability targets for the static site: best-effort availability, 1-hour RTO, zero RPO and GitHub Pages limits
- [Performance Efficiency](<Well Architected/Performance Efficiency.md>) - Why server-side performance targets do not apply to this static site
- [Cost Optimization](<Well Architected/Cost Optimization.md>) - Why budget and spend targets do not apply, and the engagement's cost constraints
- [Sustainability](<Well Architected/Sustainability.md>) - Sustainability targets for the static site: 90-day artifact retention; compute and footprint targets do not apply

# Web

- [Accessibility](Web/Accessibility.md) - Accessibility requirements (WCAG 2.2 AA target) for Web Explorer and Web Docs, with verification and flows
- [Web Performance](Web/Performance.md) - Browser-side speed targets for Web Explorer: lab Core Web Vitals and the 300 KB gzip budget
- [Agent Readiness](<Web/Agent Readiness.md>) - How crawlers and AI agents find, read and act on Web Explorer pages
- [SEO Strategy](<Web/SEO Strategy.md>) - Search-visibility strategy for Web Explorer and Web Docs: keyword clusters, one keyword per page and Search Console review
- [Design System](<Web/Design System.md>) - Design-token targets for Web Explorer and Web Docs: token source, theme parity, raw-value lint, and the shared consent banner tokens

# Deployment

- [Environment and Secrets](<Deployment/Environment and Secrets.md>) - Configuration and secrets per GitHub environment, and how secrets stay out of git
- [Pipeline Security](<Deployment/Pipeline Security.md>) - CI and release targets: analysis and dependency gates, action pinning, Scorecard and SLSA provenance

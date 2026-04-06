function PagePlaceholder({ title, description }) {
  return (
    <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--cyan)', border: '1px solid var(--cyan-dim)', borderRadius: '4px', padding: '4px 12px' }}>
        {title}
      </span>
      <h1 style={{ fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: '800', marginTop: '16px', marginBottom: '16px', textAlign: 'center' }}>
        Coming Soon
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: '1.7', textAlign: 'center', maxWidth: '400px' }}>
        {description}
      </p>
    </div>
  );
}

export function Features() {
  return <PagePlaceholder title="Features" description="Our complete feature set including custom role rewards, multi-channel XP scaling, and drag-and-drop rank card editing." />;
}

export function Pricing() {
  return <PagePlaceholder title="Pricing" description="XPLevel is currently in open beta and completely free for early adopters. Premium tiers will be announced soon." />;
}

export function Changelog() {
  return <PagePlaceholder title="Changelog" description="Track the latest updates, bug fixes, and feature additions to the XPLevel ecosystem." />;
}

export function BrandAssets() {
  return <PagePlaceholder title="Brand Assets" description="Download official XPLevel logos, color palettes, and typography for media use." />;
}

export function PrivacyPolicy() {
  return <PagePlaceholder title="Privacy Policy" description="We prioritize 100% data sovereignty. Read exactly how your Discord ID and stats are tracked securely on our local database." />;
}

export function TermsOfService() {
  return <PagePlaceholder title="Terms of Service" description="The rules, guidelines, and legal agreements for using the XPLevel bot and dashboard." />;
}

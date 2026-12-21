export default function PlaceholderPage({ title, description }) {
  return (
    <section className="space-y-2">
      <h1 className="type-page-heading text-neutral-text">{title}</h1>
      <p className="type-body text-neutral-muted">
        {description ?? `${title} page is a placeholder and will be implemented in a later issue.`}
      </p>
    </section>
  )
}

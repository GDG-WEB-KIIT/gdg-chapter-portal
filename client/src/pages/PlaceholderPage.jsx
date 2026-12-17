// TODO(#7): Replace temporary neutral classes with design-system typography and Card component.
export default function PlaceholderPage({ title, description }) {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="text-gray-600">
        {description ?? `${title} page is a placeholder and will be implemented in a later issue.`}
      </p>
    </section>
  )
}

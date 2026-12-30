import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import MemberDashboardPage from './pages/MemberDashboardPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

function Placeholder({ title }) {
  return (
    <section className="space-y-2">
      <h1 className="text-page-heading font-bold text-neutral-text">{title}</h1>
      <p className="text-body text-neutral-muted">
        {title} page will be implemented in a later issue.
      </p>
    </section>
  )
}

// Pages that should show the navbar and sidebar go inside the <Layout /> route.
// Full-screen pages (like login or 404) go outside it.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<MemberDashboardPage />} />
        <Route path="/tasks" element={<Placeholder title="Tasks" />} />
        <Route path="/tasks/:id" element={<Placeholder title="Task details" />} />
        <Route path="/events" element={<Placeholder title="Events" />} />
        <Route path="/events/:id" element={<Placeholder title="Event details" />} />
        <Route path="/finance" element={<Placeholder title="Finance" />} />
        <Route path="/admin" element={<Placeholder title="Admin" />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Services from './pages/Services.jsx';
import Projects from './pages/Projects.jsx';
import Consultants from './pages/Consultants.jsx';
import Contact from './pages/Contact.jsx';
import { Blog, BlogPost, Faq, NotFound, Privacy, ProjectRoute } from './pages/Misc.jsx';
import { ADMIN_PATH } from './config.js';

// The admin panel is loaded only when /admin/nascoo is opened, so visitors never download it.
const Admin = lazy(() => import('./pages/Admin.jsx'));

export default function App() {
  return (
    <Routes>
      <Route
        path={`${ADMIN_PATH.replace(/^\//, '')}/*`}
        element={<Suspense fallback={null}><Admin /></Suspense>}
      />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about/*" element={<About />} />
        <Route path="services/*" element={<Services />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectRoute />} />
        <Route path="consultants/*" element={<Consultants />} />
        <Route path="contact/*" element={<Contact />} />
        <Route path="blogs" element={<Blog />} />
        <Route path="blogs/:id" element={<BlogPost />} />
        <Route path="privacy/*" element={<Privacy />} />
        <Route path="faq/*" element={<Faq />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

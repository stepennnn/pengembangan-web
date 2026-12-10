import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import Projects from './components/Projects';
import Skills from './components/Skills';
import {
  navLinks,
  projectCategories,
  projects,
  skillGroups,
  studentProfile,
} from './data/portfolioData';

export default function App() {
  return (
    <div className="app-shell">
      <Navbar appName={studentProfile.appName} links={navLinks} />

      <main className="app-main">
        <Hero profile={studentProfile} />
        <About profile={studentProfile} />
        <Skills skillGroups={skillGroups} />
        <Projects projects={projects} categories={projectCategories} />
        <Contact socials={studentProfile.socials} />
      </main>

      <Footer profile={studentProfile} />
    </div>
  );
}

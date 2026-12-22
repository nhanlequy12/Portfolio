import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Products from "./components/Products";
import Skills from "./components/Skills";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Buddy from "./components/Buddy";
import Goat from "./components/Goat";
import Rating from "./components/Rating";

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Products />
        <Skills />
        <Contact />
      </main>
      <Rating />
      <Footer />
      <Goat />
      <Buddy />
    </>
  );
}

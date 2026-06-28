import { useLenis } from './hooks/useLenis';
import Navbar from './components/landing/Navbar';
import Hero from './components/landing/Hero';
import Calculator from './components/landing/Calculator';
import Insights from './components/landing/Insights';
import Footer from './components/landing/Footer';

export default function App() {
  useLenis();

  return (
    <main className="bg-paper">
      <Navbar />
      <Hero />
      <Calculator />
      <Insights />
      <Footer />
    </main>
  );
}
import Hero from '../components/home/Hero';
import Intro from '../components/home/Intro';
import FeaturedProducts from '../components/home/FeaturedProducts';
import Collections from '../components/home/Collections';
import HowItWorks from '../components/home/HowItWorks';
import CallToAction from '../components/home/CallToAction';
import usePageTitle from '../utils/usePageTitle';

export default function Home() {
  usePageTitle('Luxury Perfume Decants in Sri Lanka');
  return (
    <>
      <Hero />
      <Intro />
      <FeaturedProducts />
      <Collections />
      <HowItWorks />
      <CallToAction />
    </>
  );
}

import Nav from '../components/Nav';
import Footer from '../components/Footer';
import CanvasHero from '../components/CanvasHero';
import { Marquee, Services, Approach, Process, Team, Work, ContactCta } from '../components/Sections';
export default function Home() {
  return (<><Nav /><main id="top"><CanvasHero /><Marquee /><Services /><Approach /><Process /><Work home /><Team /><ContactCta /></main><Footer /></>);
}

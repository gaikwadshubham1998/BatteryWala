import { Link, useParams } from 'react-router-dom';
import SeoHead from '../components/SeoHead';

const TOPICS = {
  'car-battery-shop': {
    title: 'Car Battery Shop in Pune | Exide & Amaron Car Batteries',
    h1: 'Car Battery Shop in Pune',
    desc: 'Genuine car batteries for hatchbacks, sedans, and SUVs in Pune with doorstep delivery and installation.',
    category: 'car-batteries',
  },
  'bike-battery-shop': {
    title: 'Bike Battery Shop in Pune | Two-Wheeler Batteries',
    h1: 'Bike & Scooter Battery Shop in Pune',
    desc: 'Maintenance-free two-wheeler batteries in Pune with warranty support.',
    category: 'bike-scooter-batteries',
  },
  'inverter-battery-shop': {
    title: 'Inverter Battery Shop in Pune | Home UPS & Tubular Batteries',
    h1: 'Inverter & Home UPS Battery Shop in Pune',
    desc: 'Long-backup tubular inverter batteries and pure sine wave Home UPS systems in Pune.',
    category: 'inverter-batteries',
  },
  'doorstep-battery-installation': {
    title: 'Doorstep Battery Installation in Pune | Car & Inverter Battery Replacement',
    h1: 'Doorstep Battery Installation in Pune',
    desc: 'Fast on-site battery replacement, alternator check, and inverter installation across Pune.',
    category: '',
  },
};

export default function PuneSeoLandingPage() {
  const { topic } = useParams();
  const data = TOPICS[topic] || TOPICS['car-battery-shop'];

  return (
    <>
      <SeoHead title={data.title} description={data.desc} canonicalPath={`/pune/${topic}`} />
      <div className="bg-bw-navy text-white py-5">
        <div className="container">
          <h1 className="h2 text-white mb-2">{data.h1}</h1>
          <p className="opacity-75 mb-4">{data.desc}</p>
          <div className="d-flex gap-3">
            <Link to={data.category ? `/shop?category=${data.category}` : '/shop'} className="btn btn-bw-accent">
              Browse Batteries
            </Link>
            <Link to="/book-service" className="btn btn-outline-light">
              Book Doorstep Service
            </Link>
          </div>
        </div>
      </div>
      <div className="container py-5">
        <div className="bw-card p-4">
          <h2 className="h4 mb-3">Serving All Major Pune Localities</h2>
          <p className="text-muted mb-0">
            Doorstep delivery and installation available across Kothrud, Wakad, Hinjewadi, Baner, Aundh, Viman Nagar, Hadapsar, Kharadi, Shivajinagar, Pimpri-Chinchwad, Sinhagad Road, and Katraj.
          </p>
        </div>
      </div>
    </>
  );
}

import { createRoot } from 'react-dom/client';
import CorbelDashboard from '@/components/ui/corbel-sales-dashboard';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <CorbelDashboard storeName="INNORA · Sales demo" ownerName="Demo owner" palette="sage" />,
);

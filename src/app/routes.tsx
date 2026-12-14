import { Navigate, Route, Routes } from 'react-router-dom';
import { CustomerMenuPage } from '@/features/customer-menu/CustomerMenuPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<CustomerMenuPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

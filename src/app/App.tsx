import { BrowserRouter, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from '../auth/AuthProvider';
import { RequireAuth, RequirePermission } from '../auth/RequireAuth';
import { can, PERMISSIONS } from '../auth/permissions';
import { AppShell } from '../layout/AppShell';
import { AddItemPage } from '../pages/AddItemPage';
import { FloorHomePage } from '../pages/FloorHomePage';
import { ItemPage } from '../pages/ItemPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PositionPage } from '../pages/PositionPage';
import { SignInPage } from '../pages/SignInPage';
import { StockPage } from '../pages/StockPage';

/** People who can read metrics get Position; others get the stock-only home. */
function Home() {
  const { user } = useAuth();
  if (can(user, PERMISSIONS.METRICS_READ)) return <PositionPage />;
  return <RequirePermission permission={PERMISSIONS.INVENTORY_READ}><FloorHomePage /></RequirePermission>;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route element={<RequireAuth><AppShell /></RequireAuth>}>
            <Route index element={<Home />} />
            <Route path="stock" element={<RequirePermission permission={PERMISSIONS.INVENTORY_READ}><StockPage /></RequirePermission>} />
            <Route path="stock/new" element={<RequirePermission permission={PERMISSIONS.INVENTORY_WRITE}><AddItemPage /></RequirePermission>} />
            <Route path="stock/:sku" element={<RequirePermission permission={PERMISSIONS.INVENTORY_READ}><ItemPage /></RequirePermission>} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

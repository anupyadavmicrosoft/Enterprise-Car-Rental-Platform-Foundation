import React, { useState } from 'react';
import { Navbar } from './components/public/Navbar';
import { Footer } from './components/public/Footer';
import { HomePage } from './pages/HomePage';
import { CarsPage } from './pages/CarsPage';
import { CarDetailsPage } from './pages/CarDetailsPage';
import { PricingPage } from './pages/PricingPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { FAQPage } from './pages/FAQPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ServerErrorPage } from './pages/ServerErrorPage';

// Auth Components
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { ForgotPasswordForm } from './components/auth/ForgotPasswordForm';
import { ResetPasswordForm } from './components/auth/ResetPasswordForm';
import { VerifyEmailView } from './components/auth/VerifyEmailView';
import { UnauthorizedView } from './components/auth/UnauthorizedView';
import { ChangePasswordForm } from './components/auth/ChangePasswordForm';
import { SessionManager } from './components/auth/SessionManager';

// Customer Pages
import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage';
import { CustomerCatalogPage } from './pages/customer/CustomerCatalogPage';
import { CustomerReservationsPage } from './pages/customer/CustomerReservationsPage';
import { CustomerPaymentsPage } from './pages/customer/CustomerPaymentsPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';
import { CustomerWishlistPage } from './pages/customer/CustomerWishlistPage';
import { CustomerNotificationsPage } from './pages/customer/CustomerNotificationsPage';
import { CustomerAgreementsPage } from './pages/customer/CustomerAgreementsPage';
import { CustomerDocumentsPage } from './pages/customer/CustomerDocumentsPage';
import { CustomerSettingsPage } from './pages/customer/CustomerSettingsPage';

// Admin Layout & Pages
import { AdminLayout } from './components/layouts/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminReservationsPage } from './pages/admin/AdminReservationsPage';
import { AdminVehiclesPage } from './pages/admin/AdminVehiclesPage';
import { AdminAddVehiclePage } from './pages/admin/AdminAddVehiclePage';
import { AdminEditVehiclePage } from './pages/admin/AdminEditVehiclePage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminFeaturesPage } from './pages/admin/AdminFeaturesPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminAgreementsPage } from './pages/admin/AdminAgreementsPage';
import { AdminLicensesPage } from './pages/admin/AdminLicensesPage';
import { AdminCouponsPage } from './pages/admin/AdminCouponsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminNotificationsPage } from './pages/admin/AdminNotificationsPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './components/ui/Card';
import { Badge } from './components/ui/Badge';
import { Button } from './components/ui/Button';

import { useAuth } from './hooks/useAuth';
import { useRBAC } from './hooks/useRBAC';
import { USER_ROLES } from './constants/roles';
import { PERMISSIONS } from './constants/permissions';
import { VehicleExtended } from './data/mockVehicles';

export type PublicPage =
  | 'home'
  | 'cars'
  | 'car-details'
  | 'pricing'
  | 'about'
  | 'contact'
  | 'faq'
  | 'privacy'
  | 'terms'
  | '404'
  | '500'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'change-password'
  | 'session-manager'
  | 'unauthorized'
  // Customer Portal Routes
  | 'customer-layout'
  | 'customer-dashboard'
  | 'customer-catalog'
  | 'customer-reservations'
  | 'customer-payments'
  | 'customer-profile'
  | 'customer-wishlist'
  | 'customer-notifications'
  | 'customer-agreements'
  | 'customer-documents'
  | 'customer-settings'
  // Admin Panel Routes
  | 'admin-layout'
  | 'admin-dashboard'
  | 'admin-reservations'
  | 'admin-vehicles'
  | 'admin-vehicles-add'
  | 'admin-vehicles-edit'
  | 'admin-categories'
  | 'admin-features'
  | 'admin-customers'
  | 'admin-payments'
  | 'admin-agreements'
  | 'admin-licenses'
  | 'admin-coupons'
  | 'admin-analytics'
  | 'admin-notifications'
  | 'admin-audit'
  | 'admin-settings'
  | 'rbac-matrix';

export default function App() {
  const { role, login, logout } = useAuth();
  const { can, permissions, isAdmin, isCustomer, isGuest } = useRBAC();
  const [activePage, setActivePage] = useState<PublicPage>('home');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('veh-porsche-911');
  const [editVehicleId, setEditVehicleId] = useState<string>('');
  const [initialCategory, setInitialCategory] = useState<string>('all');
  const [showAuthInspector, setShowAuthInspector] = useState<boolean>(false);

  const handleNavigate = (page: string, params?: any) => {
    if (params?.vehicleId) {
      setSelectedVehicleId(params.vehicleId);
    }
    if (params?.id) {
      setEditVehicleId(params.id);
    }
    if (params?.categoryId) {
      setInitialCategory(params.categoryId);
    }
    setActivePage(page as PublicPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectVehicle = (vehicle: VehicleExtended) => {
    setSelectedVehicleId(vehicle.id);
    setActivePage('car-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderContent = () => {
    switch (activePage) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} onSelectVehicle={handleSelectVehicle} />;
      case 'cars':
        return (
          <CarsPage
            initialCategoryId={initialCategory}
            onSelectVehicle={handleSelectVehicle}
            onNavigate={handleNavigate}
          />
        );
      case 'car-details':
        return (
          <CarDetailsPage
            vehicleId={selectedVehicleId}
            onNavigate={handleNavigate}
            onSelectVehicle={handleSelectVehicle}
          />
        );
      case 'pricing':
        return <PricingPage onNavigate={handleNavigate} />;
      case 'about':
        return <AboutPage onNavigate={handleNavigate} />;
      case 'contact':
        return <ContactPage onNavigate={handleNavigate} />;
      case 'faq':
        return <FAQPage onNavigate={handleNavigate} />;
      case 'privacy':
        return <PrivacyPage onNavigate={handleNavigate} />;
      case 'terms':
        return <TermsPage onNavigate={handleNavigate} />;
      case '404':
        return <NotFoundPage onNavigate={handleNavigate} />;
      case '500':
        return <ServerErrorPage onNavigate={handleNavigate} />;

      // Auth Views
      case 'login':
        return (
          <div className="max-w-md mx-auto py-12">
            <LoginForm
              onNavigate={(p) => setActivePage(p as PublicPage)}
              onSuccess={() => setActivePage(isCustomer() ? 'customer-dashboard' : isAdmin() ? 'admin-dashboard' : 'home')}
            />
          </div>
        );
      case 'register':
        return (
          <div className="max-w-md mx-auto py-12">
            <RegisterForm
              onNavigate={(p) => setActivePage(p as PublicPage)}
              onSuccess={() => setActivePage('verify-email')}
            />
          </div>
        );
      case 'forgot-password':
        return (
          <div className="max-w-md mx-auto py-12">
            <ForgotPasswordForm onNavigate={(p) => setActivePage(p as PublicPage)} />
          </div>
        );
      case 'reset-password':
        return (
          <div className="max-w-md mx-auto py-12">
            <ResetPasswordForm onNavigate={(p) => setActivePage(p as PublicPage)} />
          </div>
        );
      case 'verify-email':
        return (
          <div className="max-w-md mx-auto py-12">
            <VerifyEmailView onNavigate={(p) => setActivePage(p as PublicPage)} />
          </div>
        );
      case 'unauthorized':
        return <UnauthorizedView onNavigate={(p) => setActivePage(p as PublicPage)} />;
      case 'change-password':
        return (
          <div className="max-w-md mx-auto py-12">
            <ChangePasswordForm />
          </div>
        );
      case 'session-manager':
        return (
          <div className="max-w-2xl mx-auto py-12">
            <SessionManager />
          </div>
        );

      // Customer Portal Pages
      case 'customer-layout':
      case 'customer-dashboard':
        return <CustomerDashboardPage onNavigate={handleNavigate} />;
      case 'customer-catalog':
        return <CustomerCatalogPage onNavigate={handleNavigate} />;
      case 'customer-reservations':
        return <CustomerReservationsPage onNavigate={handleNavigate} />;
      case 'customer-payments':
        return <CustomerPaymentsPage onNavigate={handleNavigate} />;
      case 'customer-profile':
        return <CustomerProfilePage onNavigate={handleNavigate} />;
      case 'customer-wishlist':
        return <CustomerWishlistPage onNavigate={handleNavigate} />;
      case 'customer-notifications':
        return <CustomerNotificationsPage onNavigate={handleNavigate} />;
      case 'customer-agreements':
        return <CustomerAgreementsPage onNavigate={handleNavigate} />;
      case 'customer-documents':
        return <CustomerDocumentsPage onNavigate={handleNavigate} />;
      case 'customer-settings':
        return <CustomerSettingsPage onNavigate={handleNavigate} />;

      // Admin Pages
      case 'admin-layout':
      case 'admin-dashboard':
        return (
          <AdminLayout activeSection="admin-dashboard" onNavigate={handleNavigate}>
            <AdminDashboardPage onNavigate={handleNavigate} />
          </AdminLayout>
        );
      case 'admin-reservations':
        return (
          <AdminLayout activeSection="admin-reservations" onNavigate={handleNavigate}>
            <AdminReservationsPage />
          </AdminLayout>
        );
      case 'admin-vehicles':
        return (
          <AdminLayout activeSection="admin-vehicles" onNavigate={handleNavigate}>
            <AdminVehiclesPage onNavigate={handleNavigate} />
          </AdminLayout>
        );
      case 'admin-vehicles-add':
        return (
          <AdminLayout activeSection="admin-vehicles" onNavigate={handleNavigate}>
            <AdminAddVehiclePage onNavigate={handleNavigate} />
          </AdminLayout>
        );
      case 'admin-vehicles-edit':
        return (
          <AdminLayout activeSection="admin-vehicles" onNavigate={handleNavigate}>
            <AdminEditVehiclePage vehicleId={editVehicleId || 'veh-porsche-911'} onNavigate={handleNavigate} />
          </AdminLayout>
        );
      case 'admin-categories':
        return (
          <AdminLayout activeSection="admin-categories" onNavigate={handleNavigate}>
            <AdminCategoriesPage onNavigate={handleNavigate} />
          </AdminLayout>
        );
      case 'admin-features':
        return (
          <AdminLayout activeSection="admin-features" onNavigate={handleNavigate}>
            <AdminFeaturesPage onNavigate={handleNavigate} />
          </AdminLayout>
        );
      case 'admin-customers':
        return (
          <AdminLayout activeSection="admin-customers" onNavigate={handleNavigate}>
            <AdminCustomersPage />
          </AdminLayout>
        );
      case 'admin-payments':
        return (
          <AdminLayout activeSection="admin-payments" onNavigate={handleNavigate}>
            <AdminPaymentsPage />
          </AdminLayout>
        );
      case 'admin-agreements':
        return (
          <AdminLayout activeSection="admin-agreements" onNavigate={handleNavigate}>
            <AdminAgreementsPage />
          </AdminLayout>
        );
      case 'admin-licenses':
        return (
          <AdminLayout activeSection="admin-licenses" onNavigate={handleNavigate}>
            <AdminLicensesPage />
          </AdminLayout>
        );
      case 'admin-coupons':
        return (
          <AdminLayout activeSection="admin-coupons" onNavigate={handleNavigate}>
            <AdminCouponsPage />
          </AdminLayout>
        );
      case 'admin-analytics':
        return (
          <AdminLayout activeSection="admin-analytics" onNavigate={handleNavigate}>
            <AdminAnalyticsPage />
          </AdminLayout>
        );
      case 'admin-notifications':
        return (
          <AdminLayout activeSection="admin-notifications" onNavigate={handleNavigate}>
            <AdminNotificationsPage />
          </AdminLayout>
        );
      case 'admin-audit':
        return (
          <AdminLayout activeSection="admin-audit" onNavigate={handleNavigate}>
            <AdminAuditLogsPage />
          </AdminLayout>
        );
      case 'admin-settings':
        return (
          <AdminLayout activeSection="admin-settings" onNavigate={handleNavigate}>
            <AdminSettingsPage />
          </AdminLayout>
        );

      case 'rbac-matrix':
        return (
          <div className="max-w-4xl mx-auto py-8">
            <Card>
              <CardHeader>
                <CardTitle>Role-Based Access Control (RBAC) Security Matrix</CardTitle>
                <CardDescription>
                  Active Context Role: <strong className="text-foreground">[{role}]</strong>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-muted/50 rounded-xl border border-border">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                    Granted Permissions for [{role}]
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {permissions.map((perm) => (
                      <Badge key={perm} variant="green">
                        ✓ {perm}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                    Security Access Test Matrix
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { name: 'View Vehicles', perm: PERMISSIONS.VEHICLES_VIEW },
                      { name: 'Create Bookings', perm: PERMISSIONS.BOOKINGS_CREATE },
                      { name: 'Manage Fleet Inventory', perm: PERMISSIONS.VEHICLES_MANAGE },
                      { name: 'Manage All Customer Reservations', perm: PERMISSIONS.BOOKINGS_MANAGE_ALL },
                      { name: 'View Revenue Analytics', perm: PERMISSIONS.ANALYTICS_VIEW },
                      { name: 'View Audit Logs', perm: PERMISSIONS.AUDIT_LOGS_VIEW },
                    ].map((item) => {
                      const allowed = can(item.perm);
                      return (
                        <div
                          key={item.name}
                          className={`p-3 rounded-lg border flex items-center justify-between text-xs font-semibold ${
                            allowed
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                              : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          <span>{item.name}</span>
                          <Badge variant={allowed ? 'green' : 'red'}>
                            {allowed ? 'AUTHORIZED' : 'ACCESS DENIED'}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      default:
        return <HomePage onNavigate={handleNavigate} onSelectVehicle={handleSelectVehicle} />;
    }
  };

  const isPortalLayout = activePage.startsWith('admin-') || activePage.startsWith('customer-');

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans antialiased transition-colors duration-200">
      {/* Top Admin / Auth Demo Inspector Bar */}
      <div className="bg-muted/80 text-foreground text-[11px] py-1 px-4 border-b border-border">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="font-bold text-muted-foreground">
              Enterprise Portal Active | Role Context: <strong className="text-foreground">[{role}]</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAuthInspector(!showAuthInspector)}
              className="text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              {showAuthInspector ? 'Hide Auth Inspector' : 'Show Auth & RBAC Inspector'}
            </button>

            <button
              onClick={() => handleNavigate('404')}
              className="text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Demo 404
            </button>

            <button
              onClick={() => handleNavigate('500')}
              className="text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Demo 500
            </button>
          </div>
        </div>
      </div>

      {/* Auth Inspector Dropdown if toggled */}
      {showAuthInspector && (
        <div className="bg-card text-card-foreground border-b border-border p-4">
          <div className="max-w-7xl mx-auto space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-muted-foreground">Switch Security Role Context:</span>
              <div className="flex gap-2">
                <Button size="sm" variant={isGuest() ? 'primary' : 'ghost'} onClick={logout}>
                  Guest
                </Button>
                <Button
                  size="sm"
                  variant={isCustomer() ? 'primary' : 'ghost'}
                  onClick={() => {
                    login(USER_ROLES.CUSTOMER);
                    handleNavigate('customer-dashboard');
                  }}
                >
                  Customer
                </Button>
                <Button
                  size="sm"
                  variant={isAdmin() ? 'primary' : 'ghost'}
                  onClick={() => {
                    login(USER_ROLES.ADMIN);
                    handleNavigate('admin-dashboard');
                  }}
                >
                  Admin
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
              {[
                { id: 'login', label: 'Login' },
                { id: 'register', label: 'Register' },
                { id: 'session-manager', label: 'Session Manager' },
                { id: 'unauthorized', label: '403 Unauthorized' },
                { id: 'rbac-matrix', label: 'RBAC Inspector' },
                { id: 'customer-dashboard', label: 'Customer Portal Dashboard' },
                { id: 'customer-reservations', label: 'My Reservations' },
                { id: 'customer-catalog', label: 'Vehicle Catalog' },
                { id: 'admin-dashboard', label: 'Admin Executive Dashboard' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className="px-2.5 py-1 bg-secondary border border-border rounded text-[11px] font-bold text-secondary-foreground hover:bg-accent cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Render Public Navbar ONLY if not in a full Portal Layout */}
      {!isPortalLayout && <Navbar activePage={activePage} onNavigate={handleNavigate} userRole={role} />}

      {/* Main Content Area */}
      <main className="flex-1">{renderContent()}</main>

      {/* Render Public Footer ONLY if not in a full Portal Layout */}
      {!isPortalLayout && <Footer onNavigate={handleNavigate} />}
    </div>
  );
}

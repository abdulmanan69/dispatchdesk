import { createBrowserRouter } from 'react-router';
import { Loading } from './components/ui.jsx';
import { page, layout, requires, feature, area, bindRouter, NotFound, RouteError, PageError } from './context/routes.jsx';
import { SOLUTION_SLUGS } from './solutionSlugs.js';

/**
 * Routes load lazily with React Router's route-level `lazy`, so a page's chunk downloads in parallel with the
 * layout's chunk and with /api/auth/me instead of after them. Public pages and the driver's /track page never load
 * the app shell. A missing chunk after a deploy reloads the tab once (see context/reload.js).
 * Errors: a crash inside a page shows PageError inside the layout (sidebar and header keep working); only a crash
 * of a layout itself shows the full-screen RouteError.
 */

const boot = <Loading className="h-full" />;


export const router = createBrowserRouter([
  // Driver live-location link: public, no app chrome, opened on the driver's phone.
  { path: '/track/:token', errorElement: <RouteError />, hydrateFallbackElement: boot, lazy: page(() => import('./pages/track/DriverTrack.jsx')) },
  { path: '/t/:token', errorElement: <RouteError />, hydrateFallbackElement: boot, lazy: page(() => import('./pages/track/LoadTrack.jsx')) },
  { path: '/portal/:token', errorElement: <RouteError />, hydrateFallbackElement: boot, lazy: page(() => import('./pages/portal/CarrierPortal.jsx')) },
  { path: '/onboard/:token', errorElement: <RouteError />, hydrateFallbackElement: boot, lazy: page(() => import('./pages/onboard/CarrierOnboarding.jsx')) },
  { path: '/carrier', errorElement: <RouteError />, hydrateFallbackElement: boot, lazy: page(() => import('./pages/portal/CarrierAccount.jsx')) },
  {
    lazy: layout(() => import('./layouts/PublicLayout.jsx')),
    errorElement: <RouteError />,
    hydrateFallbackElement: boot,
    children: [{
      errorElement: <PageError />,
      children: [
        { path: '/', lazy: page(() => import('./pages/public/Home.jsx')) },
        { path: '/features', lazy: page(() => import('./pages/public/Features.jsx')) },
        { path: '/features/:slug', lazy: page(() => import('./pages/public/FeaturePage.jsx')) },
        // Solution pages (server/src/content/solutionPages.js); a test keeps this list in step with that file.
        ...SOLUTION_SLUGS.map((slug) => ({ path: `/${slug}`, lazy: page(() => import('./pages/public/SolutionPage.jsx')) })),
        { path: '/blog', lazy: page(() => import('./pages/public/BlogPage.jsx')) },
        { path: '/blog/*', lazy: page(() => import('./pages/public/BlogPage.jsx')) },
        { path: '/help', lazy: page(() => import('./pages/public/HelpHub.jsx')) },
        { path: '/help/:slug', lazy: page(() => import('./pages/public/HelpArticle.jsx')) },
        { path: '/pricing', lazy: page(() => import('./pages/public/Pricing.jsx')) },
        { path: '/training', lazy: page(() => import('./pages/training/PublicTraining.jsx'), feature('trainingProgram', '/features')) },
        { path: '/marketplace', lazy: page(() => import('./pages/marketplace/MarketplaceBrowse.jsx'), feature('marketplace', '/')) },
        { path: '/marketplace/:id', lazy: page(() => import('./pages/marketplace/ListingDetail.jsx'), feature('marketplace', '/')) },
        { path: '/community', lazy: page(() => import('./pages/community/CommunityFeed.jsx')) },
        { path: '/community/:id', lazy: page(() => import('./pages/community/PostDetail.jsx')) },
        { path: '/u/:userId', lazy: page(() => import('./pages/community/UserProfile.jsx')) },
        { path: '/login', lazy: page(() => import('./pages/auth/Login.jsx')) },
        { path: '/register', lazy: page(() => import('./pages/auth/Register.jsx')) },
        { path: '/forgot-password', lazy: page(() => import('./pages/auth/ForgotPassword.jsx')) },
        { path: '/reset-password', lazy: page(() => import('./pages/auth/ResetPassword.jsx')) },
        { path: '/verify-email', lazy: page(() => import('./pages/auth/VerifyEmail.jsx')) },
        { path: '/invite/:token', lazy: page(() => import('./pages/team/AcceptInvite.jsx')) },
        { path: '/unsubscribe', lazy: page(() => import('./pages/public/Unsubscribe.jsx')) },
        { path: '/terms', lazy: page(() => import('./pages/public/Terms.jsx')) },
        { path: '/privacy', lazy: page(() => import('./pages/public/Privacy.jsx')) },
        { path: '/refunds', lazy: page(() => import('./pages/public/Refunds.jsx')) },
        { path: '*', element: <NotFound /> },
      ],
    }],
  },
  {
    path: '/app',
    lazy: layout(() => import('./layouts/AppLayout.jsx')),
    errorElement: <RouteError />,
    hydrateFallbackElement: <Loading label="Loading your workspace…" className="h-full" />,
    children: [{
      errorElement: <PageError />,
      children: [
        { index: true, lazy: page(() => import('./pages/dashboard/Dashboard.jsx')) },
        // Leads & CRM
        { path: 'discover', lazy: page(() => import('./pages/carriers/Discover.jsx'), area('sales')) },
        { path: 'carrier-check', lazy: page(() => import('./pages/carriers/CarrierCheck.jsx')) },
        { path: 'market', lazy: page(() => import('./pages/market/Market.jsx')) },
        { path: 'fleet', lazy: page(() => import('./pages/fleet/Fleet.jsx'), area('dispatch')) },
        { path: 'today', lazy: page(() => import('./pages/today/Today.jsx'), area('dispatch')) },
        { path: 'templates', lazy: page(() => import('./pages/templates/Templates.jsx')) },
        { path: 'invoices', lazy: page(() => import('./pages/invoices/Invoices.jsx'), area('dispatch')) },
        { path: 'reports', lazy: page(() => import('./pages/reports/Reports.jsx'), area('dispatch')) },
        { path: 'new-authority', lazy: page(() => import('./pages/leads/NewAuthority.jsx'), area('sales')) },
        { path: 'truck-posts', lazy: page(() => import('./pages/leads/TruckPosts.jsx'), area('dispatch')) },
        { path: 'lead-generator', lazy: page(() => import('./pages/carriers/LeadGenerator.jsx'), area('sales')) },
        { path: 'carriers', lazy: page(() => import('./pages/carriers/CarrierList.jsx')) },
        { path: 'carriers/:id', lazy: page(() => import('./pages/carriers/CarrierDetail.jsx')) },
        { path: 'import', lazy: page(() => import('./pages/carriers/ImportCsv.jsx'), area('sales')) },
        { path: 'pipeline', lazy: page(() => import('./pages/carriers/Pipeline.jsx')) },
        { path: 'prospecting', lazy: page(() => import('./pages/prospecting/Prospecting.jsx'), area('sales')) },
        { path: 'sequences', lazy: page(() => import('./pages/prospecting/Sequences.jsx'), area('sales')) },
        { path: 'sequences/:id', lazy: page(() => import('./pages/prospecting/SequenceEditor.jsx'), area('sales')) },
        { path: 'dialer', lazy: page(() => import('./pages/calling/PowerDialer.jsx'), area('sales')) },
        { path: 'call-scripts', lazy: page(() => import('./pages/calling/CallScripts.jsx'), area('sales')) },
        { path: 'tools', lazy: page(() => import('./pages/tools/ToolsHub.jsx'), area('dispatch')) },
        { path: 'extension', lazy: page(() => import('./pages/calling/ExtensionSetup.jsx')) },
        { path: 'follow-ups', lazy: page(() => import('./pages/prospecting/FollowUps.jsx')) },
        // Deals & dispatch
        { path: 'opportunities', lazy: page(() => import('./pages/deals/Opportunities.jsx'), area('sales')) },
        { path: 'customers', lazy: page(() => import('./pages/deals/Customers.jsx')) },
        { path: 'customers/:id', lazy: page(() => import('./pages/deals/CustomerDetail.jsx')) },
        { path: 'brokers', lazy: page(() => import('./pages/dispatch/Brokers.jsx'), area('dispatch')) },
        { path: 'brokers/:id', lazy: page(() => import('./pages/dispatch/BrokerDetail.jsx'), area('dispatch')) },
        { path: 'loads', lazy: page(() => import('./pages/dispatch/Loads.jsx'), area('dispatch')) },
        { path: 'loads/calculator', lazy: page(() => import('./pages/dispatch/RateCalculator.jsx'), area('dispatch')) },
        // Outreach & AI
        { path: 'email', lazy: page(() => import('./pages/email/EmailCenter.jsx')) },
        { path: 'automations', lazy: page(() => import('./pages/email/Automations.jsx'), area('sales')) },
        { path: 'ai', lazy: page(() => import('./pages/ai/AiDispatcher.jsx')) },
        { path: 'ai/knowledge', lazy: page(() => import('./pages/ai/KnowledgeBase.jsx')) },
        // Grow
        { path: 'training', lazy: page(() => import('./pages/training/TrainingHome.jsx')) },
        { path: 'training/messages', lazy: page(() => import('./pages/training/TrainerMessages.jsx'), feature('trainingProgram', '/app/training')) },
        { path: 'training/:slug', lazy: page(() => import('./pages/training/CourseView.jsx')) },
        { path: 'training/:slug/:lessonId', lazy: page(() => import('./pages/training/LessonView.jsx')) },
        { path: 'marketplace', lazy: page(() => import('./pages/marketplace/MyMarketplace.jsx'), feature('marketplace', '/app')) },
        { path: 'marketplace/new', lazy: page(() => import('./pages/marketplace/ListingForm.jsx'), feature('marketplace', '/app')) },
        { path: 'marketplace/:id/edit', lazy: page(() => import('./pages/marketplace/ListingForm.jsx'), feature('marketplace', '/app')) },
        { path: 'community', lazy: page(() => import('./pages/community/CommunityFeed.jsx')) },
        { path: 'community/:id', lazy: page(() => import('./pages/community/PostDetail.jsx')) },
        { path: 'team', lazy: page(() => import('./pages/team/Team.jsx')) },
        { path: 'chat', lazy: page(() => import('./pages/team/TeamChat.jsx')) },
        // Account
        { path: 'billing', lazy: page(() => import('./pages/account/Billing.jsx')) },
        { path: 'partner', lazy: page(() => import('./pages/account/Partner.jsx')) },
        { path: 'settings', lazy: page(() => import('./pages/account/Settings.jsx')) },
        { path: 'notifications', lazy: page(() => import('./pages/account/Notifications.jsx')) },
        // Admin (backend enforces admin.* permissions on every API call)
        { path: 'admin', lazy: page(() => import('./pages/admin/Admin.jsx'), requires('admin.access')) },
        { path: 'admin/training', lazy: page(() => import('./pages/training/TrainingAdmin.jsx'), requires('training.manage')) },
        { path: '*', element: <NotFound /> },
      ],
    }],
  },
]);

bindRouter(router);

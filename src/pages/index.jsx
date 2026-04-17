import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./Layout.jsx";

const Automation = lazy(() => import("./Automation"));
const ChangeOrders = lazy(() => import("./ChangeOrders"));
const ClientDetail = lazy(() => import("./ClientDetail"));
const Clients = lazy(() => import("./Clients"));
const Communications = lazy(() => import("./Communications"));
const Dashboard = lazy(() => import("./Dashboard"));
const Dispatching = lazy(() => import("./Dispatching"));
const Expenses = lazy(() => import("./Expenses"));
const Home = lazy(() => import("./Home"));
const InvoiceDetail = lazy(() => import("./InvoiceDetail"));
const Invoices = lazy(() => import("./Invoices"));
const Leads = lazy(() => import("./Leads"));
const OwnerView = lazy(() => import("./OwnerView"));
const Payroll = lazy(() => import("./Payroll"));
const ProjectDetail = lazy(() => import("./ProjectDetail"));
const Projects = lazy(() => import("./Projects"));
const ReportARAging = lazy(() => import("./ReportARAging"));
const ReportBudgetVsActuals = lazy(() => import("./ReportBudgetVsActuals"));
const ReportCashFlow = lazy(() => import("./ReportCashFlow"));
const ReportLeadSource = lazy(() => import("./ReportLeadSource"));
const ReportProfitLoss = lazy(() => import("./ReportProfitLoss"));
const ReportProjectProfitability = lazy(() => import("./ReportProjectProfitability"));
const ReportRevenueByClient = lazy(() => import("./ReportRevenueByClient"));
const ReportSalesPipeline = lazy(() => import("./ReportSalesPipeline"));
const ReportTechnicianPerformance = lazy(() => import("./ReportTechnicianPerformance"));
const ReportWIP = lazy(() => import("./ReportWIP"));
const Reports = lazy(() => import("./Reports"));
const ReportsHub = lazy(() => import("./ReportsHub"));
const Schedule = lazy(() => import("./Schedule"));
const Settings = lazy(() => import("./Settings"));
const Tasks = lazy(() => import("./Tasks"));
const TechnicianView = lazy(() => import("./TechnicianView"));
const JobChecklists = lazy(() => import("./JobChecklists"));
const Estimates = lazy(() => import("./Estimates"));
const EstimateBuilder = lazy(() => import("./EstimateBuilder"));
const PurchaseOrders = lazy(() => import("./PurchaseOrders"));
const Subcontractors = lazy(() => import("./Subcontractors"));
const CustomerPortal = lazy(() => import("./CustomerPortal"));
const CreateDispatch = lazy(() => import("./CreateDispatch"));

const PAGE_NAMES = [
  "Automation", "ChangeOrders", "ClientDetail", "Clients", "Communications",
  "Dashboard", "Dispatching", "Expenses", "Home", "InvoiceDetail", "Invoices",
  "Leads", "OwnerView", "Payroll", "ProjectDetail", "Projects",
  "ReportARAging", "ReportBudgetVsActuals", "ReportCashFlow", "ReportLeadSource",
  "ReportProfitLoss", "ReportProjectProfitability", "ReportRevenueByClient",
  "ReportSalesPipeline", "ReportTechnicianPerformance", "ReportWIP",
  "Reports", "ReportsHub", "Schedule", "Settings", "Tasks", "TechnicianView",
  "JobChecklists", "Estimates", "EstimateBuilder", "PurchaseOrders",
  "Subcontractors", "CustomerPortal", "CreateDispatch",
];

function _getCurrentPage(url) {
  if (url.endsWith("/")) {
    url = url.slice(0, -1);
  }
  let urlLastPart = url.split("/").pop();
  if (urlLastPart.includes("?")) {
    urlLastPart = urlLastPart.split("?")[0];
  }
  const pageName = PAGE_NAMES.find(page => page.toLowerCase() === urlLastPart.toLowerCase());
  return pageName || PAGE_NAMES[0];
}

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-gray-500 text-sm">Loading...</div>
    </div>
  );
}

function PagesContent() {
  const location = useLocation();
  const currentPage = _getCurrentPage(location.pathname);

  return (
    <Layout currentPageName={currentPage}>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Automation />} />
          <Route path="/Automation" element={<Automation />} />
          <Route path="/ChangeOrders" element={<ChangeOrders />} />
          <Route path="/ClientDetail" element={<ClientDetail />} />
          <Route path="/Clients" element={<Clients />} />
          <Route path="/Communications" element={<Communications />} />
          <Route path="/Dashboard" element={<Dashboard />} />
          <Route path="/Dispatching" element={<Dispatching />} />
          <Route path="/Expenses" element={<Expenses />} />
          <Route path="/Home" element={<Home />} />
          <Route path="/InvoiceDetail" element={<InvoiceDetail />} />
          <Route path="/Invoices" element={<Invoices />} />
          <Route path="/Leads" element={<Leads />} />
          <Route path="/OwnerView" element={<OwnerView />} />
          <Route path="/Payroll" element={<Payroll />} />
          <Route path="/ProjectDetail" element={<ProjectDetail />} />
          <Route path="/Projects" element={<Projects />} />
          <Route path="/ReportARAging" element={<ReportARAging />} />
          <Route path="/ReportBudgetVsActuals" element={<ReportBudgetVsActuals />} />
          <Route path="/ReportCashFlow" element={<ReportCashFlow />} />
          <Route path="/ReportLeadSource" element={<ReportLeadSource />} />
          <Route path="/ReportProfitLoss" element={<ReportProfitLoss />} />
          <Route path="/ReportProjectProfitability" element={<ReportProjectProfitability />} />
          <Route path="/ReportRevenueByClient" element={<ReportRevenueByClient />} />
          <Route path="/ReportSalesPipeline" element={<ReportSalesPipeline />} />
          <Route path="/ReportTechnicianPerformance" element={<ReportTechnicianPerformance />} />
          <Route path="/ReportWIP" element={<ReportWIP />} />
          <Route path="/Reports" element={<Reports />} />
          <Route path="/ReportsHub" element={<ReportsHub />} />
          <Route path="/Schedule" element={<Schedule />} />
          <Route path="/Settings" element={<Settings />} />
          <Route path="/Tasks" element={<Tasks />} />
          <Route path="/TechnicianView" element={<TechnicianView />} />
          <Route path="/JobChecklists" element={<JobChecklists />} />
          <Route path="/Estimates" element={<Estimates />} />
          <Route path="/EstimateBuilder" element={<EstimateBuilder />} />
          <Route path="/PurchaseOrders" element={<PurchaseOrders />} />
          <Route path="/Subcontractors" element={<Subcontractors />} />
          <Route path="/CustomerPortal" element={<CustomerPortal />} />
          <Route path="/CreateDispatch" element={<CreateDispatch />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

export default function Pages() {
  return (
    <Router>
      <PagesContent />
    </Router>
  );
}

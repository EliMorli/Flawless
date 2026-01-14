import Layout from "./Layout.jsx";

import Automation from "./Automation";

import ChangeOrders from "./ChangeOrders";

import ClientDetail from "./ClientDetail";

import Clients from "./Clients";

import Communications from "./Communications";

import Dashboard from "./Dashboard";

import Dispatching from "./Dispatching";

import Expenses from "./Expenses";

import Home from "./Home";

import InvoiceDetail from "./InvoiceDetail";

import Invoices from "./Invoices";

import Leads from "./Leads";

import OwnerView from "./OwnerView";

import Payroll from "./Payroll";

import ProjectDetail from "./ProjectDetail";

import Projects from "./Projects";

import ReportARAging from "./ReportARAging";

import ReportBudgetVsActuals from "./ReportBudgetVsActuals";

import ReportCashFlow from "./ReportCashFlow";

import ReportLeadSource from "./ReportLeadSource";

import ReportProfitLoss from "./ReportProfitLoss";

import ReportProjectProfitability from "./ReportProjectProfitability";

import ReportRevenueByClient from "./ReportRevenueByClient";

import ReportSalesPipeline from "./ReportSalesPipeline";

import ReportTechnicianPerformance from "./ReportTechnicianPerformance";

import ReportWIP from "./ReportWIP";

import Reports from "./Reports";

import ReportsHub from "./ReportsHub";

import Schedule from "./Schedule";

import Settings from "./Settings";

import Tasks from "./Tasks";

import TechnicianView from "./TechnicianView";

import JobChecklists from "./JobChecklists";

import Estimates from "./Estimates";

import EstimateBuilder from "./EstimateBuilder";

import PurchaseOrders from "./PurchaseOrders";

import Subcontractors from "./Subcontractors";

import CustomerPortal from "./CustomerPortal";

import CreateDispatch from "./CreateDispatch";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Automation: Automation,
    
    ChangeOrders: ChangeOrders,
    
    ClientDetail: ClientDetail,
    
    Clients: Clients,
    
    Communications: Communications,
    
    Dashboard: Dashboard,
    
    Dispatching: Dispatching,
    
    Expenses: Expenses,
    
    Home: Home,
    
    InvoiceDetail: InvoiceDetail,
    
    Invoices: Invoices,
    
    Leads: Leads,
    
    OwnerView: OwnerView,
    
    Payroll: Payroll,
    
    ProjectDetail: ProjectDetail,
    
    Projects: Projects,
    
    ReportARAging: ReportARAging,
    
    ReportBudgetVsActuals: ReportBudgetVsActuals,
    
    ReportCashFlow: ReportCashFlow,
    
    ReportLeadSource: ReportLeadSource,
    
    ReportProfitLoss: ReportProfitLoss,
    
    ReportProjectProfitability: ReportProjectProfitability,
    
    ReportRevenueByClient: ReportRevenueByClient,
    
    ReportSalesPipeline: ReportSalesPipeline,
    
    ReportTechnicianPerformance: ReportTechnicianPerformance,
    
    ReportWIP: ReportWIP,
    
    Reports: Reports,
    
    ReportsHub: ReportsHub,
    
    Schedule: Schedule,
    
    Settings: Settings,
    
    Tasks: Tasks,
    
    TechnicianView: TechnicianView,
    
    JobChecklists: JobChecklists,
    
    Estimates: Estimates,
    
    EstimateBuilder: EstimateBuilder,
    
    PurchaseOrders: PurchaseOrders,
    
    Subcontractors: Subcontractors,
    
    CustomerPortal: CustomerPortal,
    
    CreateDispatch: CreateDispatch,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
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
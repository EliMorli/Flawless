// Demo seed data for Flawless Remodeling app

const STORAGE_PREFIX = 'flawless_';
const SEEDED_KEY = STORAGE_PREFIX + 'demo_seeded';

// Check if already seeded
export const isSeeded = () => {
  return localStorage.getItem(SEEDED_KEY) === 'true';
};

// Mark as seeded
const markSeeded = () => {
  localStorage.setItem(SEEDED_KEY, 'true');
};

// Save collection helper
const saveCollection = (name, data) => {
  localStorage.setItem(STORAGE_PREFIX + name, JSON.stringify(data));
};

// Generate dates relative to today
const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
};

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const now = () => new Date().toISOString();

// Seed demo data
export const seedDemoData = () => {
  if (isSeeded()) {
    console.log('Demo data already loaded');
    return;
  }

  console.log('Loading demo data...');

  // Demo Clients - matching Clients.jsx expected fields
  const clients = [
    {
      id: 'client-1',
      client_type: 'Individual',
      contact_name: 'Johnson Family',
      company_name: '',
      email: 'johnson@email.com',
      phone: '(555) 123-4567',
      billing_address: '123 Oak Street, Austin, TX 78701',
      payment_terms: 'Net 30',
      notes: 'Repeat customer, referred by neighbor',
      created_date: daysAgo(90),
      updated_date: daysAgo(5),
    },
    {
      id: 'client-2',
      client_type: 'Individual',
      contact_name: 'Martinez Residence',
      company_name: '',
      email: 'martinez.home@email.com',
      phone: '(555) 234-5678',
      billing_address: '456 Maple Ave, Austin, TX 78702',
      payment_terms: 'Net 15',
      notes: 'Prefers communication via text',
      created_date: daysAgo(60),
      updated_date: daysAgo(10),
    },
    {
      id: 'client-3',
      client_type: 'Individual',
      contact_name: 'Thompson Estate',
      company_name: '',
      email: 'thompson.estate@email.com',
      phone: '(555) 345-6789',
      billing_address: '789 Cedar Lane, Round Rock, TX 78664',
      payment_terms: 'Net 30',
      notes: 'High-end renovation, attention to detail important',
      created_date: daysAgo(120),
      updated_date: daysAgo(2),
    },
    {
      id: 'client-4',
      client_type: 'Company',
      contact_name: 'Bob Williams',
      company_name: 'Williams Commercial LLC',
      email: 'williams@bizmail.com',
      phone: '(555) 456-7890',
      billing_address: '321 Business Park Dr, Austin, TX 78759',
      payment_terms: 'Net 45',
      notes: 'Commercial property - office renovation',
      created_date: daysAgo(45),
      updated_date: daysAgo(15),
    },
  ];

  // Demo Projects - matching Projects.jsx expected fields
  const projects = [
    {
      id: 'project-1',
      project_name: 'Kitchen Renovation',
      client_id: 'client-1',
      stage: 'In Progress',
      status_color: 'Green',
      address: '123 Oak Street',
      city: 'Austin',
      zip: '78701',
      start_date: daysAgo(30),
      target_end_date: daysFromNow(14),
      contract_total: 45000,
      approved_change_orders: 2500,
      total_invoiced: 30000,
      total_collected: 30000,
      subs_cost_to_date: 12000,
      materials_cost_to_date: 8500,
      general_expenses_to_date: 2000,
      profit_to_date: 7500,
      description: 'Complete kitchen remodel including new cabinets, countertops, and appliances',
      created_date: daysAgo(45),
      updated_date: daysAgo(1),
    },
    {
      id: 'project-2',
      project_name: 'Master Bathroom Remodel',
      client_id: 'client-2',
      stage: 'Inspection',
      status_color: 'Yellow',
      address: '456 Maple Ave',
      city: 'Austin',
      zip: '78702',
      start_date: daysAgo(21),
      target_end_date: daysFromNow(7),
      contract_total: 22000,
      approved_change_orders: 0,
      total_invoiced: 11000,
      total_collected: 11000,
      subs_cost_to_date: 6000,
      materials_cost_to_date: 3800,
      general_expenses_to_date: 400,
      profit_to_date: 800,
      description: 'Master bath renovation with walk-in shower and double vanity',
      created_date: daysAgo(35),
      updated_date: daysAgo(2),
    },
    {
      id: 'project-3',
      project_name: 'Whole Home Renovation',
      client_id: 'client-3',
      stage: 'Estimate',
      status_color: 'Green',
      address: '789 Cedar Lane',
      city: 'Round Rock',
      zip: '78664',
      start_date: daysFromNow(14),
      target_end_date: daysFromNow(120),
      contract_total: 185000,
      approved_change_orders: 0,
      total_invoiced: 0,
      total_collected: 0,
      subs_cost_to_date: 0,
      materials_cost_to_date: 0,
      general_expenses_to_date: 12000,
      profit_to_date: -12000,
      description: 'Complete home renovation including kitchen, bathrooms, flooring, and exterior',
      created_date: daysAgo(14),
      updated_date: daysAgo(1),
    },
    {
      id: 'project-4',
      project_name: 'Office Build-Out',
      client_id: 'client-4',
      stage: 'Paid',
      status_color: 'Green',
      address: '321 Business Park Dr',
      city: 'Austin',
      zip: '78759',
      start_date: daysAgo(60),
      target_end_date: daysAgo(5),
      contract_total: 75000,
      approved_change_orders: 5000,
      total_invoiced: 80000,
      total_collected: 80000,
      subs_cost_to_date: 35000,
      materials_cost_to_date: 22000,
      general_expenses_to_date: 5500,
      profit_to_date: 17500,
      description: 'Commercial office space build-out with conference rooms and break area',
      created_date: daysAgo(75),
      updated_date: daysAgo(5),
    },
  ];

  // Demo Leads
  const leads = [
    {
      id: 'lead-1',
      name: 'Sarah Chen',
      email: 'schen@email.com',
      phone: '(555) 567-8901',
      source: 'Website',
      status: 'New',
      project_type: 'Kitchen Remodel',
      estimated_value: 35000,
      notes: 'Interested in modern kitchen design, requested quote',
      address: '555 Birch Road, Austin, TX 78703',
      created_date: daysAgo(2),
      updated_date: daysAgo(2),
    },
    {
      id: 'lead-2',
      name: 'Michael Brown',
      email: 'mbrown@email.com',
      phone: '(555) 678-9012',
      source: 'Referral',
      status: 'Contacted',
      project_type: 'Deck Addition',
      estimated_value: 18000,
      notes: 'Referred by Johnson family, wants outdoor living space',
      address: '777 Pine Street, Cedar Park, TX 78613',
      created_date: daysAgo(5),
      updated_date: daysAgo(3),
    },
    {
      id: 'lead-3',
      name: 'Emily Davis',
      email: 'edavis@email.com',
      phone: '(555) 789-0123',
      source: 'Google',
      status: 'Qualified',
      project_type: 'Bathroom Renovation',
      estimated_value: 28000,
      notes: 'Two bathroom remodel, scheduled site visit',
      address: '999 Elm Drive, Austin, TX 78704',
      created_date: daysAgo(7),
      updated_date: daysAgo(1),
    },
  ];

  // Demo Invoices - matching Invoices.jsx expected fields
  const invoices = [
    {
      id: 'invoice-1',
      invoice_number: '2024-001',
      project_id: 'project-1',
      client_id: 'client-1',
      amount: 15000,
      paid_amount: 15000,
      invoice_date: daysAgo(45),
      due_date: daysAgo(15),
      paid_date: daysAgo(18),
      description: 'Kitchen Renovation - Deposit (30%)',
      payment_method: 'Check',
      line_items: [
        { description: 'Deposit - Kitchen Renovation', quantity: 1, unit_price: 15000, total: 15000 }
      ],
      created_date: daysAgo(45),
      updated_date: daysAgo(18),
    },
    {
      id: 'invoice-2',
      invoice_number: '2024-002',
      project_id: 'project-1',
      client_id: 'client-1',
      amount: 15000,
      paid_amount: 15000,
      invoice_date: daysAgo(20),
      due_date: daysAgo(5),
      paid_date: daysAgo(3),
      description: 'Kitchen Renovation - Progress Payment',
      payment_method: 'ACH Transfer',
      line_items: [
        { description: 'Cabinet Installation', quantity: 1, unit_price: 8000, total: 8000 },
        { description: 'Countertop Installation', quantity: 1, unit_price: 7000, total: 7000 }
      ],
      created_date: daysAgo(20),
      updated_date: daysAgo(3),
    },
    {
      id: 'invoice-3',
      invoice_number: '2024-003',
      project_id: 'project-2',
      client_id: 'client-2',
      amount: 11000,
      paid_amount: 11000,
      invoice_date: daysAgo(25),
      due_date: daysAgo(10),
      paid_date: daysAgo(8),
      description: 'Master Bath - 50% Deposit',
      payment_method: 'Credit Card',
      line_items: [
        { description: 'Bathroom Renovation Deposit', quantity: 1, unit_price: 11000, total: 11000 }
      ],
      created_date: daysAgo(25),
      updated_date: daysAgo(8),
    },
    {
      id: 'invoice-4',
      invoice_number: '2024-004',
      project_id: 'project-2',
      client_id: 'client-2',
      amount: 11000,
      paid_amount: 0,
      invoice_date: daysAgo(5),
      due_date: daysFromNow(7),
      description: 'Master Bath - Final Payment',
      line_items: [
        { description: 'Final Payment - Bathroom Completion', quantity: 1, unit_price: 11000, total: 11000 }
      ],
      created_date: daysAgo(5),
      updated_date: daysAgo(5),
    },
    {
      id: 'invoice-5',
      invoice_number: '2024-005',
      project_id: 'project-4',
      client_id: 'client-4',
      amount: 80000,
      paid_amount: 80000,
      invoice_date: daysAgo(10),
      due_date: daysAgo(3),
      paid_date: daysAgo(2),
      description: 'Office Build-Out - Final Invoice',
      payment_method: 'Wire Transfer',
      line_items: [
        { description: 'Office Build-Out - Final Payment', quantity: 1, unit_price: 80000, total: 80000 }
      ],
      created_date: daysAgo(10),
      updated_date: daysAgo(2),
    },
  ];

  // Demo Expenses
  const expenses = [
    {
      id: 'expense-1',
      project_id: 'project-1',
      category: 'Materials',
      vendor: 'Home Depot',
      amount: 8500,
      description: 'Kitchen cabinets and hardware',
      date: daysAgo(25),
      created_date: daysAgo(25),
      updated_date: daysAgo(25),
    },
    {
      id: 'expense-2',
      project_id: 'project-1',
      category: 'Materials',
      vendor: 'Austin Stone & Tile',
      amount: 4200,
      description: 'Granite countertops',
      date: daysAgo(15),
      created_date: daysAgo(15),
      updated_date: daysAgo(15),
    },
    {
      id: 'expense-3',
      project_id: 'project-1',
      category: 'Subcontractor',
      vendor: 'Elite Plumbing',
      amount: 3500,
      description: 'Plumbing rough-in and fixtures',
      date: daysAgo(20),
      created_date: daysAgo(20),
      updated_date: daysAgo(20),
    },
    {
      id: 'expense-4',
      project_id: 'project-2',
      category: 'Materials',
      vendor: 'Floor & Decor',
      amount: 3800,
      description: 'Tile, shower fixtures, vanity',
      date: daysAgo(18),
      created_date: daysAgo(18),
      updated_date: daysAgo(18),
    },
    {
      id: 'expense-5',
      project_id: 'project-2',
      category: 'Subcontractor',
      vendor: 'JM Electric',
      amount: 2200,
      description: 'Electrical work - bathroom',
      date: daysAgo(14),
      created_date: daysAgo(14),
      updated_date: daysAgo(14),
    },
  ];

  // Demo Tasks
  const tasks = [
    {
      id: 'task-1',
      title: 'Order appliances for Johnson kitchen',
      project_id: 'project-1',
      status: 'Completed',
      priority: 'High',
      due_date: daysAgo(10),
      assigned_to: 'demo-user',
      created_date: daysAgo(20),
      updated_date: daysAgo(10),
    },
    {
      id: 'task-2',
      title: 'Schedule final inspection',
      project_id: 'project-2',
      status: 'In Progress',
      priority: 'High',
      due_date: daysFromNow(5),
      assigned_to: 'demo-user',
      created_date: daysAgo(3),
      updated_date: daysAgo(1),
    },
    {
      id: 'task-3',
      title: 'Finalize design plans with Thompson',
      project_id: 'project-3',
      status: 'Pending',
      priority: 'Medium',
      due_date: daysFromNow(7),
      assigned_to: 'demo-user',
      created_date: daysAgo(5),
      updated_date: daysAgo(5),
    },
    {
      id: 'task-4',
      title: 'Get permit for electrical work',
      project_id: 'project-3',
      status: 'Pending',
      priority: 'High',
      due_date: daysFromNow(10),
      assigned_to: 'demo-user',
      created_date: daysAgo(2),
      updated_date: daysAgo(2),
    },
    {
      id: 'task-5',
      title: 'Follow up with Sarah Chen lead',
      status: 'Pending',
      priority: 'Medium',
      due_date: daysFromNow(2),
      assigned_to: 'demo-user',
      created_date: daysAgo(1),
      updated_date: daysAgo(1),
    },
  ];

  // Demo Schedule
  const schedules = [
    {
      id: 'schedule-1',
      title: 'Cabinet Installation',
      project_id: 'project-1',
      start_datetime: daysFromNow(1) + 'T09:00:00',
      end_datetime: daysFromNow(1) + 'T17:00:00',
      technician: 'Mike Rodriguez',
      technician_id: 'user-1',
      status: 'Scheduled',
      notes: 'Upper and lower cabinet installation',
      created_date: daysAgo(5),
      updated_date: daysAgo(5),
    },
    {
      id: 'schedule-2',
      title: 'Tile Grouting',
      project_id: 'project-2',
      start_datetime: daysFromNow(2) + 'T08:00:00',
      end_datetime: daysFromNow(2) + 'T14:00:00',
      technician: 'Carlos Mendez',
      technician_id: 'user-2',
      status: 'Scheduled',
      notes: 'Final grout work on shower tiles',
      created_date: daysAgo(3),
      updated_date: daysAgo(3),
    },
    {
      id: 'schedule-3',
      title: 'Site Visit - Thompson',
      project_id: 'project-3',
      start_datetime: daysFromNow(3) + 'T10:00:00',
      end_datetime: daysFromNow(3) + 'T12:00:00',
      technician: 'Demo User',
      technician_id: 'demo-user',
      status: 'Scheduled',
      notes: 'Initial measurements and planning walkthrough',
      created_date: daysAgo(1),
      updated_date: daysAgo(1),
    },
  ];

  // Demo Subcontractors
  const subcontractors = [
    {
      id: 'sub-1',
      name: 'Elite Plumbing Co.',
      contact_name: 'Tom Harris',
      email: 'tom@eliteplumbing.com',
      phone: '(555) 111-2222',
      specialty: 'Plumbing',
      hourly_rate: 85,
      rating: 5,
      notes: 'Reliable, always on time',
      created_date: daysAgo(180),
      updated_date: daysAgo(30),
    },
    {
      id: 'sub-2',
      name: 'JM Electric',
      contact_name: 'James Miller',
      email: 'james@jmelectric.com',
      phone: '(555) 222-3333',
      specialty: 'Electrical',
      hourly_rate: 90,
      rating: 5,
      notes: 'Licensed master electrician',
      created_date: daysAgo(200),
      updated_date: daysAgo(14),
    },
    {
      id: 'sub-3',
      name: 'Perfect Tile & Stone',
      contact_name: 'Maria Santos',
      email: 'maria@perfecttile.com',
      phone: '(555) 333-4444',
      specialty: 'Tile Installation',
      hourly_rate: 75,
      rating: 4,
      notes: 'Great attention to detail',
      created_date: daysAgo(150),
      updated_date: daysAgo(18),
    },
  ];

  // Demo Users/Technicians
  const users = [
    {
      id: 'user-1',
      full_name: 'Mike Rodriguez',
      email: 'mike@flawlessremodeling.com',
      phone: '(555) 444-5555',
      role: 'Technician',
      specialty: 'Carpentry',
      created_date: daysAgo(365),
      updated_date: daysAgo(30),
    },
    {
      id: 'user-2',
      full_name: 'Carlos Mendez',
      email: 'carlos@flawlessremodeling.com',
      phone: '(555) 555-6666',
      role: 'Technician',
      specialty: 'Tile & Flooring',
      created_date: daysAgo(300),
      updated_date: daysAgo(15),
    },
    {
      id: 'user-3',
      full_name: 'Jennifer Walsh',
      email: 'jennifer@flawlessremodeling.com',
      phone: '(555) 666-7777',
      role: 'Project Manager',
      specialty: 'Project Management',
      created_date: daysAgo(400),
      updated_date: daysAgo(5),
    },
  ];

  // Demo Change Orders
  const changeOrders = [
    {
      id: 'co-1',
      project_id: 'project-1',
      title: 'Upgraded Appliances',
      description: 'Client requested upgrade to stainless steel professional-grade appliances',
      amount: 2500,
      status: 'Approved',
      created_date: daysAgo(15),
      updated_date: daysAgo(14),
    },
  ];

  // Demo Communications
  const communications = [
    {
      id: 'comm-1',
      project_id: 'project-1',
      client_id: 'client-1',
      type: 'Email',
      subject: 'Kitchen Progress Update',
      notes: 'Sent weekly progress photos and timeline update',
      date: daysAgo(3),
      created_date: daysAgo(3),
      updated_date: daysAgo(3),
    },
    {
      id: 'comm-2',
      project_id: 'project-2',
      client_id: 'client-2',
      type: 'Phone',
      subject: 'Tile Selection Confirmation',
      notes: 'Confirmed client choice of subway tile for shower walls',
      date: daysAgo(7),
      created_date: daysAgo(7),
      updated_date: daysAgo(7),
    },
  ];

  // Demo Dispatches
  const dispatches = [
    {
      id: 'dispatch-1',
      schedule_id: 'schedule-1',
      project_id: 'project-1',
      technician_id: 'user-1',
      status: 'Assigned',
      assigned_time: now(),
      notes: 'Cabinet installation - all materials on site',
      created_date: daysAgo(1),
      updated_date: daysAgo(1),
    },
  ];

  // Save all collections
  saveCollection('clients', clients);
  saveCollection('projects', projects);
  saveCollection('leads', leads);
  saveCollection('invoices', invoices);
  saveCollection('expenses', expenses);
  saveCollection('tasks', tasks);
  saveCollection('schedules', schedules);
  saveCollection('subcontractors', subcontractors);
  saveCollection('users', users);
  saveCollection('change_orders', changeOrders);
  saveCollection('communications', communications);
  saveCollection('dispatches', dispatches);

  // Mark as seeded
  markSeeded();

  console.log('Demo data loaded successfully!');
};

// Reset demo data (clear and reseed)
export const resetDemoData = () => {
  // Clear all flawless_ prefixed items
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(key => localStorage.removeItem(key));

  // Reseed
  seedDemoData();
};

export default seedDemoData;

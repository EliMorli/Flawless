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
  return date.toISOString();
};

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

// Seed demo data
export const seedDemoData = () => {
  if (isSeeded()) {
    console.log('Demo data already loaded');
    return;
  }

  console.log('Loading demo data...');

  // Demo Clients
  const clients = [
    {
      id: 'client-1',
      name: 'Johnson Family',
      email: 'johnson@email.com',
      phone: '(555) 123-4567',
      address: '123 Oak Street, Austin, TX 78701',
      status: 'active',
      notes: 'Repeat customer, referred by neighbor',
      created_date: daysAgo(90),
      updated_date: daysAgo(5),
    },
    {
      id: 'client-2',
      name: 'Martinez Residence',
      email: 'martinez.home@email.com',
      phone: '(555) 234-5678',
      address: '456 Maple Ave, Austin, TX 78702',
      status: 'active',
      notes: 'Prefers communication via text',
      created_date: daysAgo(60),
      updated_date: daysAgo(10),
    },
    {
      id: 'client-3',
      name: 'Thompson Estate',
      email: 'thompson.estate@email.com',
      phone: '(555) 345-6789',
      address: '789 Cedar Lane, Round Rock, TX 78664',
      status: 'active',
      notes: 'High-end renovation, attention to detail important',
      created_date: daysAgo(120),
      updated_date: daysAgo(2),
    },
    {
      id: 'client-4',
      name: 'Williams Commercial',
      email: 'williams@bizmail.com',
      phone: '(555) 456-7890',
      address: '321 Business Park Dr, Austin, TX 78759',
      status: 'active',
      notes: 'Commercial property - office renovation',
      created_date: daysAgo(45),
      updated_date: daysAgo(15),
    },
  ];

  // Demo Projects
  const projects = [
    {
      id: 'project-1',
      name: 'Kitchen Renovation',
      client_id: 'client-1',
      status: 'in_progress',
      stage: 'construction',
      start_date: daysAgo(30),
      end_date: daysFromNow(14),
      budget: 45000,
      actual_cost: 28500,
      description: 'Complete kitchen remodel including new cabinets, countertops, and appliances',
      address: '123 Oak Street, Austin, TX 78701',
      created_date: daysAgo(45),
      updated_date: daysAgo(1),
    },
    {
      id: 'project-2',
      name: 'Master Bathroom Remodel',
      client_id: 'client-2',
      status: 'in_progress',
      stage: 'finishing',
      start_date: daysAgo(21),
      end_date: daysFromNow(7),
      budget: 22000,
      actual_cost: 18200,
      description: 'Master bath renovation with walk-in shower and double vanity',
      address: '456 Maple Ave, Austin, TX 78702',
      created_date: daysAgo(35),
      updated_date: daysAgo(2),
    },
    {
      id: 'project-3',
      name: 'Whole Home Renovation',
      client_id: 'client-3',
      status: 'in_progress',
      stage: 'planning',
      start_date: daysFromNow(14),
      end_date: daysFromNow(120),
      budget: 185000,
      actual_cost: 12000,
      description: 'Complete home renovation including kitchen, bathrooms, flooring, and exterior',
      address: '789 Cedar Lane, Round Rock, TX 78664',
      created_date: daysAgo(14),
      updated_date: daysAgo(1),
    },
    {
      id: 'project-4',
      name: 'Office Build-Out',
      client_id: 'client-4',
      status: 'completed',
      stage: 'complete',
      start_date: daysAgo(60),
      end_date: daysAgo(5),
      budget: 75000,
      actual_cost: 72500,
      description: 'Commercial office space build-out with conference rooms and break area',
      address: '321 Business Park Dr, Austin, TX 78759',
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
      source: 'website',
      status: 'new',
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
      source: 'referral',
      status: 'contacted',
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
      source: 'google',
      status: 'qualified',
      project_type: 'Bathroom Renovation',
      estimated_value: 28000,
      notes: 'Two bathroom remodel, scheduled site visit',
      address: '999 Elm Drive, Austin, TX 78704',
      created_date: daysAgo(7),
      updated_date: daysAgo(1),
    },
  ];

  // Demo Invoices
  const invoices = [
    {
      id: 'invoice-1',
      invoice_number: 'INV-2024-001',
      project_id: 'project-1',
      client_id: 'client-1',
      amount: 15000,
      status: 'paid',
      due_date: daysAgo(15),
      paid_date: daysAgo(18),
      description: 'Kitchen Renovation - Deposit (30%)',
      created_date: daysAgo(45),
      updated_date: daysAgo(18),
    },
    {
      id: 'invoice-2',
      invoice_number: 'INV-2024-002',
      project_id: 'project-1',
      client_id: 'client-1',
      amount: 15000,
      status: 'paid',
      due_date: daysAgo(5),
      paid_date: daysAgo(3),
      description: 'Kitchen Renovation - Progress Payment',
      created_date: daysAgo(20),
      updated_date: daysAgo(3),
    },
    {
      id: 'invoice-3',
      invoice_number: 'INV-2024-003',
      project_id: 'project-2',
      client_id: 'client-2',
      amount: 11000,
      status: 'paid',
      due_date: daysAgo(10),
      paid_date: daysAgo(8),
      description: 'Master Bath - 50% Deposit',
      created_date: daysAgo(25),
      updated_date: daysAgo(8),
    },
    {
      id: 'invoice-4',
      invoice_number: 'INV-2024-004',
      project_id: 'project-2',
      client_id: 'client-2',
      amount: 11000,
      status: 'pending',
      due_date: daysFromNow(7),
      description: 'Master Bath - Final Payment',
      created_date: daysAgo(5),
      updated_date: daysAgo(5),
    },
    {
      id: 'invoice-5',
      invoice_number: 'INV-2024-005',
      project_id: 'project-4',
      client_id: 'client-4',
      amount: 75000,
      status: 'paid',
      due_date: daysAgo(3),
      paid_date: daysAgo(2),
      description: 'Office Build-Out - Final Invoice',
      created_date: daysAgo(10),
      updated_date: daysAgo(2),
    },
  ];

  // Demo Expenses
  const expenses = [
    {
      id: 'expense-1',
      project_id: 'project-1',
      category: 'materials',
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
      category: 'materials',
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
      category: 'labor',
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
      category: 'materials',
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
      category: 'labor',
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
      status: 'completed',
      priority: 'high',
      due_date: daysAgo(10),
      assigned_to: 'demo-user',
      created_date: daysAgo(20),
      updated_date: daysAgo(10),
    },
    {
      id: 'task-2',
      title: 'Schedule final inspection',
      project_id: 'project-2',
      status: 'in_progress',
      priority: 'high',
      due_date: daysFromNow(5),
      assigned_to: 'demo-user',
      created_date: daysAgo(3),
      updated_date: daysAgo(1),
    },
    {
      id: 'task-3',
      title: 'Finalize design plans with Thompson',
      project_id: 'project-3',
      status: 'pending',
      priority: 'medium',
      due_date: daysFromNow(7),
      assigned_to: 'demo-user',
      created_date: daysAgo(5),
      updated_date: daysAgo(5),
    },
    {
      id: 'task-4',
      title: 'Get permit for electrical work',
      project_id: 'project-3',
      status: 'pending',
      priority: 'high',
      due_date: daysFromNow(10),
      assigned_to: 'demo-user',
      created_date: daysAgo(2),
      updated_date: daysAgo(2),
    },
    {
      id: 'task-5',
      title: 'Follow up with Sarah Chen lead',
      status: 'pending',
      priority: 'medium',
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
      status: 'scheduled',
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
      status: 'scheduled',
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
      status: 'scheduled',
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
      rate: 85,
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
      rate: 90,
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
      rate: 75,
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
      role: 'technician',
      specialty: 'Carpentry',
      created_date: daysAgo(365),
      updated_date: daysAgo(30),
    },
    {
      id: 'user-2',
      full_name: 'Carlos Mendez',
      email: 'carlos@flawlessremodeling.com',
      phone: '(555) 555-6666',
      role: 'technician',
      specialty: 'Tile & Flooring',
      created_date: daysAgo(300),
      updated_date: daysAgo(15),
    },
    {
      id: 'user-3',
      full_name: 'Jennifer Walsh',
      email: 'jennifer@flawlessremodeling.com',
      phone: '(555) 666-7777',
      role: 'project_manager',
      specialty: 'Project Management',
      created_date: daysAgo(400),
      updated_date: daysAgo(5),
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

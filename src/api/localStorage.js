// localStorage-based data store that mimics the Base44 API structure

const STORAGE_PREFIX = 'flawless_';

// Generate a unique ID
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Get all items from a collection
const getCollection = (collectionName) => {
  const key = STORAGE_PREFIX + collectionName;
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

// Save a collection
const saveCollection = (collectionName, data) => {
  const key = STORAGE_PREFIX + collectionName;
  localStorage.setItem(key, JSON.stringify(data));
};

// Create an entity class that mimics Base44 entity behavior
const createEntity = (collectionName) => {
  return {
    // List all items, optionally sorted
    list: async (sortField) => {
      let items = getCollection(collectionName);

      if (sortField) {
        const desc = sortField.startsWith('-');
        const field = desc ? sortField.slice(1) : sortField;
        items.sort((a, b) => {
          const aVal = a[field] || '';
          const bVal = b[field] || '';
          if (desc) {
            return bVal > aVal ? 1 : bVal < aVal ? -1 : 0;
          }
          return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        });
      }

      return items;
    },

    // Get a single item by ID
    get: async (id) => {
      const items = getCollection(collectionName);
      const item = items.find(item => item.id === id);
      if (!item) {
        throw new Error(`${collectionName} with id ${id} not found`);
      }
      return item;
    },

    // Create a new item
    create: async (data) => {
      const items = getCollection(collectionName);
      const newItem = {
        ...data,
        id: generateId(),
        created_date: new Date().toISOString(),
        updated_date: new Date().toISOString(),
      };
      items.push(newItem);
      saveCollection(collectionName, items);
      return newItem;
    },

    // Update an existing item
    update: async (id, data) => {
      const items = getCollection(collectionName);
      const index = items.findIndex(item => item.id === id);
      if (index === -1) {
        throw new Error(`${collectionName} with id ${id} not found`);
      }
      items[index] = {
        ...items[index],
        ...data,
        updated_date: new Date().toISOString(),
      };
      saveCollection(collectionName, items);
      return items[index];
    },

    // Delete an item
    delete: async (id) => {
      const items = getCollection(collectionName);
      const filtered = items.filter(item => item.id !== id);
      if (filtered.length === items.length) {
        throw new Error(`${collectionName} with id ${id} not found`);
      }
      saveCollection(collectionName, filtered);
      return { success: true };
    },

    // Filter items (basic implementation)
    filter: async (filters) => {
      let items = getCollection(collectionName);

      Object.entries(filters).forEach(([key, value]) => {
        items = items.filter(item => item[key] === value);
      });

      return items;
    },
  };
};

// Mock user/auth object
const createAuth = () => {
  const USER_KEY = STORAGE_PREFIX + 'current_user';

  return {
    // Get current user
    me: async () => {
      const user = localStorage.getItem(USER_KEY);
      if (user) {
        return JSON.parse(user);
      }
      // Return a default user for demo purposes
      const defaultUser = {
        id: 'demo-user',
        email: 'demo@flawless.app',
        full_name: 'Demo User',
        role: 'admin',
      };
      localStorage.setItem(USER_KEY, JSON.stringify(defaultUser));
      return defaultUser;
    },

    // List all users
    list: async () => {
      return getCollection('users');
    },

    // Logout (clear user)
    logout: async () => {
      localStorage.removeItem(USER_KEY);
      window.location.href = '/';
    },

    // Check if user is logged in
    isLoggedIn: () => {
      return true; // Always logged in for localStorage mode
    },
  };
};

// Mock integrations
const createIntegrations = () => {
  return {
    Core: {
      // Mock LLM invocation
      InvokeLLM: async ({ prompt, response_json_schema: _response_json_schema }) => {
        console.log('Mock LLM called with:', prompt);
        return { result: 'This is a mock LLM response. Connect a real AI service for actual responses.' };
      },

      // Mock email sending
      SendEmail: async ({ to, subject, body }) => {
        console.log('Mock email sent:', { to, subject, body });
        return { success: true, message: 'Email logged to console (mock mode)' };
      },

      // Mock file upload - stores as base64 in localStorage
      UploadFile: async ({ file }) => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            const fileId = generateId();
            const fileData = {
              id: fileId,
              name: file.name,
              type: file.type,
              size: file.size,
              data: reader.result,
              url: reader.result, // Use data URL as the URL
              created_date: new Date().toISOString(),
            };

            const files = getCollection('uploaded_files');
            files.push(fileData);
            saveCollection('uploaded_files', files);

            resolve({ url: reader.result, file_id: fileId });
          };
          reader.readAsDataURL(file);
        });
      },

      // Mock image generation
      GenerateImage: async ({ prompt }) => {
        console.log('Mock image generation:', prompt);
        return { url: 'https://via.placeholder.com/512x512?text=Mock+Image' };
      },

      // Mock file data extraction
      ExtractDataFromUploadedFile: async ({ file_url }) => {
        console.log('Mock data extraction from:', file_url);
        return { data: 'Mock extracted data' };
      },

      // Mock signed URL creation
      CreateFileSignedUrl: async ({ file_url }) => {
        return { signed_url: file_url };
      },

      // Mock private file upload
      UploadPrivateFile: async ({ file }) => {
        // Same as regular upload for localStorage
        return createIntegrations().Core.UploadFile({ file });
      },
    },
  };
};

// Main client object exposing entities, auth, and integrations
export const localStorageClient = {
  entities: {
    Lead: createEntity('leads'),
    Client: createEntity('clients'),
    Project: createEntity('projects'),
    Invoice: createEntity('invoices'),
    Expense: createEntity('expenses'),
    ChangeOrder: createEntity('change_orders'),
    Communication: createEntity('communications'),
    Payroll: createEntity('payroll'),
    Task: createEntity('tasks'),
    Settings: createEntity('settings'),
    Schedule: createEntity('schedules'),
    Dispatch: createEntity('dispatches'),
    Document: createEntity('documents'),
    JobChecklist: createEntity('job_checklists'),
    Estimate: createEntity('estimates'),
    PurchaseOrder: createEntity('purchase_orders'),
    Subcontractor: createEntity('subcontractors'),
    User: createEntity('users'),
  },
  auth: createAuth(),
  integrations: createIntegrations(),
};

export default localStorageClient;

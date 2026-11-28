// SlotBite Data Models, Initial Seed Data & Configurations

export const ORDER_STATUS = {
  RECEIVED: 'RECEIVED',
  PREPARING: 'PREPARING',
  READY: 'READY',
  COLLECTED: 'COLLECTED',
  RELEASED: 'RELEASED',
  EXPIRED: 'RELEASED',
  CANCELLED: 'CANCELLED'
};

export const INITIAL_BREAKS = [
  {
    id: 'break-1',
    name: 'Morning Recess',
    start: '10:50',
    end: '11:05',
    label: '10:50 - 11:05 (15 min)',
    slots: ['10:50 - 10:55', '10:55 - 11:00', '11:00 - 11:05']
  },
  {
    id: 'break-2',
    name: 'Lunch Break',
    start: '12:45',
    end: '13:30',
    label: '12:45 - 13:30 (45 min)',
    slots: [
      '12:45 - 12:50',
      '12:50 - 12:55',
      '12:55 - 13:00',
      '13:00 - 13:05',
      '13:05 - 13:10',
      '13:10 - 13:15'
    ]
  },
  {
    id: 'break-3',
    name: 'Afternoon Chai Break',
    start: '15:15',
    end: '15:30',
    label: '15:15 - 15:30 (15 min)',
    slots: ['15:15 - 15:20', '15:20 - 15:25', '15:25 - 15:30']
  }
];

export const INITIAL_MENU = [
  {
    id: 'item-1',
    name: 'Crispy Samosa (2 pcs)',
    category: 'Quick Bites',
    price: 25,
    prepTime: 1, // minutes
    isFastMoving: true,
    available: true,
    stockLeft: 48,
    dailyLimit: 80,
    description: 'Golden spiced potato crust served with sweet date-tamarind & spicy mint chutney.',
    image: 'samosa'
  },
  {
    id: 'item-2',
    name: 'Mumbai Vada Pav',
    category: 'Quick Bites',
    price: 30,
    prepTime: 2,
    isFastMoving: true,
    available: true,
    stockLeft: 35,
    dailyLimit: 60,
    description: 'Crisp spiced potato fritter in soft pav with dry garlic chutney & fried green chilli.',
    image: 'vadapav'
  },
  {
    id: 'item-3',
    name: 'Special Masala Chai',
    category: 'Beverages',
    price: 15,
    prepTime: 1,
    isFastMoving: true,
    available: true,
    stockLeft: 92,
    dailyLimit: 120,
    description: 'Freshly crushed ginger and cardamom slow-simmered cutting tea.',
    image: 'chai'
  },
  {
    id: 'item-4',
    name: 'Classic Veg Grilled Sandwich',
    category: 'Sandwiches',
    price: 60,
    prepTime: 5,
    isFastMoving: false,
    available: true,
    stockLeft: 22,
    dailyLimit: 40,
    description: 'Cucumber, tomato, onion and bell pepper with house green chutney, butter toasted.',
    image: 'sandwich'
  },
  {
    id: 'item-5',
    name: 'Bombay Cheese Club Sandwich',
    category: 'Sandwiches',
    price: 85,
    prepTime: 6,
    isFastMoving: false,
    available: true,
    stockLeft: 14,
    dailyLimit: 30,
    description: 'Triple decker toast loaded with grated Amul cheese, spiced potato & veggies.',
    image: 'clubsandwich'
  },
  {
    id: 'item-6',
    name: 'Toasted Bun Maska',
    category: 'Quick Bites',
    price: 35,
    prepTime: 2,
    isFastMoving: true,
    available: true,
    stockLeft: 30,
    dailyLimit: 50,
    description: 'Warm bakery bun generously spread with chilled butter, perfect dip for chai.',
    image: 'bunmaska'
  },
  {
    id: 'item-7',
    name: 'Classic Masala Maggi',
    category: 'Quick Bites',
    price: 45,
    prepTime: 4,
    isFastMoving: false,
    available: true,
    stockLeft: 28,
    dailyLimit: 45,
    description: 'College canteen staple with double tastemaker, peas and diced carrots.',
    image: 'maggi'
  },
  {
    id: 'item-8',
    name: 'Cheese Butter Maggi',
    category: 'Quick Bites',
    price: 65,
    prepTime: 5,
    isFastMoving: false,
    available: true,
    stockLeft: 18,
    dailyLimit: 30,
    description: 'Simmered in extra butter and topped with melted Amul mozzarella.',
    image: 'cheesemaggi'
  },
  {
    id: 'item-9',
    name: 'Thick Cold Coffee with Ice Cream',
    category: 'Beverages',
    price: 60,
    prepTime: 3,
    isFastMoving: false,
    available: true,
    stockLeft: 26,
    dailyLimit: 40,
    description: 'Rich frothy espresso shake crowned with a scoop of vanilla cream.',
    image: 'coldcoffee'
  },
  {
    id: 'item-10',
    name: 'Indori Poha with Ratlami Sev',
    category: 'Quick Bites',
    price: 35,
    prepTime: 1,
    isFastMoving: true,
    available: true,
    stockLeft: 19,
    dailyLimit: 35,
    description: 'Steamed turmeric flattened rice with roasted peanuts, fresh coriander and lime.',
    image: 'poha'
  },
  {
    id: 'item-11',
    name: 'Paneer Tikka Frankie',
    category: 'Rolls',
    price: 75,
    prepTime: 6,
    isFastMoving: false,
    available: true,
    stockLeft: 12,
    dailyLimit: 25,
    description: 'Marinated roasted cottage cheese cubes wrapped in tawa paratha with onion crunch.',
    image: 'frankie'
  },
  {
    id: 'item-12',
    name: 'Fresh Nimbu Paani / Soda',
    category: 'Beverages',
    price: 30,
    prepTime: 2,
    isFastMoving: true,
    available: true,
    stockLeft: 45,
    dailyLimit: 60,
    description: 'Hand-squeezed fresh lemon with roasted cumin rock salt, sweet and chilled.',
    image: 'soda'
  }
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-101',
    tokenNumber: 'B-14',
    studentName: 'Aarav Mehta',
    studentPhone: '9820145890',
    breakId: 'break-1',
    breakName: 'Morning Recess',
    slotTime: '10:50 - 10:55',
    status: ORDER_STATUS.PREPARING,
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    readyAt: null,
    collectedAt: null,
    lateExtended: false,
    items: [
      { id: 'item-1', name: 'Crispy Samosa (2 pcs)', quantity: 2, price: 25 },
      { id: 'item-3', name: 'Special Masala Chai', quantity: 2, price: 15 }
    ],
    totalAmount: 80,
    paymentMethod: 'UPI (GPay)',
    paymentRef: 'UPI-98201-9921',
    notes: ''
  },
  {
    id: 'ORD-102',
    tokenNumber: 'B-15',
    studentName: 'Priya Sharma',
    studentPhone: '9845012345',
    breakId: 'break-1',
    breakName: 'Morning Recess',
    slotTime: '10:50 - 10:55',
    status: ORDER_STATUS.READY,
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    readyAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    collectedAt: null,
    lateExtended: false,
    items: [
      { id: 'item-2', name: 'Mumbai Vada Pav', quantity: 1, price: 30 },
      { id: 'item-3', name: 'Special Masala Chai', quantity: 1, price: 15 }
    ],
    totalAmount: 45,
    paymentMethod: 'UPI (PhonePe)',
    paymentRef: 'UPI-77123-4411',
    notes: 'Extra spicy dry chutney please'
  },
  {
    id: 'ORD-103',
    tokenNumber: 'B-16',
    studentName: 'Rohan Verma',
    studentPhone: '9910234567',
    breakId: 'break-1',
    breakName: 'Morning Recess',
    slotTime: '10:55 - 11:00',
    status: ORDER_STATUS.RECEIVED,
    createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    readyAt: null,
    collectedAt: null,
    lateExtended: false,
    items: [
      { id: 'item-4', name: 'Classic Veg Grilled Sandwich', quantity: 1, price: 60 },
      { id: 'item-9', name: 'Thick Cold Coffee with Ice Cream', quantity: 1, price: 60 }
    ],
    totalAmount: 120,
    paymentMethod: 'UPI (Paytm)',
    paymentRef: 'UPI-66321-0081',
    notes: ''
  },
  {
    id: 'ORD-104',
    tokenNumber: 'B-17',
    studentName: 'Ananya Iyer',
    studentPhone: '9819876543',
    breakId: 'break-1',
    breakName: 'Morning Recess',
    slotTime: '10:55 - 11:00',
    status: ORDER_STATUS.RECEIVED,
    createdAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    readyAt: null,
    collectedAt: null,
    lateExtended: false,
    items: [
      { id: 'item-1', name: 'Crispy Samosa (2 pcs)', quantity: 3, price: 25 },
      { id: 'item-3', name: 'Special Masala Chai', quantity: 3, price: 15 }
    ],
    totalAmount: 120,
    paymentMethod: 'UPI (GPay)',
    paymentRef: 'UPI-88124-1192',
    notes: ''
  },
  {
    id: 'ORD-105',
    tokenNumber: 'B-12',
    studentName: 'Kabir Das',
    studentPhone: '9711223344',
    breakId: 'break-1',
    breakName: 'Morning Recess',
    slotTime: '10:50 - 10:55',
    status: ORDER_STATUS.COLLECTED,
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    readyAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    collectedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    lateExtended: false,
    items: [
      { id: 'item-6', name: 'Toasted Bun Maska', quantity: 1, price: 35 },
      { id: 'item-3', name: 'Special Masala Chai', quantity: 1, price: 15 }
    ],
    totalAmount: 50,
    paymentMethod: 'UPI (Cred)',
    paymentRef: 'UPI-55219-3382',
    notes: ''
  }
];

export const INITIAL_SETTINGS = {
  canteenName: 'Campus Central Canteen',
  counterLocation: 'Block B, Ground Floor Counter #2',
  vendorStaffName: 'Mahesh Bhai',
  counterLabel: 'Counter #2',
  vendorPhone: '9820011223',
  operatingHours: '08:30 – 17:30',
  maxOrdersPerSlot: 8,
  isPaused: false,
  pauseReason: '',
  rushMode: false,
  walkInCount: 38,
  gracePeriodMinutes: 5,
  slotDurationMinutes: 5,
  testModeActive: false
};

export const DEMO_ACCOUNTS = [
  {
    id: 'demo-student-1',
    role: 'student',
    name: 'Aarav Mehta',
    email: 'aarav@campus.edu',
    phone: '9820145890',
    rollNo: '23BCE1048',
    department: 'B.Tech CSE · Sem 5',
    password: 'student123',
    badge: 'Token B-14 · Preparing',
    description: 'Primary student demo with an active Morning Recess order and saved favorites.'
  },
  {
    id: 'demo-student-2',
    role: 'student',
    name: 'Priya Sharma',
    email: 'priya@campus.edu',
    phone: '9845012345',
    rollNo: '23ECE1102',
    department: 'B.Tech ECE · Sem 5',
    password: 'student123',
    badge: 'Token B-15 · Ready',
    description: 'See the Ready-for-Pickup banner and live boarding pass token right away.'
  },
  {
    id: 'demo-vendor-1',
    role: 'vendor',
    name: 'Mahesh Bhai',
    canteenName: 'Campus Central Canteen',
    counterLabel: 'Counter #2',
    counterLocation: 'Block B, Ground Floor Counter #2',
    operatingHours: '08:30 – 17:30',
    email: 'vendor@slotbite.edu',
    phone: '9820011223',
    password: 'vendor123',
    badge: 'Counter #2 · Kitchen',
    description: 'Full vendor kitchen board with batch prep list, verification, capacity & analytics.'
  }
];



import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  ORDER_STATUS,
  INITIAL_BREAKS,
  INITIAL_MENU,
  INITIAL_ORDERS,
  INITIAL_SETTINGS,
  DEMO_ACCOUNTS
} from '../types';
import { playChime } from '../utils/sound';

const AppStateContext = createContext();

const STORAGE_KEYS = {
  MENU: 'slotbite_menu',
  ORDERS: 'slotbite_orders',
  BREAKS: 'slotbite_breaks',
  SETTINGS: 'slotbite_settings',
  NOTIFICATIONS: 'slotbite_notifications',
  USER: 'slotbite_user',
  ACTIVE_ORDER_ID: 'slotbite_active_order_id',
  FAVORITES: 'slotbite_favorites',
  ROLE: 'slotbite_current_role',
  ACCOUNTS: 'slotbite_accounts',
  AUTH_SESSION: 'slotbite_auth_session'
};

const SYNC_CHANNEL_NAME = 'slotbite_realtime_sync';

export function AppStateProvider({ children }) {
  // 1. Role, Auth & User State
  const [accounts, setAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure built-in demo accounts are always present
        const missingDemos = DEMO_ACCOUNTS.filter(
          demo => !parsed.some(acc => acc.id === demo.id || acc.email.toLowerCase() === demo.email.toLowerCase())
        );
        return [...missingDemos, ...parsed];
      }
    } catch {
      // ignore storage errors
    }
    return DEMO_ACCOUNTS;
  });

  const [authSession, setAuthSession] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [role, setRoleState] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.ROLE) || 'student';
  });

  const [user, setUserState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      return saved ? JSON.parse(saved) : {
        name: 'Aarav Mehta',
        phone: '9820145890',
        rollNo: '23BCE1048'
      };
    } catch {
      return { name: 'Aarav Mehta', phone: '9820145890', rollNo: '23BCE1048' };
    }
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return saved ? JSON.parse(saved) : ['item-1', 'item-3'];
    } catch {
      return ['item-1', 'item-3'];
    }
  });

  // 2. Core Domain State
  const [menu, setMenu] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MENU);
      return saved ? JSON.parse(saved) : INITIAL_MENU;
    } catch {
      return INITIAL_MENU;
    }
  });

  const [breaks, setBreaks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BREAKS);
      return saved ? JSON.parse(saved) : INITIAL_BREAKS;
    } catch {
      return INITIAL_BREAKS;
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return saved ? { ...INITIAL_SETTINGS, ...JSON.parse(saved) } : INITIAL_SETTINGS;
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      return saved ? JSON.parse(saved) : [
        {
          id: 'notif-1',
          title: 'Welcome to SlotBite',
          message: 'Pick your break, choose a 5-min pickup slot, and skip the crowd!',
          time: 'Just now',
          read: false,
          type: 'info'
        }
      ];
    } catch {
      return [];
    }
  });

  // 3. Selection & Cart State
  const [selectedBreakId, setSelectedBreakId] = useState('break-1');
  const [selectedSlot, setSelectedSlot] = useState('10:50 - 10:55');
  const [cart, setCart] = useState([]);
  
  const [activeOrderId, setActiveOrderId] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_ORDER_ID) || 'ORD-101';
  });

  // BroadcastChannel reference for cross-tab communication
  const channelRef = useRef(null);

  // Helper to broadcast state changes across tabs
  const broadcastSync = useCallback((type, data) => {
    if (channelRef.current) {
      channelRef.current.postMessage({ type, data, timestamp: Date.now() });
    }
  }, []);

  // Initialize BroadcastChannel and listen for updates
  useEffect(() => {
    let channel;
    try {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channelRef.current = channel;

      channel.onmessage = (event) => {
        const { type, data } = event.data || {};
        if (!type) return;

        switch (type) {
          case 'ORDERS_UPDATED':
            setOrders(data);
            break;
          case 'MENU_UPDATED':
            setMenu(data);
            break;
          case 'SETTINGS_UPDATED':
            setSettings(data);
            break;
          case 'BREAKS_UPDATED':
            setBreaks(data);
            break;
          case 'NEW_NOTIFICATION':
            setNotifications(prev => [data, ...prev]);
            playChime(data.type === 'ready' ? 'ready' : 'info');
            break;
          case 'FULL_RESET':
            setMenu(INITIAL_MENU);
            setOrders(INITIAL_ORDERS);
            setBreaks(INITIAL_BREAKS);
            setSettings(INITIAL_SETTINGS);
            break;
          default:
            break;
        }
      };
    } catch (e) {
      console.warn('BroadcastChannel not supported in this environment', e);
    }

    // Storage event listener fallback (for different windows)
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEYS.ORDERS && e.newValue) {
        setOrders(JSON.parse(e.newValue));
      } else if (e.key === STORAGE_KEYS.MENU && e.newValue) {
        setMenu(JSON.parse(e.newValue));
      } else if (e.key === STORAGE_KEYS.SETTINGS && e.newValue) {
        setSettings({ ...INITIAL_SETTINGS, ...JSON.parse(e.newValue) });
      } else if (e.key === STORAGE_KEYS.USER && e.newValue) {
        setUserState(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      if (channel) channel.close();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menu));
  }, [menu]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BREAKS, JSON.stringify(breaks));
  }, [breaks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROLE, role);
  }, [role]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [accounts]);

  useEffect(() => {
    try {
      if (authSession) {
        localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(authSession));
      } else {
        localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
      }
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [authSession]);

  useEffect(() => {
    if (activeOrderId) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ORDER_ID, activeOrderId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_ORDER_ID);
    }
  }, [activeOrderId]);

  // Setters with broadcast
  const setRole = (newRole) => {
    setRoleState(newRole);
  };

  const setUser = (newUserData) => {
    setUserState(newUserData);
  };

  // Hydrate app role and profile from authenticated account
  const applyAuthenticatedAccount = (account) => {
    const sessionData = {
      id: account.id,
      role: account.role,
      name: account.name,
      email: account.email,
      phone: account.phone,
      rollNo: account.rollNo || '',
      canteenName: account.canteenName || '',
      counterLabel: account.counterLabel || '',
      isDemo: Boolean(account.isDemo || account.id?.startsWith('demo-')),
      loggedInAt: new Date().toISOString()
    };

    setAuthSession(sessionData);
    setRoleState(account.role);

    if (account.role === 'student') {
      setUserState({
        name: account.name,
        phone: account.phone,
        rollNo: account.rollNo || '',
        email: account.email
      });
    } else if (account.role === 'vendor') {
      const vendorUpdates = {
        canteenName: account.canteenName || settings.canteenName,
        vendorStaffName: account.name || settings.vendorStaffName,
        counterLabel: account.counterLabel || settings.counterLabel,
        counterLocation: account.counterLocation || settings.counterLocation,
        vendorPhone: account.phone || settings.vendorPhone,
        operatingHours: account.operatingHours || settings.operatingHours
      };
      const updatedSettings = { ...settings, ...vendorUpdates };
      setSettings(updatedSettings);
      try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updatedSettings));
      } catch (e) {
        console.warn('LocalStorage error', e);
      }
      broadcastSync('SETTINGS_UPDATED', updatedSettings);
    }

    return sessionData;
  };

  const loginWithCredentials = ({ identifier, password, expectedRole }) => {
    const cleanId = (identifier || '').trim().toLowerCase();
    const cleanPass = password || '';

    if (!cleanId || !cleanPass) {
      return { success: false, error: 'Please enter both your email/phone and password.' };
    }

    const matched = accounts.find(
      acc =>
        acc.email?.toLowerCase() === cleanId ||
        acc.phone?.toLowerCase() === cleanId ||
        (acc.rollNo && acc.rollNo.toLowerCase() === cleanId)
    );

    if (!matched) {
      return {
        success: false,
        error: 'No SlotBite account matches that email, phone, or roll number.'
      };
    }

    if (matched.password !== cleanPass) {
      return {
        success: false,
        error: 'Incorrect password. Please double-check or use a demo account.'
      };
    }

    if (expectedRole && matched.role !== expectedRole) {
      return {
        success: false,
        error: `This account is registered as a ${matched.role === 'student' ? 'Student' : 'Vendor'}. Switch the role selector to ${matched.role === 'student' ? 'Student' : 'Vendor'} to sign in.`
      };
    }

    const session = applyAuthenticatedAccount(matched);
    return { success: true, session, account: matched };
  };

  const loginAsDemo = (demoAccountId) => {
    const matched = accounts.find(acc => acc.id === demoAccountId) || DEMO_ACCOUNTS.find(acc => acc.id === demoAccountId);
    if (!matched) {
      return { success: false, error: 'Demo account not found.' };
    }
    const session = applyAuthenticatedAccount(matched);
    return { success: true, session, account: matched };
  };

  const signupAccount = (payload) => {
    const targetRole = payload.role === 'vendor' ? 'vendor' : 'student';
    const email = (payload.email || '').trim().toLowerCase();
    const phone = (payload.phone || '').trim();
    const name = (payload.name || '').trim();
    const password = payload.password || '';

    if (!name || !email || !phone || !password) {
      return { success: false, error: 'Please fill in all required fields.' };
    }

    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters long.' };
    }

    const duplicate = accounts.find(
      acc => acc.email?.toLowerCase() === email || (phone && acc.phone === phone)
    );

    if (duplicate) {
      return {
        success: false,
        error: 'An account with this email or phone number already exists. Please sign in instead.'
      };
    }

    const newAccount =
      targetRole === 'student'
        ? {
            id: `acct-student-${Date.now()}`,
            role: 'student',
            name,
            email,
            phone,
            rollNo: (payload.rollNo || '').trim().toUpperCase() || '24STU1001',
            department: (payload.department || '').trim() || 'Campus Student',
            password,
            isDemo: false
          }
        : {
            id: `acct-vendor-${Date.now()}`,
            role: 'vendor',
            name,
            canteenName: (payload.canteenName || '').trim() || 'Campus Food Counter',
            counterLabel: (payload.counterLabel || '').trim() || 'Counter #1',
            counterLocation: (payload.counterLocation || '').trim() || 'Main Campus Canteen',
            operatingHours: (payload.operatingHours || '').trim() || '08:30 – 17:30',
            email,
            phone,
            password,
            isDemo: false
          };

    const updatedAccounts = [...accounts, newAccount];
    setAccounts(updatedAccounts);
    const session = applyAuthenticatedAccount(newAccount);
    return { success: true, session, account: newAccount };
  };

  const logout = () => {
    setAuthSession(null);
    setCart([]);
  };

  const toggleFavorite = (itemId) => {
    setFavorites(prev => {
      if (prev.includes(itemId)) {
        return prev.filter(id => id !== itemId);
      } else {
        return [...prev, itemId];
      }
    });
  };

  // Cart operations
  const addToCart = (item, quantity = 1) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(ci => ci.item.id === item.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        if (newQty <= 0) {
          return updated.filter((_, idx) => idx !== existingIndex);
        }
        updated[existingIndex] = { ...updated[existingIndex], quantity: newQty };
        return updated;
      } else if (quantity > 0) {
        return [...prev, { item, quantity }];
      }
      return prev;
    });
  };

  const removeFromCart = (itemId) => {
    setCart(prev => prev.filter(ci => ci.item.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0);
  };

  const getCartItemCount = () => {
    return cart.reduce((sum, ci) => sum + ci.quantity, 0);
  };

  // Slot calculations & capacity status
  const getSlotCapacityInfo = useCallback((slotTime, breakId) => {
    const slotOrders = orders.filter(
      ord =>
        ord.slotTime === slotTime &&
        ord.breakId === breakId &&
        ord.status !== ORDER_STATUS.CANCELLED &&
        ord.status !== ORDER_STATUS.EXPIRED
    );
    const count = slotOrders.length;
    const max = settings.maxOrdersPerSlot || 8;
    const remaining = Math.max(0, max - count);
    const ratio = count / max;

    let status = 'plenty'; // plenty, filling, full
    let label = 'Plenty of slots';

    if (count >= max) {
      status = 'full';
      label = 'Slot Full';
    } else if (ratio >= 0.6) {
      status = 'filling';
      label = `${remaining} slots left`;
    } else {
      status = 'plenty';
      label = `${remaining} slots left`;
    }

    return {
      count,
      max,
      remaining,
      ratio: Math.min(1, ratio),
      status,
      label,
      isFull: count >= max
    };
  }, [orders, settings.maxOrdersPerSlot]);

  // Find nearest available slot in the selected break
  const getNearestFreeSlot = useCallback((breakId, preferredSlot) => {
    const targetBreak = breaks.find(b => b.id === breakId) || breaks[0];
    if (!targetBreak) return null;

    // Find first non-full slot
    for (const slot of targetBreak.slots) {
      const cap = getSlotCapacityInfo(slot, breakId);
      if (!cap.isFull) {
        return slot;
      }
    }
    return null;
  }, [breaks, getSlotCapacityInfo]);

  // Place order
  const placeOrder = ({ paymentMethod = 'UPI (Mock)', paymentRef = `UPI-${Math.floor(100000 + Math.random() * 900000)}`, notes = '' }) => {
    const selectedBreak = breaks.find(b => b.id === selectedBreakId) || breaks[0];
    
    // Check if slot is full right before placing
    const capInfo = getSlotCapacityInfo(selectedSlot, selectedBreakId);
    if (capInfo.isFull) {
      const alternative = getNearestFreeSlot(selectedBreakId, selectedSlot);
      return {
        success: false,
        error: 'SELECTED_SLOT_FULL',
        alternativeSlot: alternative
      };
    }

    // Check item stock availability
    for (const ci of cart) {
      const menuItem = menu.find(m => m.id === ci.item.id);
      if (!menuItem || !menuItem.available || menuItem.stockLeft < ci.quantity) {
        return {
          success: false,
          error: 'ITEM_OUT_OF_STOCK',
          itemName: ci.item.name
        };
      }
    }

    // Generate Guaranteed Unique Token Number across the day (S1)
    // The numeric part must NEVER repeat within a day regardless of break prefix
    const prefix = selectedBreak.name.includes('Morning') ? 'B' : selectedBreak.name.includes('Lunch') ? 'L' : 'C';
    const allExistingNums = orders
      .map(o => {
        if (!o.tokenNumber) return null;
        const parts = o.tokenNumber.split('-');
        const num = parseInt(parts[parts.length - 1], 10);
        return isNaN(num) ? null : num;
      })
      .filter(n => n !== null);
    const highestNum = allExistingNums.length > 0 ? Math.max(...allExistingNums) : 17;
    const nextNum = highestNum + 1;
    const tokenNumber = `${prefix}-${String(nextNum).padStart(2, '0')}`;

    // Calculate end of pickup window for live countdown (C2)
    const slotEndTime = (selectedSlot || '10:50 - 10:55').split(' - ')[1] || '10:55';
    const collectByTimestamp = Date.now() + 6 * 60 * 1000;

    const newOrder = {
      id: `ORD-${Date.now().toString().slice(-5)}`,
      tokenNumber,
      studentName: user.name || 'Student',
      studentPhone: user.phone || '9820145890',
      breakId: selectedBreak.id,
      breakName: selectedBreak.name,
      slotTime: selectedSlot,
      collectByTime: slotEndTime,
      collectByTimestamp,
      status: ORDER_STATUS.RECEIVED,
      createdAt: new Date().toISOString(),
      readyAt: null,
      collectedAt: null,
      lateExtended: false,
      items: cart.map(ci => ({
        id: ci.item.id,
        name: ci.item.name,
        quantity: ci.quantity,
        price: ci.item.price
      })),
      totalAmount: getCartTotal(),
      paymentMethod,
      paymentRef,
      notes
    };

    // Decrement stock in menu
    const updatedMenu = menu.map(item => {
      const cartMatch = cart.find(ci => ci.item.id === item.id);
      if (cartMatch) {
        const newStock = Math.max(0, item.stockLeft - cartMatch.quantity);
        return {
          ...item,
          stockLeft: newStock,
          available: newStock > 0 ? item.available : false
        };
      }
      return item;
    });

    const updatedOrders = [newOrder, ...orders];

    setMenu(updatedMenu);
    setOrders(updatedOrders);
    setActiveOrderId(newOrder.id);
    clearCart();

    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
      localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(updatedMenu));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }

    // Broadcast update to vendor screen and other tabs
    broadcastSync('ORDERS_UPDATED', updatedOrders);
    broadcastSync('MENU_UPDATED', updatedMenu);

    // Add in-app confirmation notification
    const notif = {
      id: `notif-${Date.now()}`,
      title: `Order Confirmed: Token ${tokenNumber}`,
      message: `Pickup scheduled for ${selectedSlot} (${selectedBreak.name}).`,
      time: 'Just now',
      read: false,
      type: 'info'
    };
    setNotifications(prev => [notif, ...prev]);

    return {
      success: true,
      order: newOrder
    };
  };

  // Reorder last order helper
  const reorderLastOrder = () => {
    // Find last student order
    const lastOrder = orders.find(o => o.studentPhone === user.phone) || orders[0];
    if (!lastOrder) return false;

    // Check availability and add to cart
    const newCart = [];
    let hadUnavailable = false;

    for (const item of lastOrder.items) {
      const currentItem = menu.find(m => m.id === item.id);
      if (currentItem && currentItem.available && currentItem.stockLeft >= item.quantity) {
        newCart.push({ item: currentItem, quantity: item.quantity });
      } else {
        hadUnavailable = true;
      }
    }

    if (newCart.length > 0) {
      setCart(newCart);
      return { success: true, count: newCart.length, hadUnavailable };
    }
    return { success: false, reason: 'All items from previous order are currently sold out.' };
  };

  // Update order status (Vendor action or auto timer)
  const updateOrderStatus = (orderId, newStatus) => {
    let orderChanged = null;

    const updatedOrders = orders.map(ord => {
      if (ord.id === orderId) {
        const updated = {
          ...ord,
          status: newStatus,
          readyAt: newStatus === ORDER_STATUS.READY ? (ord.readyAt || new Date().toISOString()) : ord.readyAt,
          collectedAt: newStatus === ORDER_STATUS.COLLECTED ? new Date().toISOString() : ord.collectedAt
        };
        orderChanged = updated;
        return updated;
      }
      return ord;
    });

    setOrders(updatedOrders);
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
    broadcastSync('ORDERS_UPDATED', updatedOrders);

    // If order became READY, trigger chime and in-app notification!
    if (orderChanged && newStatus === ORDER_STATUS.READY) {
      playChime('ready');
      const notif = {
        id: `notif-${Date.now()}`,
        title: `Token ${orderChanged.tokenNumber} is Ready!`,
        message: `Your food is ready at the counter. Please quote token ${orderChanged.tokenNumber} to collect.`,
        time: 'Just now',
        read: false,
        type: 'ready',
        orderId: orderChanged.id
      };
      setNotifications(prev => [notif, ...prev]);
      broadcastSync('NEW_NOTIFICATION', notif);
    }

    return orderChanged;
  };

  // Bulk mark entire slot ready
  const markSlotReady = (slotTime, breakId) => {
    const now = new Date().toISOString();
    const updatedOrders = orders.map(ord => {
      if (
        ord.slotTime === slotTime &&
        (!breakId || ord.breakId === breakId) &&
        (ord.status === ORDER_STATUS.RECEIVED || ord.status === ORDER_STATUS.PREPARING)
      ) {
        return {
          ...ord,
          status: ORDER_STATUS.READY,
          readyAt: ord.readyAt || now
        };
      }
      return ord;
    });

    setOrders(updatedOrders);
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
    broadcastSync('ORDERS_UPDATED', updatedOrders);
    playChime('ready');

    const notif = {
      id: `notif-${Date.now()}`,
      title: `Slot ${slotTime} Ready`,
      message: `All orders for ${slotTime} have been marked ready for pickup!`,
      time: 'Just now',
      read: false,
      type: 'ready'
    };
    setNotifications(prev => [notif, ...prev]);
    broadcastSync('NEW_NOTIFICATION', notif);
  };

  // Student running late extension (+5 min once, C2)
  const extendOrderLate = (orderId) => {
    const targetOrder = orders.find(o => o.id === orderId);
    if (!targetOrder || targetOrder.lateExtended) return false;

    // Calculate extended collectByTime (e.g. '10:55' + 5 min = '11:00')
    let newCollectByTime = targetOrder.collectByTime || targetOrder.slotTime?.split(' - ')[1] || '10:55';
    if (newCollectByTime && newCollectByTime.includes(':')) {
      const [h, m] = newCollectByTime.split(':').map(Number);
      const totalM = h * 60 + m + 5;
      const newH = Math.floor(totalM / 60) % 24;
      const newM = totalM % 60;
      newCollectByTime = `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
    }

    const newCollectByTimestamp = (targetOrder.collectByTimestamp || Date.now()) + 5 * 60 * 1000;

    const updatedOrders = orders.map(ord => {
      if (ord.id === orderId) {
        return {
          ...ord,
          lateExtended: true,
          lateExtendedAt: new Date().toISOString(),
          collectByTime: newCollectByTime,
          collectByTimestamp: newCollectByTimestamp
        };
      }
      return ord;
    });

    setOrders(updatedOrders);
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
    } catch (e) {}
    broadcastSync('ORDERS_UPDATED', updatedOrders);

    const notif = {
      id: `notif-${Date.now()}`,
      title: `Grace Period Extended (+5m)`,
      message: `Token ${targetOrder.tokenNumber} hold extended by 5 minutes. Counter notified.`,
      createdAt: new Date().toISOString(),
      timestamp: Date.now(),
      read: false,
      type: 'info'
    };
    setNotifications(prev => [notif, ...prev]);
    return true;
  };

  // Auto-expire / release orders when hold ends without collection (C2.4)
  const releaseExpiredOrders = useCallback(() => {
    const now = Date.now();
    let hasChanges = false;
    const releasedOrders = [];

    setOrders(currentOrders => {
      const updated = currentOrders.map(ord => {
        // If order is active (not collected, not released/cancelled) and has expired
        if (
          ord.status !== ORDER_STATUS.COLLECTED &&
          ord.status !== ORDER_STATUS.RELEASED &&
          ord.status !== ORDER_STATUS.CANCELLED
        ) {
          if (ord.collectByTimestamp && now >= ord.collectByTimestamp) {
            hasChanges = true;
            releasedOrders.push(ord);
            return {
              ...ord,
              status: ORDER_STATUS.RELEASED,
              releasedAt: new Date().toISOString()
            };
          }
        }
        return ord;
      });

      if (hasChanges) {
        try {
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
        } catch (e) {}
        broadcastSync('ORDERS_UPDATED', updated);
        return updated;
      }
      return currentOrders;
    });

    if (releasedOrders.length > 0) {
      releasedOrders.forEach(ord => {
        const notif = {
          id: `notif-${Date.now()}-${ord.id}`,
          title: `Order Released: Token ${ord.tokenNumber}`,
          message: 'Your order was released because it was not collected in time.',
          createdAt: new Date().toISOString(),
          timestamp: Date.now(),
          read: false,
          type: 'warning'
        };
        setNotifications(prev => [notif, ...prev]);
      });
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(releaseExpiredOrders, 4000);
    return () => clearInterval(interval);
  }, [releaseExpiredOrders]);

  // For testing / manual demo trigger (C2 / Verification)
  const simulateHoldExpiry = (orderId) => {
    const target = orders.find(o => o.id === orderId);
    if (!target) return;
    const now = new Date().toISOString();
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status: ORDER_STATUS.RELEASED,
          releasedAt: now,
          collectByTimestamp: Date.now() - 1000
        };
      }
      return o;
    });
    setOrders(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    } catch (e) {}
    broadcastSync('ORDERS_UPDATED', updated);

    const notif = {
      id: `notif-${Date.now()}`,
      title: `Order Released: Token ${target.tokenNumber}`,
      message: 'Your order was released because it was not collected in time.',
      createdAt: now,
      timestamp: Date.now(),
      read: false,
      type: 'warning'
    };
    setNotifications(prev => [notif, ...prev]);
  };

  // Pickup token verification
  const verifyAndCollectToken = (tokenQuery) => {
    if (!tokenQuery || !tokenQuery.trim()) {
      return { success: false, error: 'PLEASE_ENTER_TOKEN', message: 'Please enter a token number.' };
    }

    const clean = tokenQuery.trim().toUpperCase();
    const normalize = (t) => (t || '').toUpperCase().replace(/[-\s]/g, '');
    const cleanNorm = normalize(clean);

    const matchesToken = (ord) => {
      if (!ord) return false;
      if (ord.tokenNumber?.toUpperCase() === clean || ord.id?.toUpperCase() === clean) return true;
      if (normalize(ord.tokenNumber) === cleanNorm || normalize(ord.id) === cleanNorm) return true;
      return false;
    };

    // 1. Look for an active (non-collected) order matching this token first
    let found = orders.find(
      o => matchesToken(o) &&
           o.status !== ORDER_STATUS.COLLECTED &&
           o.status !== ORDER_STATUS.CANCELLED &&
           o.status !== ORDER_STATUS.RELEASED &&
           o.status !== ORDER_STATUS.EXPIRED
    );

    // 2. If not found among active orders, check any order matching this token
    if (!found) {
      found = orders.find(o => matchesToken(o));
    }

    if (!found) {
      playChime('error');
      return {
        success: false,
        error: 'TOKEN_NOT_FOUND',
        message: `Token "${clean}" was not found in today's orders. Check token spelling.`
      };
    }

    if (found.status === ORDER_STATUS.COLLECTED) {
      playChime('error');
      return {
        success: false,
        error: 'ALREADY_COLLECTED',
        message: `Token ${found.tokenNumber} was already collected at ${found.collectedAt ? new Date(found.collectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'counter'}.`,
        order: found
      };
    }

    if (found.status === ORDER_STATUS.RELEASED || found.status === 'RELEASED') {
      playChime('error');
      return {
        success: false,
        error: 'TOKEN_RELEASED',
        message: `Token ${found.tokenNumber} was released because it was not collected in time. Cannot hand over food.`,
        order: found
      };
    }

    if (found.status === ORDER_STATUS.CANCELLED || found.status === ORDER_STATUS.EXPIRED) {
      playChime('error');
      return {
        success: false,
        error: 'TOKEN_INACTIVE',
        message: `This order is marked as ${found.status.toLowerCase()}. Cannot hand over food.`,
        order: found
      };
    }

    // Only mark the unique matched order as COLLECTED
    const now = new Date().toISOString();
    let collectedOrder = null;
    const updatedOrders = orders.map(ord => {
      if (ord.id === found.id) {
        collectedOrder = {
          ...ord,
          status: ORDER_STATUS.COLLECTED,
          collectedAt: now
        };
        return collectedOrder;
      }
      return ord;
    });

    setOrders(updatedOrders);
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
    broadcastSync('ORDERS_UPDATED', updatedOrders);
    playChime('success');

    return {
      success: true,
      message: `Verified! Hand over order to ${(collectedOrder || found).studentName}.`,
      order: collectedOrder || found
    };
  };

  // Item management by vendor
  const toggleItemAvailability = (itemId) => {
    const updated = menu.map(item => {
      if (item.id === itemId) {
        return { ...item, available: !item.available };
      }
      return item;
    });
    setMenu(updated);
    broadcastSync('MENU_UPDATED', updated);
  };

  const updateMenuItem = (itemId, updates) => {
    const updated = menu.map(item => {
      if (item.id === itemId) {
        const newItem = { ...item, ...updates };
        // If stockLeft <= 0, automatically mark unavailable
        if (newItem.stockLeft !== undefined && newItem.stockLeft <= 0) {
          newItem.available = false;
        }
        return newItem;
      }
      return item;
    });
    setMenu(updated);
    broadcastSync('MENU_UPDATED', updated);
  };

  // Walk-in counter
  const adjustWalkInCount = (delta) => {
    const newCount = Math.max(0, (settings.walkInCount || 0) + delta);
    const updatedSettings = { ...settings, walkInCount: newCount };
    setSettings(updatedSettings);
    broadcastSync('SETTINGS_UPDATED', updatedSettings);
  };

  // Capacity / Rush controls
  const updateSettings = (updates) => {
    const updated = { ...settings, ...updates };
    setSettings(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
    broadcastSync('SETTINGS_UPDATED', updated);

    if (updates.isPaused !== undefined) {
      const notif = {
        id: `notif-${Date.now()}`,
        title: updates.isPaused ? 'Canteen Pre-Orders Paused' : 'Pre-Orders Resumed',
        message: updates.isPaused
          ? (updates.pauseReason || 'Canteen is temporarily holding new pre-orders to clear the counter rush.')
          : 'Kitchen is accepting new pre-orders for upcoming slots.',
        time: 'Just now',
        read: false,
        type: updates.isPaused ? 'warning' : 'info'
      };
      setNotifications(prev => [notif, ...prev]);
      broadcastSync('NEW_NOTIFICATION', notif);
    }
  };

  // One-tap swap suggestion for sold out item
  const swapUnavailableItem = (orderId, oldItemId, newItemId) => {
    const replacement = menu.find(m => m.id === newItemId);
    if (!replacement) return;

    const updatedOrders = orders.map(ord => {
      if (ord.id === orderId) {
        const updatedItems = ord.items.map(item => {
          if (item.id === oldItemId) {
            return {
              id: replacement.id,
              name: replacement.name,
              quantity: item.quantity,
              price: replacement.price
            };
          }
          return item;
        });

        const newTotal = updatedItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);

        return {
          ...ord,
          items: updatedItems,
          totalAmount: newTotal,
          notes: (ord.notes ? ord.notes + ' | ' : '') + `Item swapped to ${replacement.name}`
        };
      }
      return ord;
    });

    setOrders(updatedOrders);
    broadcastSync('ORDERS_UPDATED', updatedOrders);

    const notif = {
      id: `notif-${Date.now()}`,
      title: 'Item Swapped Successfully',
      message: `Your order was updated with ${replacement.name}.`,
      time: 'Just now',
      read: false,
      type: 'info'
    };
    setNotifications(prev => [notif, ...prev]);
  };

  // Helper to generate 5-min slot strings between HH:MM and HH:MM
  const generateSlots = (start, end) => {
    const slots = [];
    try {
      const [sh, sm] = start.split(':').map(Number);
      const [eh, em] = end.split(':').map(Number);
      let cur = sh * 60 + sm;
      const target = eh * 60 + em;
      while (cur + 5 <= target) {
        const next = cur + 5;
        const fmt = (mins) => {
          const h = Math.floor(mins / 60);
          const m = mins % 60;
          return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        };
        slots.push(`${fmt(cur)} - ${fmt(next)}`);
        cur = next;
      }
    } catch {
      // fallback
    }
    return slots.length > 0 ? slots : [`${start} - ${end}`];
  };

  const addBreak = ({ name, start, end }) => {
    const trimmedName = (name || '').trim();
    if (!trimmedName) {
      return { success: false, error: 'Please enter a break name.' };
    }

    // Check duplicate name (B10)
    const isDuplicate = breaks.some(b => b.name.trim().toLowerCase() === trimmedName.toLowerCase());
    if (isDuplicate) {
      return { success: false, error: `A break named "${trimmedName}" already exists.` };
    }

    // Check valid time
    const toMins = (t) => {
      const [h, m] = (t || '00:00').split(':').map(Number);
      return (h || 0) * 60 + (m || 0);
    };

    const newStartM = toMins(start);
    const newEndM = toMins(end);

    if (newStartM >= newEndM) {
      return { success: false, error: 'Break end time must be after start time.' };
    }

    // Check time overlap (B10)
    const overlappingBreak = breaks.find(b => {
      const bStart = toMins(b.start);
      const bEnd = toMins(b.end);
      return (newStartM < bEnd && newEndM > bStart);
    });

    if (overlappingBreak) {
      return {
        success: false,
        error: `Time overlaps with existing break "${overlappingBreak.name}" (${overlappingBreak.start}–${overlappingBreak.end}). Please select a non-overlapping time.`
      };
    }

    const slots = generateSlots(start, end);
    const newBreak = {
      id: `break-${Date.now()}`,
      name: trimmedName,
      start,
      end,
      label: `${start} - ${end}`,
      slots
    };
    const updated = [...breaks, newBreak];
    setBreaks(updated);
    setSelectedBreakId(newBreak.id);
    if (slots[0]) setSelectedSlot(slots[0]);
    broadcastSync('BREAKS_UPDATED', updated);
    return { success: true, break: newBreak };
  };

  const updateBreak = (breakId, updates) => {
    const updated = breaks.map(b => {
      if (b.id === breakId) {
        const start = updates.start || b.start;
        const end = updates.end || b.end;
        const slots = generateSlots(start, end);
        return {
          ...b,
          ...updates,
          start,
          end,
          label: `${start} - ${end}`,
          slots: slots.length > 0 ? slots : b.slots
        };
      }
      return b;
    });
    setBreaks(updated);
    broadcastSync('BREAKS_UPDATED', updated);
  };

  const deleteBreak = (breakId) => {
    if (breaks.length <= 1) return;
    const updated = breaks.filter(b => b.id !== breakId);
    setBreaks(updated);
    if (selectedBreakId === breakId) {
      setSelectedBreakId(updated[0].id);
      if (updated[0].slots[0]) setSelectedSlot(updated[0].slots[0]);
    }
    broadcastSync('BREAKS_UPDATED', updated);
  };

  // Reset demo data to factory defaults
  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEYS.MENU);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.BREAKS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_ORDER_ID);

    setMenu(INITIAL_MENU);
    setOrders(INITIAL_ORDERS);
    setBreaks(INITIAL_BREAKS);
    setSettings(INITIAL_SETTINGS);
    setActiveOrderId('ORD-101');
    setCart([]);
    setNotifications([
      {
        id: 'notif-reset',
        title: 'Demo Data Reset',
        message: 'All canteen orders, menu stocks and slots restored to fresh demo state.',
        time: 'Just now',
        read: false,
        type: 'info'
      }
    ]);

    broadcastSync('FULL_RESET', {});
  };

  return (
    <AppStateContext.Provider
      value={{
        authSession,
        demoAccounts: DEMO_ACCOUNTS,
        loginWithCredentials,
        loginAsDemo,
        signupAccount,
        logout,
        role,
        setRole,
        user,
        setUser,
        favorites,
        toggleFavorite,
        menu,
        breaks,
        orders,
        settings,
        notifications,
        selectedBreakId,
        setSelectedBreakId,
        selectedSlot,
        setSelectedSlot,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        getCartTotal,
        getCartItemCount,
        activeOrderId,
        setActiveOrderId,
        getSlotCapacityInfo,
        getNearestFreeSlot,
        placeOrder,
        reorderLastOrder,
        updateOrderStatus,
        markSlotReady,
        extendOrderLate,
        simulateHoldExpiry,
        verifyAndCollectToken,
        toggleItemAvailability,
        updateMenuItem,
        adjustWalkInCount,
        updateSettings,
        swapUnavailableItem,
        addBreak,
        updateBreak,
        deleteBreak,
        resetDemoData,
        ORDER_STATUS
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export const useAppState = () => useContext(AppStateContext);


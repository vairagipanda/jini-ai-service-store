import { GOOGLE_SCRIPT_URL } from '../constants';
import { ApiResponse, Blog, Order, Product, SiteSettings, User, UserRole } from '../types';
import { DEFAULT_BLOGS, DEFAULT_PRODUCTS, DEFAULT_SETTINGS, DEFAULT_USERS } from './defaultData';
import { enqueueMutation, flushSyncQueue } from './syncQueue';

const CACHE_KEYS = {
  products: 'jini_cache_products_v1',
  users: 'jini_cache_users_v1',
  blogs: 'jini_cache_blogs_v1',
  orders: 'jini_cache_orders_v1',
  settings: 'jini_cache_settings_v1',
  images: 'jini_cache_images_v1'
};

function readCache<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeCache<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Cache write failed:', e);
  }
}

async function fetchLive<T>(action: string, payload: any): Promise<ApiResponse<T> | null> {
  if (!GOOGLE_SCRIPT_URL) return null;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...payload }),
      signal: controller.signal
    });
    clearTimeout(timer);
    return await response.json();
  } catch {
    return null;
  }
}

function ensureSeeded() {
  if (!localStorage.getItem(CACHE_KEYS.products)) {
    writeCache(CACHE_KEYS.products, DEFAULT_PRODUCTS);
  }
  if (!localStorage.getItem(CACHE_KEYS.users)) {
    writeCache(CACHE_KEYS.users, DEFAULT_USERS);
  }
  if (!localStorage.getItem(CACHE_KEYS.blogs)) {
    writeCache(CACHE_KEYS.blogs, DEFAULT_BLOGS);
  }
  if (!localStorage.getItem(CACHE_KEYS.orders)) {
    writeCache(CACHE_KEYS.orders, [] as Order[]);
  }
  if (!localStorage.getItem(CACHE_KEYS.settings)) {
    writeCache(CACHE_KEYS.settings, DEFAULT_SETTINGS);
  }
}

export const ApiService = {
  async request<T>(action: string, payload: any = {}): Promise<ApiResponse<T>> {
    ensureSeeded();

    switch (action) {
      case 'getProducts': {
        const cached = readCache<Product[]>(CACHE_KEYS.products, DEFAULT_PRODUCTS);
        void fetchLive<Product[]>('getProducts', payload).then(res => {
          if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
            writeCache(CACHE_KEYS.products, res.data);
          }
        });
        return { success: true, message: 'Fetched from cache', data: cached as unknown as T };
      }

      case 'getUsers': {
        const cached = readCache<User[]>(CACHE_KEYS.users, DEFAULT_USERS);
        void fetchLive<User[]>('getUsers', payload).then(res => {
          if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
            writeCache(CACHE_KEYS.users, res.data);
          }
        });
        return { success: true, message: 'Users fetched from cache', data: cached as unknown as T };
      }

      case 'getBlogs': {
        const cached = readCache<Blog[]>(CACHE_KEYS.blogs, DEFAULT_BLOGS);
        void fetchLive<Blog[]>('getBlogs', payload).then(res => {
          if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
            writeCache(CACHE_KEYS.blogs, res.data);
          }
        });
        return { success: true, message: 'Blogs fetched from cache', data: cached as unknown as T };
      }

      case 'getSettings': {
        const cached = readCache<SiteSettings>(CACHE_KEYS.settings, DEFAULT_SETTINGS);
        void fetchLive<SiteSettings>('getSettings', payload).then(res => {
          if (res?.success && res.data && res.data.heroTitle) {
            writeCache(CACHE_KEYS.settings, res.data);
          }
        });
        return { success: true, message: 'Settings fetched from cache', data: cached as unknown as T };
      }

      case 'getOrders': {
        const cached = readCache<Order[]>(CACHE_KEYS.orders, []);
        void fetchLive<Order[]>('getOrders', payload).then(res => {
          if (res?.success && Array.isArray(res.data)) {
            writeCache(CACHE_KEYS.orders, res.data);
          }
        });
        return { success: true, message: 'Orders fetched from cache', data: cached as unknown as T };
      }

      case 'login': {
        const live = await fetchLive<any>('login', payload);
        if (live && live.success) {
          return live as ApiResponse<T>;
        }
        // Fallback to local cache when offline or unreachable
        if (payload.phoneNumber === '9999999999' && payload.password === 'admin') {
          const users = readCache<User[]>(CACHE_KEYS.users, DEFAULT_USERS);
          const admin = users.find(u => u.role === UserRole.ADMIN) || DEFAULT_USERS[1];
          return {
            success: true,
            message: 'Login success (offline cache)',
            data: { user: admin, token: 'offline-admin-tok' } as unknown as T
          };
        }
        const users = readCache<User[]>(CACHE_KEYS.users, DEFAULT_USERS);
        const matched = users.find(u => String(u.phoneNumber) === String(payload.phoneNumber));
        if (matched) {
          return {
            success: true,
            message: 'Login success (offline cache)',
            data: { user: matched, token: 'offline-user-tok' } as unknown as T
          };
        }
        return live || { success: false, message: 'Invalid credentials or offline.' };
      }

      case 'register': {
        const users = readCache<User[]>(CACHE_KEYS.users, DEFAULT_USERS);
        const newUser: User = {
          id: `u_${Date.now()}`,
          name: payload.name,
          phoneNumber: payload.phoneNumber,
          role: UserRole.USER,
          createdAt: new Date().toISOString(),
          purchases: []
        };
        writeCache(CACHE_KEYS.users, [...users, newUser]);
        enqueueMutation('register', { ...payload, id: newUser.id, createdAt: newUser.createdAt });
        return { success: true, message: 'Registered (queued for Drive sync).' };
      }

      case 'addProduct': {
        const products = readCache<Product[]>(CACHE_KEYS.products, DEFAULT_PRODUCTS);
        const newProduct: Product = {
          ...payload,
          id: payload.id || `prod_${Date.now()}`,
          price: Number(payload.price)
        };
        writeCache(CACHE_KEYS.products, [newProduct, ...products]);
        enqueueMutation('addProduct', newProduct);
        return { success: true, message: 'Product saved & queued for Drive.', data: newProduct as unknown as T };
      }

      case 'updateProduct': {
        const products = readCache<Product[]>(CACHE_KEYS.products, DEFAULT_PRODUCTS);
        const updated = products.map(p =>
          p.id === payload.id ? { ...p, ...payload, price: Number(payload.price) } : p
        );
        writeCache(CACHE_KEYS.products, updated);
        enqueueMutation('updateProduct', { ...payload, price: Number(payload.price) });
        return { success: true, message: 'Product updated & queued for Drive.' };
      }

      case 'deleteProduct': {
        const products = readCache<Product[]>(CACHE_KEYS.products, DEFAULT_PRODUCTS);
        writeCache(
          CACHE_KEYS.products,
          products.filter(p => p.id !== payload.id)
        );
        enqueueMutation('deleteProduct', payload);
        return { success: true, message: 'Product deleted & queued for Drive.' };
      }

      case 'assignProduct': {
        const users = readCache<User[]>(CACHE_KEYS.users, DEFAULT_USERS);
        const updatedUsers = users.map(u => {
          if (u.id !== payload.userId) return u;
          const purchases = u.purchases ? [...u.purchases] : [];
          purchases.push({
            id: `purch_${Date.now()}`,
            productId: payload.productId,
            productName: payload.productName,
            purchaseDate: new Date().toISOString(),
            expiryDate: payload.expiryDate,
            active: true
          });
          return { ...u, purchases };
        });
        writeCache(CACHE_KEYS.users, updatedUsers);
        enqueueMutation('assignProduct', payload);
        return { success: true, message: 'Subscription assigned & queued for Drive.' };
      }

      case 'updateUserPurchase': {
        const users = readCache<User[]>(CACHE_KEYS.users, DEFAULT_USERS);
        const updatedUsers = users.map(u => {
          if (u.id !== payload.userId || !u.purchases) return u;
          return {
            ...u,
            purchases: u.purchases.map(p =>
              p.id === payload.purchaseId ? { ...p, expiryDate: payload.expiryDate } : p
            )
          };
        });
        writeCache(CACHE_KEYS.users, updatedUsers);
        enqueueMutation('updateUserPurchase', payload);
        return { success: true, message: 'Subscription updated & queued for Drive.' };
      }

      case 'createOrder': {
        const orders = readCache<Order[]>(CACHE_KEYS.orders, []);
        const newOrder: Order = {
          id: payload.id || `ord_${Date.now()}`,
          userId: payload.userId,
          userName: payload.userName || 'Guest',
          userPhone: payload.userPhone || 'N/A',
          items: payload.items || [],
          totalInr: Number(payload.totalInr || 0),
          status: payload.status || 'pending_whatsapp',
          createdAt: new Date().toISOString()
        };
        writeCache(CACHE_KEYS.orders, [newOrder, ...orders]);
        enqueueMutation('createOrder', newOrder);
        return { success: true, message: 'Order cached & queued for Drive.', data: newOrder as unknown as T };
      }

      case 'saveImage': {
        const images = readCache<any[]>(CACHE_KEYS.images, []);
        const imgRecord = {
          id: `img_${Date.now()}`,
          ...payload,
          createdAt: new Date().toISOString()
        };
        writeCache(CACHE_KEYS.images, [imgRecord, ...images]);
        enqueueMutation('saveImage', imgRecord);
        return { success: true, message: 'Image queued for Drive.', data: imgRecord as unknown as T };
      }

      case 'sendMessage': {
        enqueueMutation('sendMessage', { ...payload, createdAt: new Date().toISOString() });
        return { success: true, message: 'Message sent & queued for Drive.' };
      }

      case 'addBlog': {
        const blogs = readCache<Blog[]>(CACHE_KEYS.blogs, DEFAULT_BLOGS);
        const newBlog: Blog = {
          id: `blog_${Date.now()}`,
          title: payload.title,
          excerpt: payload.excerpt,
          content: payload.content,
          imageUrl: payload.imageUrl,
          date: new Date().toISOString()
        };
        writeCache(CACHE_KEYS.blogs, [newBlog, ...blogs]);
        enqueueMutation('addBlog', newBlog);
        return { success: true, message: 'Blog added & queued for Drive.' };
      }

      case 'deleteBlog': {
        const blogs = readCache<Blog[]>(CACHE_KEYS.blogs, DEFAULT_BLOGS);
        writeCache(
          CACHE_KEYS.blogs,
          blogs.filter(b => b.id !== payload.id)
        );
        enqueueMutation('deleteBlog', payload);
        return { success: true, message: 'Blog deleted & queued for Drive.' };
      }

      case 'saveSettings': {
        const current = readCache<SiteSettings>(CACHE_KEYS.settings, DEFAULT_SETTINGS);
        writeCache(CACHE_KEYS.settings, { ...current, ...payload });
        enqueueMutation('saveSettings', payload);
        return { success: true, message: 'Settings saved & queued for Drive.' };
      }

      default: {
        enqueueMutation(action, payload);
        return { success: true, message: 'Queued for sync.' };
      }
    }
  },

  flushQueue: flushSyncQueue
};

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ADMIN_CONFIG } from '../config/admin';
import { WHATSAPP_CONFIG, sanitizePhoneDigits } from '../config/whatsapp';
import { CATEGORIES as INITIAL_CATEGORIES, PRODUCTS as INITIAL_PRODUCTS } from '../data/catalog';
import { api, getAdminToken, setAdminToken } from '../services/api';
import {
  CategoryItem,
  CustomerDetails,
  CustomerInquiryRecord,
  DatabaseStats,
  DeliveryDetails,
  FulfillmentMethod,
  InquiryStatus,
  OrderInquiryItem,
  Product,
  ProductReview,
  WhatsAppSettings,
} from '../types/store';

interface PersistedStoreState {
  products: Product[];
  categories: CategoryItem[];
  whatsappSettings: WhatsAppSettings;
}

function withDefaultStock(products: Product[]): Product[] {
  return products.map((p, index) => ({
    ...p,
    stockCount: typeof p.stockCount === 'number' ? p.stockCount : 12 + ((index * 5) % 19),
  }));
}

function getFallbackDefaults(): PersistedStoreState {
  return {
    products: withDefaultStock(INITIAL_PRODUCTS),
    categories: INITIAL_CATEGORIES,
    whatsappSettings: { ...WHATSAPP_CONFIG },
  };
}

interface StoreContextValue {
  products: Product[];
  categories: CategoryItem[];
  whatsappSettings: WhatsAppSettings;
  inquiries: CustomerInquiryRecord[];
  dbConnected: boolean;
  dbStats: DatabaseStats;
  loadingStore: boolean;
  isAdminAuthenticated: boolean;
  loginAdmin: (email: string, password: string) => Promise<boolean>;
  logoutAdmin: () => void;
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  uploadProductImage: (
    dataUrl: string,
    filename: string,
    productId?: string
  ) => Promise<string>;
  addCategory: (category: Omit<CategoryItem, 'productCount'>) => Promise<void>;
  updateCategory: (
    id: string,
    updates: Partial<Omit<CategoryItem, 'productCount'>>
  ) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  updateWhatsappSettings: (updates: Partial<WhatsAppSettings>) => Promise<void>;
  createCustomerInquiry: (payload: {
    items: OrderInquiryItem[];
    customer: CustomerDetails;
    fulfillment: FulfillmentMethod;
    delivery: DeliveryDetails;
    whatsappMessage: string;
  }) => Promise<CustomerInquiryRecord>;
  refreshInquiries: () => Promise<void>;
  updateInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;
  submitProductReview: (
    productId: string,
    payload: {
      authorName: string;
      authorRole?: string;
      rating: number;
      title: string;
      comment: string;
    }
  ) => Promise<{ review: ProductReview; reviews: ProductReview[]; product: Product }>;
  resetStoreToDefaults: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedStoreState>(getFallbackDefaults);
  const [inquiries, setInquiries] = useState<CustomerInquiryRecord[]>([]);
  const [dbConnected, setDbConnected] = useState(false);
  const [dbStats, setDbStats] = useState<DatabaseStats>({
    products: INITIAL_PRODUCTS.length,
    categories: INITIAL_CATEGORIES.length,
    images: INITIAL_PRODUCTS.length,
    inquiries: 0,
  });
  const [loadingStore, setLoadingStore] = useState(true);

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return (
        window.sessionStorage.getItem(ADMIN_CONFIG.sessionStorageKey) === 'true' &&
        Boolean(getAdminToken())
      );
    } catch {
      return false;
    }
  });

  const loadStoreFromDb = useCallback(async () => {
    try {
      const data = await api.getStoreBootstrap();
      setState({
        products: data.products,
        categories: data.categories,
        whatsappSettings: data.whatsappSettings,
      });
      setDbStats(data.stats);
      setDbConnected(true);
    } catch {
      setDbConnected(false);
    } finally {
      setLoadingStore(false);
    }
  }, []);

  const refreshInquiries = useCallback(async () => {
    if (!getAdminToken()) return;
    try {
      const res = await api.getInquiries();
      setInquiries(res.inquiries);
    } catch {
      // Ignore if session expired
    }
  }, []);

  useEffect(() => {
    void loadStoreFromDb();
  }, [loadStoreFromDb]);

  useEffect(() => {
    if (isAdminAuthenticated) {
      void refreshInquiries();
    }
  }, [isAdminAuthenticated, refreshInquiries]);

  // Keep category productCount synchronized dynamically
  const syncedCategories = useMemo(() => {
    return state.categories.map((cat) => {
      const count = state.products.filter((p) => p.category === cat.id).length;
      return { ...cat, productCount: count };
    });
  }, [state.categories, state.products]);

  const loginAdmin = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await api.loginAdmin(email, password);
      if (res.authenticated && res.token) {
        setAdminToken(res.token);
        setIsAdminAuthenticated(true);
        try {
          window.sessionStorage.setItem(ADMIN_CONFIG.sessionStorageKey, 'true');
        } catch {
          // Ignore
        }
        await refreshInquiries();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const logoutAdmin = () => {
    setAdminToken(null);
    setIsAdminAuthenticated(false);
    setInquiries([]);
    try {
      window.sessionStorage.removeItem(ADMIN_CONFIG.sessionStorageKey);
    } catch {
      // Ignore
    }
  };

  const uploadProductImage = async (
    dataUrl: string,
    filename: string,
    productId?: string
  ): Promise<string> => {
    const res = await api.uploadImage(dataUrl, filename, productId);
    setDbStats((prev) => ({ ...prev, images: prev.images + 1 }));
    return res.url;
  };

  const addProduct = async (product: Product) => {
    const res = await api.createProduct(product);
    setState((prev) => ({
      ...prev,
      products: [res.product, ...prev.products],
      categories: res.categories,
    }));
    setDbStats((prev) => ({ ...prev, products: prev.products + 1 }));
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const res = await api.updateProduct(id, updates);
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? res.product : p)),
      categories: res.categories,
    }));
  };

  const deleteProduct = async (id: string) => {
    const res = await api.deleteProduct(id);
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      categories: res.categories,
    }));
    setDbStats((prev) => ({ ...prev, products: Math.max(0, prev.products - 1) }));
  };

  const addCategory = async (category: Omit<CategoryItem, 'productCount'>) => {
    const res = await api.createCategory(category);
    setState((prev) => ({
      ...prev,
      categories: res.categories,
    }));
    setDbStats((prev) => ({ ...prev, categories: res.categories.length }));
  };

  const updateCategory = async (
    id: string,
    updates: Partial<Omit<CategoryItem, 'productCount'>>
  ) => {
    const res = await api.updateCategory(id, updates);
    setState((prev) => ({
      ...prev,
      categories: res.categories,
      products: res.products,
    }));
  };

  const deleteCategory = async (id: string) => {
    const res = await api.deleteCategory(id);
    setState((prev) => ({
      ...prev,
      categories: res.categories,
    }));
    setDbStats((prev) => ({ ...prev, categories: res.categories.length }));
  };

  const updateWhatsappSettings = async (updates: Partial<WhatsAppSettings>) => {
    const res = await api.updateSettings(updates);
    const merged = { ...res.whatsappSettings };
    if (typeof updates.rawNumber === 'string') {
      merged.e164Digits = sanitizePhoneDigits(updates.rawNumber);
    }
    setState((prev) => ({
      ...prev,
      whatsappSettings: merged,
    }));
  };

  const createCustomerInquiry = async (payload: {
    items: OrderInquiryItem[];
    customer: CustomerDetails;
    fulfillment: FulfillmentMethod;
    delivery: DeliveryDetails;
    whatsappMessage: string;
  }): Promise<CustomerInquiryRecord> => {
    const res = await api.createInquiry(payload);
    setInquiries((prev) => [res.inquiry, ...prev]);
    setDbStats((prev) => ({ ...prev, inquiries: prev.inquiries + 1 }));
    return res.inquiry;
  };

  const updateInquiryStatus = async (id: string, status: InquiryStatus) => {
    const res = await api.updateInquiryStatus(id, status);
    setInquiries((prev) => prev.map((inq) => (inq.id === id ? res.inquiry : inq)));
  };

  const deleteInquiry = async (id: string) => {
    await api.deleteInquiry(id);
    setInquiries((prev) => prev.filter((inq) => inq.id !== id));
    setDbStats((prev) => ({
      ...prev,
      inquiries: Math.max(0, prev.inquiries - 1),
    }));
  };

  const submitProductReview = async (
    productId: string,
    payload: {
      authorName: string;
      authorRole?: string;
      rating: number;
      title: string;
      comment: string;
    }
  ) => {
    const res = await api.createProductReview(productId, payload);
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? res.product : p)),
    }));
    return res;
  };

  const resetStoreToDefaults = async () => {
    const res = await api.resetStore();
    setState({
      products: res.products,
      categories: res.categories,
      whatsappSettings: res.whatsappSettings,
    });
    setInquiries(res.inquiries);
    setDbStats({
      products: res.products.length,
      categories: res.categories.length,
      images: res.products.length,
      inquiries: res.inquiries.length,
    });
  };

  return (
    <StoreContext.Provider
      value={{
        products: state.products,
        categories: syncedCategories,
        whatsappSettings: state.whatsappSettings,
        inquiries,
        dbConnected,
        dbStats,
        loadingStore,
        isAdminAuthenticated,
        loginAdmin,
        logoutAdmin,
        addProduct,
        updateProduct,
        deleteProduct,
        uploadProductImage,
        addCategory,
        updateCategory,
        deleteCategory,
        updateWhatsappSettings,
        createCustomerInquiry,
        refreshInquiries,
        updateInquiryStatus,
        deleteInquiry,
        submitProductReview,
        resetStoreToDefaults,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}

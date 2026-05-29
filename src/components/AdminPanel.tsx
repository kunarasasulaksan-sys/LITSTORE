import React, { useState, useEffect, useRef } from "react";
import { Product, Order, WebsiteConfig, Language, ColorVariant, Review } from "../types";
import { 
  Lock, LayoutDashboard, ShoppingBag, ListOrdered, Settings, MessageSquare, 
  Plus, Edit2, Trash2, Save, X, Image as ImageIcon, Check, RefreshCw 
} from "lucide-react";

interface AdminPanelProps {
  lang: Language;
  products: Product[];
  orders: Order[];
  config: WebsiteConfig;
  onUpdateProducts: (newProducts: Product[]) => void;
  onUpdateOrders: (newOrders: Order[]) => void;
  onUpdateConfig: (newConfig: WebsiteConfig) => void;
}

export default function AdminPanel({
  lang,
  products,
  orders,
  config,
  onUpdateProducts,
  onUpdateOrders,
  onUpdateConfig,
}: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  
  // Tab control inside admin panel
  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "orders" | "settings" | "reviews">("dashboard");

  // State managers for CRUD actions
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  
  // Product Form Field States
  const [prodCategory, setProdCategory] = useState<"dresses" | "beauty" | "organic">("dresses");
  const [prodSubcategory, setProdSubcategory] = useState<"male" | "female" | "baby" | "">("male");
  const [prodNameEn, setProdNameEn] = useState("");
  const [prodNameTa, setProdNameTa] = useState("");
  const [prodPrice, setProdPrice] = useState<number>(0);
  const [prodDescEn, setProdDescEn] = useState("");
  const [prodDescTa, setProdDescTa] = useState("");
  const [prodSizes, setProdSizes] = useState<string[]>(["M", "L", "XL"]);
  const [prodColors, setProdColors] = useState<ColorVariant[]>([
    { name: "Pink / இளஞ்சிவப்பு", hex: "#f472b6" },
    { name: "Deep Red / சிவப்பு", hex: "#db2777" },
    { name: "Midnight Black / கருப்பு", hex: "#18181b" },
  ]);

  // Handle addition of singular colors
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#ff0000");
  const [compressingIdx, setCompressingIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  // Website Settings Field States
  const [siteName, setSiteName] = useState(config.shopName);
  const [siteHeadlineEn, setSiteHeadlineEn] = useState(config.headlineEn);
  const [siteHeadlineTa, setSiteHeadlineTa] = useState(config.headlineTa);
  const [siteSubheadlineEn, setSiteSubheadlineEn] = useState(config.subheadlineEn);
  const [siteSubheadlineTa, setSiteSubheadlineTa] = useState(config.subheadlineTa);
  const [siteAboutEn, setSiteAboutEn] = useState(config.aboutUsEn);
  const [siteAboutTa, setSiteAboutTa] = useState(config.aboutUsTa);
  const [sitePhone, setSitePhone] = useState(config.phone);
  const [siteWhatsapp, setSiteWhatsapp] = useState(config.whatsappNumber);
  const [siteWhatsappInput, setSiteWhatsappInput] = useState(config.whatsappNumber);
  const lastConfigWhatsappRef = useRef(config.whatsappNumber);
  const [siteEmail, setSiteEmail] = useState(config.email);
  const [siteAddress, setSiteAddress] = useState(config.address);
  const [siteDistricts, setSiteDistricts] = useState(config.districtsList);
  
  // Ultra future website settings options
  const [siteHeroBadgeEn, setSiteHeroBadgeEn] = useState(config.heroBadgeEn || "🔥 LIT - PREMIUM 3D DIGITAL STORE");
  const [siteHeroBadgeTa, setSiteHeroBadgeTa] = useState(config.heroBadgeTa || "🔥 LIT - அதிநவீன மின் விநியோகத்தகம்");
  const [siteCurrency, setSiteCurrency] = useState(config.currencySymbol || "Rs.");
  const [siteRibbons, setSiteRibbons] = useState(config.enableRialtoRibbons !== false);
  const [siteChatWelcomeEn, setSiteChatWelcomeEn] = useState(config.customSupportMsgEn || "Hello! Welcome to LIT customer support. How can we assist you today? Feel free to ask about custom 3D gift boxes, products, or delivery rates.");
  const [siteChatWelcomeTa, setSiteChatWelcomeTa] = useState(config.customSupportMsgTa || "வணக்கம்! LIT வாடிக்கையாளர் உதவிக்கு வரவேற்கிறோம். நாங்கள் உங்களுக்கு எவ்வாறு உதவலாம்? தயாரிப்புகள், டெலிவரி அல்லது 3D பரிசுப் பெட்டிகள் பற்றி கேட்கலாம்.");
  const [siteWrappingFee, setSiteWrappingFee] = useState(config.wrappingFee !== undefined ? config.wrappingFee : 250);

  // Rotating Advertising messages state management fields
  const [sitePromoNotes, setSitePromoNotes] = useState<{ en: string; ta: string }[]>(
    config.promoNotes || []
  );
  const [newPromoEn, setNewPromoEn] = useState("");
  const [newPromoTa, setNewPromoTa] = useState("");

  // Manage Order Selection Filter
  const [orderFilter, setOrderFilter] = useState<"All" | "Pending" | "Packing" | "Shipped" | "Delivered" | "Cancelled">("All");

  // Dynamic District creation and deletion states
  const [newDistrictEn, setNewDistrictEn] = useState("");
  const [newDistrictTa, setNewDistrictTa] = useState("");
  const [newDistrictCharge, setNewDistrictCharge] = useState<number>(350);

  // Non-blocking custom alert/confirm state variables to bypass sandboxing restrictions in iframe preview
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{ message: string; onConfirm: () => void } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ message, type });
  };

  const triggerConfirm = (message: string, onConfirmAction: () => void) => {
    setConfirmDialog({
      message,
      onConfirm: () => {
        onConfirmAction();
        setConfirmDialog(null);
      }
    });
  };

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Synchronize internal states if the config prop updates from parent
  useEffect(() => {
    if (config) {
      setSiteName(config.shopName);
      setSiteHeadlineEn(config.headlineEn);
      setSiteHeadlineTa(config.headlineTa);
      setSiteSubheadlineEn(config.subheadlineEn);
      setSiteSubheadlineTa(config.subheadlineTa);
      setSiteAboutEn(config.aboutUsEn);
      setSiteAboutTa(config.aboutUsTa);
      setSitePhone(config.phone);
      
      // Update local states only when config.whatsappNumber changes from the last known value
      if (config.whatsappNumber !== lastConfigWhatsappRef.current) {
        setSiteWhatsapp(config.whatsappNumber);
        setSiteWhatsappInput(config.whatsappNumber);
        lastConfigWhatsappRef.current = config.whatsappNumber;
      }

      setSiteEmail(config.email);
      setSiteAddress(config.address);
      setSiteDistricts(config.districtsList || []);
      setSiteHeroBadgeEn(config.heroBadgeEn || "🔥 LIT - PREMIUM 3D DIGITAL STORE");
      setSiteHeroBadgeTa(config.heroBadgeTa || "🔥 LIT - அதிநவீன மின் விநியோகத்தகம்");
      setSiteCurrency(config.currencySymbol || "Rs.");
      setSiteRibbons(config.enableRialtoRibbons !== false);
      setSiteChatWelcomeEn(config.customSupportMsgEn || "Hello! Welcome to LIT customer support. How can we assist you today? Feel free to ask about custom 3D gift boxes, products, or delivery rates.");
      setSiteChatWelcomeTa(config.customSupportMsgTa || "வணக்கம்! LIT வாடிக்கையாளர் உதவிக்கு வரவேற்கிறோம். நாங்கள் உங்களுக்கு எவ்வாறு உதவலாம்? தயாரிப்புகள், டெலிவரி அல்லது 3D பரிசுப் பெட்டிகள் பற்றி கேட்கலாம்.");
      setSiteWrappingFee(config.wrappingFee !== undefined ? config.wrappingFee : 250);
      setSitePromoNotes(config.promoNotes || []);
    }
  }, [config]);

  // Debounce handler to update siteWhatsapp state when typing pauses
  useEffect(() => {
    const handler = setTimeout(() => {
      setSiteWhatsapp(siteWhatsappInput);
    }, 600); // 600ms debounce
    return () => clearTimeout(handler);
  }, [siteWhatsappInput]);

  const isTa = lang === "ta";

  // Login handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === "LaksSukir@123") {
      setIsAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError(isTa ? "தவறான கடவுச்சொல்! மீண்டும் முயற்சிக்கவும்." : "Invalid credentials! Please try again.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasswordInput("");
  };

  // --- Products CRUD implementation ---
  const startNewProduct = () => {
    setEditingProduct(null);
    setProdCategory("dresses");
    setProdSubcategory("male");
    setProdNameEn("");
    setProdNameTa("");
    setProdPrice(1000);
    setProdDescEn("");
    setProdDescTa("");
    setProdSizes(["M", "L", "XL"]);
    setProdColors([
      { name: "Pink / இளஞ்சிவப்பு", hex: "#f472b6" },
      { name: "Deep Red / சிவப்பு", hex: "#db2777" },
      { name: "Midnight Black / கருப்பு", hex: "#18181b" },
    ]);
    setShowProductForm(true);
  };

  const startEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProdCategory(p.category);
    setProdSubcategory(p.subcategory || "");
    setProdNameEn(p.nameEn);
    setProdNameTa(p.nameTa);
    setProdPrice(p.price);
    setProdDescEn(p.descriptionEn);
    setProdDescTa(p.descriptionTa);
    setProdSizes(p.sizes || []);
    setProdColors(p.colors);
    setShowProductForm(true);
  };

  const handleAddColor = () => {
    if (!newColorName.trim()) return;
    setProdColors([...prodColors, { name: newColorName, hex: newColorHex }]);
    setNewColorName("");
  };

  const handleRemoveColor = (idx: number) => {
    setProdColors(prodColors.filter((_, i) => i !== idx));
  };

  // High-performance client-side image compression down of arbitrary images (max 800px, 0.75 JPEG)
  // This drastically shrinks base64 storage footprints and avoids browser local/IndexedDB size limits
  const compressAndOptimizeImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(event.target?.result as string);
            return;
          }
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);

          // Standardize quality representation to modern lightweight formats
          const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.75);
          resolve(compressedDataUrl);
        };
        img.onerror = (err) => reject(err);
        img.src = event.target?.result as string;
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  // Upgraded Image Upload supports direct File inputs from drag-and-drop or standard ChangeEvent handlers
  const handleImageUpload = async (input: React.ChangeEvent<HTMLInputElement> | File, colorIdx: number) => {
    let file: File | undefined;
    if (input instanceof File) {
      file = input;
    } else {
      file = input.target.files?.[0];
    }
    
    if (!file) return;

    try {
      setCompressingIdx(colorIdx);
      const optimizedBase64 = await compressAndOptimizeImage(file);
      const updated = [...prodColors];
      updated[colorIdx] = {
        ...updated[colorIdx],
        imageBase64: optimizedBase64,
      };
      setProdColors(updated);
    } catch (err) {
      console.error("Error optimizing image asset:", err);
      showToast("Failed to process and compress image. Please try a different photo.", "error");
    } finally {
      setCompressingIdx(null);
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodNameEn.trim() || !prodNameTa.trim() || prodPrice <= 0) {
      showToast("Please fill name and correct pricing", "error");
      return;
    }

    const savedProduct: Product = {
      id: editingProduct ? editingProduct.id : `PROD-${Date.now().toString(36).toUpperCase()}`,
      nameEn: prodNameEn,
      nameTa: prodNameTa,
      category: prodCategory,
      subcategory: prodCategory === "dresses" ? (prodSubcategory as any) : undefined,
      price: prodPrice,
      descriptionEn: prodDescEn,
      descriptionTa: prodDescTa,
      sizes: prodCategory === "dresses" ? prodSizes : undefined,
      colors: prodColors,
      rating: editingProduct ? editingProduct.rating : 5,
      reviews: editingProduct ? editingProduct.reviews : [],
      featured: editingProduct ? editingProduct.featured : true,
    };

    let updatedProducts: Product[];
    if (editingProduct) {
      updatedProducts = products.map((p) => (p.id === editingProduct.id ? savedProduct : p));
    } else {
      updatedProducts = [savedProduct, ...products];
    }

    onUpdateProducts(updatedProducts);
    setShowProductForm(false);
    setEditingProduct(null);
    showToast(isTa ? "பொருள் வெற்றிகரமாக சேமிக்கப்பட்டது!" : "Product saved successfully!", "success");
  };

  const handleDeleteProduct = (id: string) => {
    triggerConfirm(
      isTa ? "இந்தப் பொருளை நிச்சயமாக நீக்க வேண்டுமா?" : "Are you sure you want to delete this product?",
      () => {
        onUpdateProducts(products.filter((p) => p.id !== id));
        showToast(isTa ? "தயாரிப்பு வெற்றிகரமாக நீக்கப்பட்டது!" : "Product deleted successfully!", "success");
      }
    );
  };

  // Toggle Size selection block helper
  const handleToggleSize = (sz: string) => {
    if (prodSizes.includes(sz)) {
      setProdSizes(prodSizes.filter((s) => s !== sz));
    } else {
      setProdSizes([...prodSizes, sz]);
    }
  };

  // --- Orders Management CRUD ---
  const handleUpdateOrderStatus = (orderId: string, status: Order["status"]) => {
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        return { ...o, status };
      }
      return o;
    });
    onUpdateOrders(updated);
  };

  const handleDeleteOrder = (orderId: string) => {
    triggerConfirm(
      isTa ? "இந்த ஆர்டரை நீக்க வேண்டுமா?" : "Delete this order file permanently?",
      () => {
        const updated = orders.filter((o) => o.id !== orderId);
        onUpdateOrders(updated);
        showToast(isTa ? "ஆர்டர் வெற்றிகரமாக நீக்கப்பட்டது!" : "Order deleted successfully!", "success");
      }
    );
  };

  // --- Website Config CRUD settings ---
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Immediately save current input state, syncing trackers
    setSiteWhatsapp(siteWhatsappInput);
    lastConfigWhatsappRef.current = siteWhatsappInput;

    const updatedConfig: WebsiteConfig = {
      shopName: siteName,
      headlineEn: siteHeadlineEn,
      headlineTa: siteHeadlineTa,
      subheadlineEn: siteSubheadlineEn,
      subheadlineTa: siteSubheadlineTa,
      aboutUsEn: siteAboutEn,
      aboutUsTa: siteAboutTa,
      phone: sitePhone,
      whatsappNumber: siteWhatsappInput,
      email: siteEmail,
      address: siteAddress,
      districtsList: siteDistricts,
      promoNotes: sitePromoNotes,
      heroBadgeEn: siteHeroBadgeEn,
      heroBadgeTa: siteHeroBadgeTa,
      currencySymbol: siteCurrency,
      enableRialtoRibbons: siteRibbons,
      customSupportMsgEn: siteChatWelcomeEn,
      customSupportMsgTa: siteChatWelcomeTa,
      wrappingFee: siteWrappingFee,
    };
    onUpdateConfig(updatedConfig);
    showToast(isTa ? "இணையத்தள அமைப்புகள் வெற்றிகரமாக சேமிக்கப்பட்டது!" : "Store configuration updated successfully!", "success");
  };

  const handleUpdateDistrictCost = (idx: number, cost: number) => {
    const updated = [...siteDistricts];
    updated[idx] = { ...updated[idx], deliveryCharge: cost };
    setSiteDistricts(updated);
  };

  const handleAddDistrict = () => {
    if (!newDistrictEn.trim() || !newDistrictTa.trim()) {
      showToast(isTa ? "தயவுசெய்து தமிழ் மற்றும் ஆங்கில மாவட்டப் பெயர்களை வழங்கவும்!" : "Please provide both English and Tamil names for the new district!", "info");
      return;
    }
    // Prevent duplicates
    if (siteDistricts.some(d => d.nameEn.toLowerCase() === newDistrictEn.trim().toLowerCase())) {
      showToast(isTa ? "இந்த மாவட்டம் ஏற்கனவே சேர்க்கப்பட்டுள்ளது!" : "This district is already listed!", "error");
      return;
    }
    const updated = [
      ...siteDistricts,
      {
        nameEn: newDistrictEn.trim(),
        nameTa: newDistrictTa.trim(),
        deliveryCharge: newDistrictCharge
      }
    ];
    setSiteDistricts(updated);
    setNewDistrictEn("");
    setNewDistrictTa("");
    setNewDistrictCharge(350);
    showToast(isTa ? "புதிய மாவட்டம் வெற்றிகரமாகச் சேர்க்கப்பட்டது!" : "New district added successfully!", "success");
  };

  const handleDeleteDistrict = (idxToDelete: number) => {
    triggerConfirm(
      isTa ? "இந்த விநியோகப் பகுதியை நிச்சயமாக நீக்க வேண்டுமா?" : "Are you sure you want to delete this delivery district?",
      () => {
        const updated = siteDistricts.filter((_, i) => i !== idxToDelete);
        setSiteDistricts(updated);
        showToast(isTa ? "விநியோகப் பகுதி நீக்கப்பட்டது!" : "Delivery district delete completed!", "success");
      }
    );
  };

  // --- Reviews Management ---
  const handleDeleteReview = (prodId: string, revId: string) => {
    triggerConfirm(
      isTa ? "இந்த மதிப்புரையினை நிச்சயமாக நீக்க வேண்டுமா?" : "Are you sure you want to delete this review?",
      () => {
        const updated = products.map((p) => {
          if (p.id === prodId) {
            return {
              ...p,
              reviews: p.reviews.filter((r) => r.id !== revId),
            };
          }
          return p;
        });
        onUpdateProducts(updated);
        showToast(isTa ? "மதிப்புரை நீக்கப்பட்டது." : "Comment deleted successfully.", "success");
      }
    );
  };

  // Auto Calculations for business summary cards
  const totalRevenueEver = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const pendingOrdersCount = orders.filter((o) => o.status === "Pending").length;

  const currentFilteredOrders = orders.filter((o) => {
    if (orderFilter === "All") return true;
    return o.status === orderFilter;
  });

  // Security Login Screen Render
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white font-sans flex items-center justify-center p-4">
        <div className="bg-white border border-gray-200 shadow-2xl rounded-3xl w-full max-w-md p-8 relative animate-in zoom-in-95 duration-200">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black border border-neutral-800 text-pink-400 p-4 rounded-2xl shadow-xl">
            <Lock className="w-6 h-6 animate-pulse" />
          </div>

          <div className="text-center mt-6">
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-950 uppercase border-b border-rose-100 pb-3">
              LIT {isTa ? "நிர்வாகி வாயில்" : "Secure Gate"}
            </h2>
            <p className="text-xs text-neutral-500 mt-2 font-medium">
              {isTa ? "உயர்தர கட்டுப்பாட்டு அறைக்கு உள்நுழைக" : "Enter management console authentication key"}
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label className="text-xs font-bold text-neutral-700 tracking-wider block mb-2 uppercase">
                {isTa ? "நிர்வாகி கடவுச்சொல்" : "Admin Password"}
              </label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={isTa ? "கடவுச்சொல்லை உள்ளிடவும்..." : "Enter admin token code..."}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:border-rose-600 focus:outline-none transition-all font-mono"
                id="admin-password-box"
              />
              {loginError && (
                <p className="text-rose-600 text-xs mt-2 font-semibold">
                  ⚠️ {loginError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-black hover:bg-neutral-900 border border-neutral-800 text-white rounded-xl py-3.5 text-xs font-extrabold tracking-widest uppercase transition-all shadow-md shadow-pink-100"
              id="admin-login-submit"
            >
              {isTa ? "நம்பகமாக உள்நுழைக" : "Authorize Entry"}
            </button>
          </form>

          {/* Simple helper for testing */}
          <div className="mt-6 p-2 rounded-lg bg-zinc-50 border border-zinc-200 text-center text-[10px] text-zinc-400 font-mono">
            Password: LaksSukir@123
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-neutral-800" id="admin-main-viewport">
      
      {/* Admin Dashboard header */}
      <div className="bg-black text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-pink-505 flex items-center justify-center font-black text-lg text-white tracking-widest shadow-inner">
            LIT
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-widest flex items-center gap-1.5">
              <span>CONTROLLER PANEL</span>
              <span className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" />
            </h2>
            <p className="text-[10px] text-zinc-400 font-medium">Bilingual Secure Workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleLogout}
            className="px-4 py-2 bg-zinc-900 border border-zinc-850 hover:bg-rose-950 hover:border-rose-900 hover:text-red-400 text-zinc-300 rounded-lg text-xs font-extrabold transition-all"
            id="admin-logout-trigger"
          >
            {isTa ? "வெளியேறு" : "Logout Portal"}
          </button>
        </div>
      </div>

      {/* Admin Panel Nav tabs */}
      <div className="bg-zinc-50 border-b border-zinc-200/80 px-6 flex overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`px-5 py-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === "dashboard"
              ? "border-rose-600 text-rose-600 font-extrabold"
              : "border-transparent text-zinc-500 hover:text-zinc-900"
          }`}
          id="tab-dashboard"
        >
          <LayoutDashboard className="w-4 h-4" />
          {isTa ? "முகப்பு பலகை" : "Dashboard Overview"}
        </button>
        <button
          onClick={() => setActiveTab("products")}
          className={`px-5 py-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === "products"
              ? "border-rose-600 text-rose-600 font-extrabold"
              : "border-transparent text-zinc-500 hover:text-zinc-900"
          }`}
          id="tab-products"
        >
          <ShoppingBag className="w-4 h-4" />
          {isTa ? "தயாரிப்புகள்" : "Product Catalog"}
        </button>
        <button
          onClick={() => setActiveTab("orders")}
          className={`px-5 py-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === "orders"
              ? "border-rose-600 text-rose-600 font-extrabold"
              : "border-transparent text-zinc-500 hover:text-zinc-900"
          }`}
          id="tab-orders"
        >
          <ListOrdered className="w-4 h-4" />
          {isTa ? "ஆர்டர்கள்" : "Incoming Orders"}
          {pendingOrdersCount > 0 && (
            <span className="bg-rose-600 text-white rounded-full px-1.5 py-0.5 text-[9px] font-bold">
              {pendingOrdersCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={`px-5 py-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === "settings"
              ? "border-rose-600 text-rose-600 font-extrabold"
              : "border-transparent text-zinc-500 hover:text-zinc-900"
          }`}
          id="tab-settings"
        >
          <Settings className="w-4 h-4" />
          {isTa ? "இணையத்தள அமைப்புகள்" : "General Settings"}
        </button>
        <button
          onClick={() => setActiveTab("reviews")}
          className={`px-5 py-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === "reviews"
              ? "border-rose-600 text-rose-600 font-extrabold"
              : "border-transparent text-zinc-500 hover:text-zinc-900"
          }`}
          id="tab-reviews"
        >
          <MessageSquare className="w-4 h-4" />
          {isTa ? "வாடிக்கையாளர் கருத்துக்கள்" : "Review Moderation"}
        </button>
      </div>

      {/* Main Admin tab viewport */}
      <div className="p-6 max-w-7xl mx-auto">
        
        {/* --- TAB: OVERVIEW DASHBOARD --- */}
        {activeTab === "dashboard" && (
          <div className="space-y-6" id="view-admin-dashboard">
            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] text-zinc-400 font-extrabold tracking-widest uppercase block">{isTa ? "மொத்த விற்பனை வருவாய்" : "Grand Gross Sales"}</span>
                <span className="text-2xl font-black text-black mt-2 block font-mono">Rs. {totalRevenueEver.toLocaleString()}</span>
                <p className="text-[10px] text-emerald-600 font-bold mt-1">✓ Non-cancelled orders sum</p>
              </div>

              <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] text-zinc-400 font-extrabold tracking-widest uppercase block">{isTa ? "பெண்டிங் ஆர்டர்கள்" : "Pending Log"}</span>
                <span className="text-2xl font-black text-rose-600 mt-2 block font-mono">{pendingOrdersCount}</span>
                <p className="text-[10px] text-zinc-400 font-medium mt-1">Requires immediate packing</p>
              </div>

              <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] text-zinc-400 font-extrabold tracking-widest uppercase block">{isTa ? "மொத்த தயாரிப்புகள்" : "Product SKU Count"}</span>
                <span className="text-2xl font-black text-neutral-900 mt-2 block font-mono">{products.length}</span>
                <p className="text-[10px] text-zinc-400 font-medium mt-1">Listed inventory</p>
              </div>

              <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] text-zinc-400 font-extrabold tracking-widest uppercase block">{isTa ? "வாடிக்கையாளர் ஆர்டர்கள்" : "Total Orders Recorded"}</span>
                <span className="text-2xl font-black text-zinc-900 mt-2 block font-mono">{orders.length}</span>
                <p className="text-[10px] text-zinc-400 font-medium mt-1">Through Local Browser database</p>
              </div>
            </div>

            {/* Quick Action links */}
            <div className="bg-rose-50/50 border border-rose-100 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-rose-950 uppercase tracking-wide">
                  {isTa ? "விரைவாக புதிய தயாரிப்பை சேர்க்க வேண்டுமா?" : "Ready to launch a new collection?"}
                </h3>
                <p className="text-xs text-rose-800 mt-1">
                  {isTa ? "ஆடைகள், அழகு சாதனங்கள் அல்லது இயற்கை உணவுகளை உடனடியாக பதிவேற்றவும்." : "Upload descriptions in both Tamil and English, sizes, and specific color-images."}
                </p>
              </div>
              <button
                onClick={startNewProduct}
                className="px-5 py-3 bg-black hover:bg-neutral-950 text-white rounded-xl text-xs font-extrabold tracking-widest uppercase transition-all flex items-center gap-2 shrink-0 shadow-md"
                id="quick-add-product"
              >
                <Plus className="w-4 h-4 text-pink-400" />
                {isTa ? "புதிய தயாரிப்பை சேர்க்க" : "Add New SKU"}
              </button>
            </div>
          </div>
        )}

        {/* --- TAB: PRODUCTS (CRUD & VARIANT UPLOADS) --- */}
        {activeTab === "products" && (
          <div className="space-y-6" id="view-admin-products">
            {/* Form Drawer (Create / Edit) */}
            {showProductForm && (
              <form 
                onSubmit={handleSaveProduct}
                className="bg-zinc-50 border border-zinc-200 rounded-3xl p-6 space-y-6"
                id="product-crud-form"
              >
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-zinc-900">
                    {editingProduct ? (isTa ? "தயாரிப்பை திருத்துக" : "Edit SKU Details") : (isTa ? "புதிய தயாரிப்பு படிவம்" : "Create New Product")}
                  </h3>
                  <button 
                    type="button" 
                    onClick={() => setShowProductForm(false)}
                    className="p-1 hover:bg-zinc-200 rounded-full text-zinc-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs font-medium">
                  {/* Category selections */}
                  <div>
                    <label className="block mb-1.5 text-zinc-500">{isTa ? "வகைகள்" : "Category"}</label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value as any)}
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 outline-none font-semibold text-zinc-900"
                    >
                      <option value="dresses">{isTa ? "Dresses (உடைகள்)" : "Dresses"}</option>
                      <option value="beauty">{isTa ? "Beauty Products (அழகு சாதன பொருட்கள்)" : "Beauty Products"}</option>
                      <option value="organic">{isTa ? "Organic Foods (இயற்கை போசாக்குணவுகள்)" : "Organic Foods"}</option>
                    </select>
                  </div>

                  {/* Yes, Dress subdivisions */}
                  {prodCategory === "dresses" && (
                    <div>
                      <label className="block mb-1.5 text-zinc-500">{isTa ? "துணை வகை (ஆடைகள் மட்டும்)" : "Subcategory (Dresses only)"}</label>
                      <select
                        value={prodSubcategory}
                        onChange={(e) => setProdSubcategory(e.target.value as any)}
                        className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 outline-none font-semibold text-zinc-900"
                      >
                        <option value="male">{isTa ? "ஆண்கள்" : "Men"}</option>
                        <option value="female">{isTa ? "பெண்கள்" : "Women"}</option>
                        <option value="baby">{isTa ? "குழந்தைகள்" : "Baby & Kids"}</option>
                      </select>
                    </div>
                  )}

                  {/* Name En & Name Ta */}
                  <div>
                    <label className="block mb-1.5 text-zinc-500">{isTa ? "பொருளின் பெயர் (English)" : "Product Name (English)"}</label>
                    <input
                      type="text"
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 outline-none text-zinc-900"
                      value={prodNameEn}
                      onChange={(e) => setProdNameEn(e.target.value)}
                      placeholder="Traditional Silk Saree"
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-1.5 text-zinc-500">{isTa ? "பொருளின் பெயர் (தமிழ்)" : "Product Name (Tamil)"}</label>
                    <input
                      type="text"
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 outline-none text-zinc-900 font-medium"
                      value={prodNameTa}
                      onChange={(e) => setProdNameTa(e.target.value)}
                      placeholder="காஞ்சிபுரம் பட்டுச் சேலை"
                      required
                    />
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block mb-1.5 text-zinc-500">{isTa ? "விலை (Rs.)" : "Price (Rs.)"}</label>
                    <input
                      type="number"
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 outline-none font-serif text-zinc-900"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(Number(e.target.value))}
                      min="1"
                      required
                    />
                  </div>

                  {/* Descriptions English & Tamil */}
                  <div className="md:col-span-2">
                    <label className="block mb-1.5 text-zinc-500">{isTa ? "தயாரிப்பு விபரம் (English)" : "Product Description (English)"}</label>
                    <textarea
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 outline-none text-zinc-900 h-20 resize-none font-sans font-medium"
                      value={prodDescEn}
                      onChange={(e) => setProdDescEn(e.target.value)}
                      placeholder="Woven pure mulberry silk fibers with golden zari designs..."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block mb-1.5 text-zinc-500">{isTa ? "தயாரிப்பு விபரம் (தமிழ்)" : "Product Description (Tamil)"}</label>
                    <textarea
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 outline-none text-zinc-900 h-20 resize-none font-medium"
                      value={prodDescTa}
                      onChange={(e) => setProdDescTa(e.target.value)}
                      placeholder="தனித்துவமான தரம் வாய்ந்த தங்க சரிகைகள் கொண்டு நெய்யப்பட்டது..."
                    />
                  </div>
                </div>

                {/* Optional Dress Sizes parameters */}
                {prodCategory === "dresses" && (
                  <div className="text-xs space-y-2">
                    <label className="block font-bold text-zinc-500 uppercase tracking-widest">{isTa ? "கிடைக்கும் அளவுகள் (Sizes)" : "Available Sizes"}</label>
                    <div className="flex flex-wrap gap-2">
                      {["XS", "S", "M", "L", "XL", "XXL", "Free Size"].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => handleToggleSize(sz)}
                          className={`w-18 py-2 border rounded-xl text-[10.5px] font-bold uppercase transition-all cursor-pointer ${
                            prodSizes.includes(sz)
                              ? "bg-rose-600 border-rose-600 text-white shadow-sm"
                              : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="border-t border-zinc-200 pt-5 space-y-4">
                  <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 bg-zinc-50 p-4 rounded-3xl border border-zinc-200/80">
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-zinc-900 uppercase tracking-widest flex items-center gap-1.5">
                        <span className="text-sm">🎨</span>
                        <span>{isTa ? "வர்ணங்கள் & வண்ணப் படங்கள்" : "Colors & Specific Images"}</span>
                      </h4>
                      <p className="text-[10.5px] text-zinc-400 font-semibold">
                        {isTa 
                          ? "உள்ளூர் வாடிக்கையாளர்களுக்கு கவரக்கூடிய வர்ண பெயர்களை வழங்கி, அவற்றுக்கான புகைப்படங்களை சேர்க்கவும்."
                          : "Upload special high-performance optimized photos for each color model."}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={newColorName}
                        onChange={(e) => setNewColorName(e.target.value)}
                        placeholder="e.g., Silk Red / பட்டு சிவப்பு"
                        className="bg-white border border-zinc-200 focus:border-black text-zinc-900 rounded-xl px-3 py-2 text-xs font-semibold outline-none min-w-[180px]"
                      />
                      <div className="relative">
                        <span
                          className="w-10 h-10 rounded-xl border border-zinc-350 block cursor-pointer shadow-2xs shrink-0"
                          style={{ backgroundColor: newColorHex }}
                        />
                        <input
                          type="color"
                          value={newColorHex}
                          onChange={(e) => setNewColorHex(e.target.value)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddColor}
                        className="px-4 py-2.5 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 transition-transform hover:scale-[1.02] cursor-pointer"
                      >
                        + {isTa ? "நிறத்தை சேர்" : "Add Color"}
                      </button>
                    </div>
                  </div>

                  {/* Elegant click shortcut presets */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] uppercase font-black text-zinc-400 tracking-wider">
                      {isTa ? "வண்ண குறுக்குவழிகள் (Quick presets):" : "Quick Color Presets:"}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { nameEn: "Blush Pink", nameTa: "ரோஸ் நிறம்", hex: "#f472b6" },
                        { nameEn: "Ruby Red", nameTa: "சிவப்பு", hex: "#e11d48" },
                        { nameEn: "Royal Blue", nameTa: "நீலம்", hex: "#2563eb" },
                        { nameEn: "Sand Gold", nameTa: "தங்கம்", hex: "#d97706" },
                        { nameEn: "Emerald Green", nameTa: "பச்சை", hex: "#059669" },
                        { nameEn: "Midnight Black", nameTa: "கருப்பு", hex: "#18181b" },
                        { nameEn: "Velvet Maroon", nameTa: "மெரூன்", hex: "#881337" },
                        { nameEn: "Silk White", nameTa: "வெள்ளை", hex: "#fafafa" },
                      ].map((preset, pIdx) => (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={() => {
                            // Direct injection to prodColors list for friction-free UX
                            const comboName = `${preset.nameEn} / ${preset.nameTa}`;
                            if (prodColors.some(c => c.hex === preset.hex || c.name === comboName)) {
                              return;
                            }
                            setProdColors([...prodColors, { name: comboName, hex: preset.hex }]);
                          }}
                          className="inline-flex items-center gap-1.5 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 hover:border-zinc-300 rounded-lg px-2 py-1 text-[10px] font-bold text-zinc-600 transition-all cursor-pointer"
                        >
                          <span className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0" style={{ backgroundColor: preset.hex }} />
                          <span>{preset.nameEn}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Listed Colors Grid (with interactive live thumbnail view and drag drop area) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="advanced-color-listings-grid">
                    {prodColors.map((col, idx) => (
                      <div 
                        key={idx} 
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverIdx(idx);
                        }}
                        onDragLeave={() => setDragOverIdx(null)}
                        onDrop={async (e) => {
                          e.preventDefault();
                          setDragOverIdx(null);
                          const file = e.dataTransfer.files?.[0];
                          if (file) {
                            await handleImageUpload(file, idx);
                          }
                        }}
                        className={`bg-white p-4 rounded-3xl border transition-all duration-200 flex items-stretch sm:items-center justify-between gap-4 relative shadow-2xs ${
                          dragOverIdx === idx 
                            ? "border-pink-500 bg-pink-50/20 ring-2 ring-pink-400" 
                            : "border-zinc-200/80 hover:border-zinc-300"
                        }`}
                      >
                        {/* Drag feedback indicator */}
                        {dragOverIdx === idx && (
                          <div className="absolute inset-0 bg-pink-500/5 rounded-3xl flex items-center justify-center pointer-events-none z-10">
                            <span className="text-[10px] font-black text-pink-600 bg-white border border-pink-200 px-3 py-1.5 rounded-full uppercase tracking-wider animate-bounce">
                              {isTa ? "படத்தை இங்கே போடவும்!" : "Drop photo here!"}
                            </span>
                          </div>
                        )}
                        
                        {/* Left side: Inline name/hex adjustments */}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="relative shrink-0">
                            <span 
                              className="w-8 h-8 rounded-full border border-black/10 block shadow-2xs shrink-0 cursor-pointer hover:scale-105 transition-transform" 
                              style={{ backgroundColor: col.hex }} 
                            />
                            <input
                              type="color"
                              value={col.hex}
                              onChange={(e) => {
                                const updated = [...prodColors];
                                updated[idx] = { ...updated[idx], hex: e.target.value };
                                setProdColors(updated);
                              }}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              title={isTa ? "நிறத்தை மாற்ற" : "Select Color Hue"}
                            />
                          </div>

                          <div className="space-y-1 w-full min-w-0">
                            <input
                              type="text"
                              value={col.name}
                              onChange={(e) => {
                                const updated = [...prodColors];
                                updated[idx] = { ...updated[idx], name: e.target.value };
                                setProdColors(updated);
                              }}
                              className="text-xs font-bold text-zinc-900 bg-zinc-50 hover:bg-zinc-100/50 focus:bg-white border border-transparent focus:border-zinc-250 rounded-xl px-2 py-1 outline-none w-full font-sans transition-all"
                              placeholder={isTa ? "வர்ணத்தின் பெயர்" : "Color name En / Ta"}
                            />
                            <div className="flex items-center gap-1 pl-1">
                              <span className="text-[9.2px] font-mono font-black text-zinc-400 uppercase">HEX:</span>
                              <input
                                type="text"
                                value={col.hex}
                                onChange={(e) => {
                                  const updated = [...prodColors];
                                  updated[idx] = { ...updated[idx], hex: e.target.value };
                                  setProdColors(updated);
                                }}
                                className="text-[9.5px] font-mono font-bold text-zinc-500 bg-transparent hover:bg-zinc-100/50 rounded-md px-1 py-0.5 outline-none w-20 transition-all border border-transparent focus:border-zinc-200"
                                placeholder="#000000"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Center/Right side: Drag zone, image preview, removal */}
                        <div className="flex items-center gap-3 shrink-0">
                          {/* Image Thumbnail Preview & controls */}
                          <div className="relative">
                            {col.imageBase64 ? (
                              <div className="relative group/thumb w-14 h-14 rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-50 shadow-2xs shrink-0">
                                <img 
                                  src={col.imageBase64} 
                                  alt={col.name} 
                                  className="w-full h-full object-cover transition-transform group-hover/thumb:scale-110" 
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...prodColors];
                                    updated[idx] = { ...updated[idx], imageBase64: undefined };
                                    setProdColors(updated);
                                  }}
                                  className="absolute inset-0 bg-black/60 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center text-white transition-opacity font-bold text-[9px] hover:text-rose-400 cursor-pointer"
                                  title={isTa ? "படத்தை நீக்க" : "Remove photo"}
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <label
                                className={`w-14 h-14 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
                                  compressingIdx === idx
                                    ? "bg-rose-50 border-rose-350"
                                    : "bg-zinc-50 hover:bg-zinc-100 border-zinc-200 hover:border-zinc-300"
                                }`}
                                title={isTa ? "படத்தை பதிவேற்றவும் (Drag & Drop or Click)" : "Drag & Drop or click to upload variant image"}
                              >
                                {compressingIdx === idx ? (
                                  <RefreshCw className="w-4 h-4 text-rose-500 animate-spin" />
                                ) : (
                                  <>
                                    <ImageIcon className="w-4 h-4 text-zinc-400" />
                                    <span className="text-[7.5px] text-zinc-400 mt-1 font-bold">ADD</span>
                                  </>
                                )}
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleImageUpload(e, idx)}
                                  className="hidden"
                                  disabled={compressingIdx === idx}
                                />
                              </label>
                            )}
                          </div>

                          {/* Delete color complete button */}
                          <button
                            type="button"
                            onClick={() => handleRemoveColor(idx)}
                            className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-zinc-100 hover:border-rose-100 transition-colors cursor-pointer shrink-0"
                            title={isTa ? "வர்ணத்தை நீக்குக" : "Delete color variant"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {prodColors.length === 0 && (
                    <p className="text-[10.5px] text-rose-500 font-bold italic animate-pulse">⚠️ {isTa ? "தயவுசெய்து ஒரு வர்ணத்தையாவது சேர்க்கவும்!" : "Please add at least one color variant!"}</p>
                  )}
                </div>

                {/* Crud submission */}
                <div className="border-t border-zinc-200 pt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => { setShowProductForm(false); setEditingProduct(null); }}
                    className="px-4 py-2 border border-zinc-200 text-zinc-700 hover:bg-zinc-150 rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold tracking-widest uppercase transition-all shadow-md shadow-pink-100"
                  >
                    {isTa ? "பொருளை சேமிக்கவும்" : "Commit SKU Save"}
                  </button>
                </div>
              </form>
            )}

            {/* List Table of listed products */}
            <div className="bg-white border border-zinc-205 rounded-3xl overflow-hidden shadow-xs">
              <div className="p-4 bg-zinc-50 border-b border-zinc-205 flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-widest text-zinc-900">
                  {isTa ? "அனைத்து தயாரிப்புகளின் விபரம்" : "Global Listed Products SKU"} ({products.length})
                </h4>
                {!showProductForm && (
                  <button
                    onClick={startNewProduct}
                    className="px-3.5 py-1.5 bg-black hover:bg-neutral-900 border border-neutral-800 text-white rounded-lg text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5 text-pink-400" />
                    {isTa ? "புதிய தயாரிப்பு" : "Add Product"}
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF9F5] border-b border-zinc-200 font-bold text-zinc-700 uppercase tracking-wider">
                    <tr>
                      <th className="p-3.5">{isTa ? "விபரம்" : "SKU details"}</th>
                      <th className="p-3.5">{isTa ? "வகை" : "Category"}</th>
                      <th className="p-3.5">{isTa ? "விலை" : "Price"}</th>
                      <th className="p-3.5">{isTa ? "வர்ணங்கள் / வண்ணப் படம்" : "Colors (Count & Previews)"}</th>
                      <th className="p-3.5 text-right">{isTa ? "நிர்வகி" : "Actions"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-150 text-zinc-800">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-zinc-50/50 transition-colors">
                        <td className="p-3.5">
                          <p className="font-extrabold text-neutral-950 uppercase tracking-wide">
                            {p.nameEn}
                          </p>
                          <p className="text-rose-600 font-semibold mt-0.5">{p.nameTa}</p>
                          <p className="text-[10px] text-zinc-400 mt-1 font-mono">{p.id}</p>
                        </td>
                        <td className="p-3.5">
                          <span className="bg-zinc-100 border border-zinc-200 text-zinc-800 rounded px-2 py-0.5 text-[9.5px] font-bold uppercase">
                            {p.category} {p.subcategory ? `> ${p.subcategory}` : ""}
                          </span>
                        </td>
                        <td className="p-3.5 font-mono font-bold text-black text-sm">
                          Rs. {p.price.toLocaleString()}
                        </td>
                        <td className="p-3.5">
                          <div className="flex flex-wrap gap-1.5 items-center">
                            {p.colors.map((c, i) => (
                              <div 
                                key={i} 
                                className="inline-flex items-center gap-1 bg-zinc-50 border border-zinc-150 rounded-md px-1.5 py-0.5"
                                title={`${c.name} - ${c.imageBase64 ? "Image uploaded" : "No specialized image"}`}
                              >
                                <span 
                                  className="w-3 h-3 rounded-full border border-black/10 shrink-0" 
                                  style={{ backgroundColor: c.hex }} 
                                />
                                {c.imageBase64 ? (
                                  <span className="text-[8.5px] text-pink-600 font-bold uppercase">🌄 PIC</span>
                                ) : (
                                  <span className="text-[8.5px] text-zinc-400 font-bold uppercase">NO image</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => startEditProduct(p)}
                              className="p-1.5 hover:bg-zinc-100 rounded-lg text-zinc-600 border border-zinc-200 hover:text-black hover:border-zinc-400"
                              title="Edit item parameter"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-500 border border-rose-100 hover:text-rose-700 hover:border-rose-300"
                              title="Delete catalog"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB: ORDERS (STATUS HANDLING & DELETION) --- */}
        {activeTab === "orders" && (
          <div className="space-y-6" id="view-admin-orders">
            {/* Filter orders */}
            <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-2 text-xs">
              <span className="text-zinc-500 font-bold uppercase tracking-wider mr-2">{isTa ? "பூர்வாங்க வடிகட்டு:" : "Filter Orders:"}</span>
              {["All", "Pending", "Packing", "Shipped", "Delivered", "Cancelled"].map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderFilter(st as any)}
                  className={`px-3 py-1.5 border rounded-full font-bold uppercase transition-all ${
                    orderFilter === st
                      ? "bg-rose-600 border-rose-600 text-white"
                      : "bg-white border-zinc-200 text-zinc-650 hover:border-zinc-300"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* List orders details */}
            <div className="space-y-5">
              {currentFilteredOrders.map((ord) => (
                <div 
                  key={ord.id} 
                  className="bg-white border border-zinc-200 shadow-sm rounded-3xl overflow-hidden text-xs"
                >
                  {/* Order header row */}
                  <div className="bg-zinc-50 px-5 py-4 border-b border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-zinc-400 uppercase tracking-widest block text-[9px]">ORDER ID CODE</span>
                      <span className="text-sm font-mono font-bold text-black block mt-0.5">#{ord.id}</span>
                      <span className="text-[10px] text-zinc-500 mt-1 block">Date Registered: {new Date(ord.date).toLocaleString()}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold text-zinc-500 mr-2">{isTa ? "நிலை திருத்தம்:" : "Sync Status:"}</span>
                      <select
                        value={ord.status}
                        onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as any)}
                        className={`font-semibold border rounded-lg px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-rose-500 bg-white ${
                          ord.status === "Pending" ? "border-rose-300 text-rose-700" :
                          ord.status === "Packing" ? "border-amber-300 text-amber-700" :
                          ord.status === "Shipped" ? "border-blue-300 text-blue-700" :
                          ord.status === "Delivered" ? "border-emerald-300 text-emerald-700" :
                          "border-zinc-300 text-zinc-500"
                        }`}
                      >
                        <option value="Pending">Pending / காத்திருக்கிறது</option>
                        <option value="Packing">Packing / பொதியிடப்படுகிறது</option>
                        <option value="Shipped">Shipped / அனுப்பப்பட்டுள்ளது</option>
                        <option value="Delivered">Delivered / சேர்க்கப்பட்டது</option>
                        <option value="Cancelled">Cancelled / இரத்து செய்யப்பட்டது</option>
                      </select>

                      <button
                        onClick={() => handleDeleteOrder(ord.id)}
                        className="p-1.5 text-zinc-400 hover:text-rose-600 hover:border-rose-100 rounded-lg border border-transparent hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Customer shipping coordinates */}
                  <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 border-b border-zinc-100 font-medium">
                    <div>
                      <h4 className="text-[10.5px] uppercase font-bold text-zinc-400 tracking-widest mb-2.5">
                        {isTa ? "பார்சல் தபால்துறை முகவரி" : "Recipient Information"}
                      </h4>
                      <div className="space-y-1.5 text-zinc-700 text-xs">
                        <p className="text-black font-extrabold text-sm uppercase">{ord.customerName}</p>
                        <p>📞 Phone: +94 {ord.phone} {ord.altPhone ? ` / Alternate: +94 ${ord.altPhone}` : ""}</p>
                        <div className="bg-zinc-50 p-2.5 rounded-xl border border-zinc-150 font-mono text-[11px] text-zinc-600 leading-relaxed mt-2.5 block">
                          {ord.address}
                        </div>
                        {ord.landmark && <p className="text-zinc-500">📍 Landmark: <span className="text-zinc-700">{ord.landmark}</span></p>}
                        {ord.email && <p className="text-zinc-500">📧 Email: {ord.email}</p>}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-[10.5px] uppercase font-bold text-zinc-400 tracking-widest mb-2.5">
                        {isTa ? "ஆர்டர் விபரங்கள்" : "Shipping breakdown"}
                      </h4>
                      <div className="space-y-2 text-zinc-700">
                        <p>District: <strong className="text-black uppercase">{ord.district}</strong></p>
                        <p>Gift Box Wrapping? <strong className={ord.isGiftBox ? "text-pink-600 uppercase" : "text-zinc-400 uppercase"}>{ord.isGiftBox ? "YES" : "NO"}</strong></p>
                        
                        {ord.isGiftBox && (
                          <div className="bg-pink-50/50 border border-pink-100 p-2.5 rounded-xl text-[11px] space-y-1 mt-2 font-sans text-rose-950">
                            <p><strong>Box Inscribed Name:</strong> "{ord.giftBoxName || "No Name"}"</p>
                            <p><strong>Wish Note:</strong> "{ord.giftBoxNote || "Best wishes"}"</p>
                          </div>
                        )}

                        {ord.customNote && <p className="text-zinc-500 italic">User Notes: "{ord.customNote}"</p>}
                      </div>
                    </div>
                  </div>

                  {/* Order item details log */}
                  <div className="p-4 bg-zinc-50/40">
                    <h5 className="font-extrabold text-zinc-400 text-[9px] uppercase tracking-widest mb-2">Item list SKU</h5>
                    <div className="divide-y divide-zinc-200">
                      {ord.items.map((it) => (
                        <div key={it.id} className="py-2 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-neutral-900">{isTa ? it.productNameTa : it.productNameEn}</span>
                            <span className="text-zinc-400 font-mono text-[10px] ml-2">({it.productId})</span>
                            <div className="text-[10.5px] text-zinc-500 mt-0.5 space-x-2">
                              {it.size && <span className="font-semibold text-zinc-700">Size: {it.size}</span>}
                              <span>Color: {it.color}</span>
                            </div>
                          </div>
                          <div className="text-right text-xs">
                            <p className="font-bold text-zinc-900">Qty: {it.quantity}</p>
                            <p className="font-mono text-zinc-500 text-[11px]">Rs. {it.price.toLocaleString()} ea</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Bill footer final sums */}
                    <div className="border-t border-zinc-200 pt-3 mt-3 flex flex-col items-end gap-1.5 text-[11px]">
                      <p className="text-zinc-500">Items Subtotal: <span>Rs. {ord.subtotal.toLocaleString()}</span></p>
                      <p className="text-zinc-500">Courier Shipping Fee: <span>Rs. {ord.deliveryCharge.toLocaleString()}</span></p>
                      <p className="text-black font-extrabold text-sm border-t border-dashed border-zinc-300 pt-1.5 mt-1.5">
                        Grand Total bill: <span className="font-mono text-rose-600">Rs. {ord.total.toLocaleString()}</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {currentFilteredOrders.length === 0 && (
                <p className="text-center text-zinc-400 italic py-6">No orders match the filtered status.</p>
              )}
            </div>
          </div>
        )}

        {/* --- TAB: GENERAL SETTINGS & SHIPPING CRUD --- */}
        {activeTab === "settings" && (
          <form 
            onSubmit={handleSaveSettings}
            className="space-y-6"
            id="view-admin-settings"
          >
            <div className="bg-white border border-zinc-200 shadow-sm rounded-3xl p-5 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-zinc-900">
                  {isTa ? "இணையத்தள பொது விபரங்கள் & அமைப்புகள்" : "Authorized Store Configurations Hub"}
                </h3>
                <p className="text-[10px] text-zinc-500 mt-1">
                  {isTa ? "மாற்றியமைக்கும் சக்தி குறித்த பகுதியில் வகைப்படுத்தப்பட்ட அமைப்புகள்" : "Fully organized & categorized store-wide metadata configuration controls"}
                </p>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black tracking-widest uppercase transition-all shadow-md shadow-rose-100"
              >
                <Save className="w-3.5 h-3.5 inline mr-1.5" />
                {isTa ? "அனைத்தையும் சேமி" : "Save All Configs"}
              </button>
            </div>

            {/* CATEGORY 1: BASIC STORE DETAILS & CONTACTS */}
            <div className="bg-white border border-zinc-200 shadow-sm rounded-3xl p-6 space-y-4">
              <div className="border-b border-zinc-150 pb-2.5 flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
                <h4 className="text-xs font-black uppercase tracking-widest text-zinc-900">
                  {isTa ? "வகை - 01: அடிப்படை விபரங்கள் & தொடர்பு முகவரிகள்" : "Category 01: Store Profile & Contacts"}
                </h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold text-zinc-700">
                <div>
                  <label className="block mb-1 text-zinc-500">Shop Name / பிராண்ட் பெயர்</label>
                  <input
                    type="text"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-1 text-zinc-500">Contact Email / தொடர்பு மின்னஞ்சல்</label>
                  <input
                    type="email"
                    value={siteEmail}
                    onChange={(e) => setSiteEmail(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-zinc-500">Phone Hotline / நேரடிப் பேசி எண்</label>
                  <input
                    type="text"
                    value={sitePhone}
                    onChange={(e) => setSitePhone(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-zinc-500">WhatsApp Link Number / வாட்ஸ்அப் இணைப்பு (Plain, e.g. 94765471361)</label>
                  <input
                    type="text"
                    value={siteWhatsappInput}
                    onChange={(e) => setSiteWhatsappInput(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none font-mono"
                    required
                  />
                </div>
              </div>
            </div>

            {/* CATEGORY 2: HERO BRANDING & COPYWRITE STATEMENTS */}
            <div className="bg-white border border-zinc-200 shadow-sm rounded-3xl p-6 space-y-4">
              <div className="border-b border-zinc-150 pb-2.5 flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
                <h4 className="text-xs font-black uppercase tracking-widest text-zinc-900">
                  {isTa ? "வகை - 02: முகப்பு விளம்பரத் தலைப்பு & வரலாற்றுப் பகுதி" : "Category 02: Branding Headlines & History"}
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold text-zinc-700">
                <div>
                  <label className="block mb-1 text-zinc-500">Homepage Main Headline (English)</label>
                  <input
                    type="text"
                    value={siteHeadlineEn}
                    onChange={(e) => setSiteHeadlineEn(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-zinc-500">Homepage Main Headline (Tamil / தமிழ்)</label>
                  <input
                    type="text"
                    value={siteHeadlineTa}
                    onChange={(e) => setSiteHeadlineTa(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-zinc-500">Subheadline (English)</label>
                  <input
                    type="text"
                    value={siteSubheadlineEn}
                    onChange={(e) => setSiteSubheadlineEn(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-zinc-500">Subheadline (Tamil / தமிழ்)</label>
                  <input
                    type="text"
                    value={siteSubheadlineTa}
                    onChange={(e) => setSiteSubheadlineTa(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-1 text-zinc-500">About Us Store Narrative (English)</label>
                  <textarea
                    value={siteAboutEn}
                    onChange={(e) => setSiteAboutEn(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none h-16 resize-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block mb-1 text-zinc-500">About Us Store Narrative (Tamil / தமிழ்)</label>
                  <textarea
                    value={siteAboutTa}
                    onChange={(e) => setSiteAboutTa(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none h-16 shrink-0 font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-1 text-zinc-500">Listed Store Physical Address / கடை முகவரி</label>
                  <input
                    type="text"
                    value={siteAddress}
                    onChange={(e) => setSiteAddress(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* CATEGORY 3: ROTATING ANNOUNCEMENT NOTES MANAGEMENT */}
            <div className="bg-white border border-zinc-200 shadow-sm rounded-3xl p-6 space-y-4">
              <div className="border-b border-zinc-150 pb-2.5 flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
                <h4 className="text-xs font-black uppercase tracking-widest text-zinc-900">
                  {isTa ? "வகை - 03: சுழிலும் விளம்பரக் குறிப்புகள் மேலாண்மை" : "Category 03: Announcement Banner Ticker Manager"}
                </h4>
              </div>

              <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-4 md:p-5 space-y-4">
                <div className="border-b border-zinc-200 pb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-rose-600">{isTa ? "செயலில் உள்ள விளம்பரங்கள்" : "Currently Active Screen Slides"}</span>
                  <h5 className="text-xs font-black text-zinc-900 mt-1">
                    {isTa ? "அறிவிப்புகளின் தொகுப்பு" : "Manage Announcement Slides & Sliders"}
                  </h5>
                </div>

                <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                  {sitePromoNotes.map((note, idx) => (
                    <div 
                      key={idx} 
                      className="bg-white p-3.5 rounded-2xl border border-zinc-250/80 flex items-center justify-between gap-3 text-xs shadow-2xs"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <div>
                          <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider block">Slide Text (English)</span>
                          <input
                            type="text"
                            value={note.en}
                            onChange={(e) => {
                              const updated = [...sitePromoNotes];
                              updated[idx] = { ...updated[idx], en: e.target.value };
                              setSitePromoNotes(updated);
                            }}
                            className="font-semibold text-zinc-900 bg-transparent border-b border-zinc-150 focus:border-rose-400 outline-none w-full py-1"
                            placeholder="English Slide Text"
                          />
                        </div>
                        <div>
                          <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider block">Slide Text (Tamil)</span>
                          <input
                            type="text"
                            value={note.ta}
                            onChange={(e) => {
                              const updated = [...sitePromoNotes];
                              updated[idx] = { ...updated[idx], ta: e.target.value };
                              setSitePromoNotes(updated);
                            }}
                            className="text-rose-600 font-bold bg-transparent border-b border-zinc-150 focus:border-rose-400 outline-none w-full py-1 font-sans"
                            placeholder="தமிழ் விளம்பர உரை"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = sitePromoNotes.filter((_, i) => i !== idx);
                          setSitePromoNotes(updated);
                        }}
                        className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 border border-zinc-100 hover:border-rose-150 rounded-xl transition-colors cursor-pointer shrink-0"
                        title={isTa ? "விளம்பரத்தை நீக்குக" : "Delete slide scroll note"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {sitePromoNotes.length === 0 && (
                    <p className="text-[11px] text-zinc-400 italic font-bold">⚠️ {isTa ? "சுழலும் விளம்பரக் குறிப்புகளும் இல்லை!" : "No announcement slides currently active."}</p>
                  )}
                </div>

                <div className="bg-white p-4 rounded-xl space-y-3.5 border border-zinc-200 shadow-2xs">
                  <p className="text-[10px] font-black uppercase text-zinc-900">{isTa ? "புதிய விளம்பரக் குறிப்பு சேர்க்க" : "Register New Promotion Announcement Slide"}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-semibold">
                    <div>
                      <span className="block mb-1 text-[10px] text-zinc-400 uppercase font-bold">Slide Text (English)</span>
                      <input
                        type="text"
                        placeholder={isTa ? "ஆங்கிலத்தில் விளம்பர உரை..." : "Announcement in English..."}
                        value={newPromoEn}
                        onChange={(e) => setNewPromoEn(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 focus:border-rose-500 rounded-xl px-3 py-2 outline-none font-medium text-zinc-900 transition-all"
                      />
                    </div>
                    <div>
                      <span className="block mb-1 text-[10px] text-zinc-400 uppercase font-bold">Slide Text (Tamil)</span>
                      <input
                        type="text"
                        placeholder={isTa ? "தமிழில் விளம்பர உரை..." : "Announcement in Tamil / தமிழ்..."}
                        value={newPromoTa}
                        onChange={(e) => setNewPromoTa(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 focus:border-rose-500 rounded-xl px-3 py-2 outline-none font-medium text-zinc-900 transition-all font-sans"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (!newPromoEn.trim() || !newPromoTa.trim()) {
                          showToast(isTa ? "தயவுசெய்து தமிழ் மற்றும் ஆங்கிலம் இரண்டிலும் உரையினை உள்ளிடவும்!" : "Please write the ticker in both Tamil and English before adding!", "info");
                          return;
                        }
                        setSitePromoNotes([...sitePromoNotes, { en: newPromoEn.trim(), ta: newPromoTa.trim() }]);
                        setNewPromoEn("");
                        setNewPromoTa("");
                        showToast(isTa ? "விளம்பரக் குறிப்பு சேர்க்கப்பட்டது!" : "Slide note registered successfully!", "success");
                      }}
                      className="px-4 py-2.5 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                    >
                      {isTa ? "குறிப்பைச் சேர்" : "Add Note to Slider"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CATEGORY 4: COURIER DELIVERY TARIFF SCHEDULES */}
            <div className="bg-white border border-zinc-200 shadow-sm rounded-3xl p-6 space-y-4">
              <div className="border-b border-zinc-150 pb-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-900">
                    {isTa ? "வகை - 04: மாவட்ட கொரியர் விநியோகக் கட்டணங்கள்" : "Category 04: District Courier Tariffs Schedules"}
                  </h4>
                </div>
                <span className="text-[10px] bg-rose-50 border border-rose-200 text-rose-700 px-3 py-1 rounded-full font-bold uppercase">
                  {siteDistricts.length} {isTa ? "மண்டலங்கள்" : "Districts"}
                </span>
              </div>

              {/* Advanced Interactive Districts Grid with Direct Custom Name and Base Charge Changes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {siteDistricts.map((dist, idx) => (
                  <div 
                    key={idx} 
                    className="bg-zinc-50 border border-zinc-200 p-4 rounded-2xl flex flex-col justify-between gap-3 text-xs font-semibold relative hover:border-zinc-300 hover:bg-zinc-100/30 transition-all"
                  >
                    <div className="space-y-2">
                      <div>
                        <span className="text-[9px] uppercase font-black tracking-wider text-zinc-400">District / English</span>
                        <input
                          type="text"
                          value={dist.nameEn}
                          onChange={(e) => {
                            const updated = [...siteDistricts];
                            updated[idx] = { ...updated[idx], nameEn: e.target.value };
                            setSiteDistricts(updated);
                          }}
                          className="w-full bg-white hover:bg-zinc-100/40 focus:bg-white border border-zinc-200 rounded-lg px-2.5 py-1 text-zinc-900 font-bold outline-none uppercase text-xs"
                        />
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-black tracking-wider text-zinc-400">மாவட்டம் / Tamil</span>
                        <input
                          type="text"
                          value={dist.nameTa}
                          onChange={(e) => {
                            const updated = [...siteDistricts];
                            updated[idx] = { ...updated[idx], nameTa: e.target.value };
                            setSiteDistricts(updated);
                          }}
                          className="w-full bg-white hover:bg-zinc-100/40 focus:bg-white border border-zinc-200 rounded-lg px-2.5 py-1 text-rose-600 font-bold outline-none text-xs"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between border-t border-zinc-200/80 pt-2.5 mt-1">
                      <div className="flex items-center gap-1.5 max-w-[110px]">
                        <span className="text-zinc-400 font-mono text-[10px] font-black">Rs.</span>
                        <input
                          type="number"
                          value={dist.deliveryCharge}
                          onChange={(e) => handleUpdateDistrictCost(idx, Number(e.target.value))}
                          className="w-full bg-white border border-zinc-250 rounded-lg px-2 py-1 text-right text-xs outline-none font-mono font-black text-neutral-900"
                        />
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => handleDeleteDistrict(idx)}
                        className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 border border-zinc-205 hover:border-rose-200 rounded-lg transition-all cursor-pointer block"
                        title={isTa ? "விநியோகப் பகுதியை நீக்கு" : "Delete delivery district"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Live dynamic creation sub-form */}
              <div className="bg-zinc-50/50 p-5 rounded-2xl border border-zinc-200/80 space-y-3.5">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black uppercase text-rose-600 tracking-wider">
                    {isTa ? "புதிய விநியோக மாவட்டத்தை பதிவு செய்ய" : "Register Custom Delivery Location / District"}
                  </span>
                  <p className="text-[11px] text-zinc-500">
                    {isTa ? "புதிய மண்டலம்/மாவட்டத்தின் பெயரை தமிழ் மற்றும் ஆங்கிலத்தில் பதிந்து விநியோகக் கட்டணத்தை நிர்ணயிக்கவும்." : "Add custom regions/districts with special local courier base tariffs."}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-semibold">
                  <div>
                    <span className="block mb-1 text-[10px] text-zinc-400 uppercase font-bold">District Name (English)</span>
                    <input
                      type="text"
                      placeholder="e.g., Trincomalee"
                      value={newDistrictEn}
                      onChange={(e) => setNewDistrictEn(e.target.value)}
                      className="w-full bg-white border border-zinc-205 rounded-xl px-2.5 py-2 outline-none font-medium text-zinc-900 focus:border-rose-500 transition-all font-sans"
                    />
                  </div>
                  <div>
                    <span className="block mb-1 text-[10px] text-zinc-400 uppercase font-bold">District Name (Tamil / தமிழ்)</span>
                    <input
                      type="text"
                      placeholder="எ.கா: திருகோணமலை"
                      value={newDistrictTa}
                      onChange={(e) => setNewDistrictTa(e.target.value)}
                      className="w-full bg-white border border-zinc-205 rounded-xl px-2.5 py-2 outline-none font-bold text-zinc-900 focus:border-rose-500 transition-all"
                    />
                  </div>
                  <div>
                    <span className="block mb-1 text-[10px] text-zinc-400 uppercase font-bold">Courier Base Charge (Rs.)</span>
                    <input
                      type="number"
                      placeholder="350"
                      value={newDistrictCharge}
                      onChange={(e) => setNewDistrictCharge(Number(e.target.value))}
                      className="w-full bg-white border border-zinc-205 rounded-xl px-2.5 py-2 outline-none font-mono font-bold text-zinc-900 focus:border-rose-500 transition-all"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAddDistrict}
                    className="px-4.5 py-2.5 bg-black hover:bg-neutral-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm shrink-0 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-pink-400" />
                    <span>{isTa ? "மண்டலத்தைச் சேர்" : "Add Courier Location"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* CATEGORY 05: ULTRA FUTURE STYLING & GREETINGS CONTROL */}
            <div className="bg-white border border-zinc-200 shadow-sm rounded-3xl p-6 space-y-5">
              <div className="border-b border-zinc-150 pb-2.5 flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-purple-600 animate-pulse" />
                <h4 className="text-xs font-black uppercase tracking-widest text-zinc-900">
                  {isTa ? "வகை - 05: அதிநவீன வடிவமைப்பு & அரட்டை அமைப்புகள்" : "Category 05: Dynamic Theme & Chat Settings"}
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs font-semibold text-zinc-700">
                <div>
                  <label className="block mb-1 text-zinc-500 font-bold">Custom Top Hero Badge Message (English)</label>
                  <input
                    type="text"
                    value={siteHeroBadgeEn}
                    onChange={(e) => setSiteHeroBadgeEn(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none font-semibold text-zinc-900"
                    placeholder="E.g., 🔥 LIT - Premium 3D Digital Store"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-zinc-500 font-bold">Custom Top Hero Badge Message (Tamil / தமிழ்)</label>
                  <input
                    type="text"
                    value={siteHeroBadgeTa}
                    onChange={(e) => setSiteHeroBadgeTa(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none font-bold text-zinc-900"
                    placeholder="உதாரணம்: 🔥 LIT - அதிநவீன மின் விநியோகத்தகம்"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-zinc-500 font-bold">Currency Symbol / பணக் குறியீடு</label>
                  <input
                    type="text"
                    value={siteCurrency}
                    onChange={(e) => setSiteCurrency(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none font-mono font-bold text-zinc-900"
                    placeholder="Rs. or $ or €"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-zinc-500 font-bold">Gift Box Packing/Wrapping Surcharge ({siteCurrency})</label>
                  <input
                    type="number"
                    value={siteWrappingFee}
                    onChange={(e) => setSiteWrappingFee(Number(e.target.value))}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none font-mono font-bold text-zinc-900"
                    placeholder="E.g. 250"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-zinc-500 font-bold">Enable 3D Box Golden Satin Ribbons Overlay</label>
                  <div className="flex items-center gap-2 mt-1.5">
                    <input
                      type="checkbox"
                      checked={siteRibbons}
                      onChange={(e) => setSiteRibbons(e.target.checked)}
                      className="w-4.5 h-4.5 text-rose-600 accent-rose-600 rounded cursor-pointer"
                      id="toggle-ribbons-checkbox"
                    />
                    <label htmlFor="toggle-ribbons-checkbox" className="text-xs text-zinc-600 select-none cursor-pointer font-bold">
                      {isTa ? "3D பெட்டி மூடிகளின் மேல் அலங்கார ரிபன்களைக் காண்பி" : "Render beautiful crossover satin ribbons on customizer box cover"}
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-1 text-zinc-500 font-bold">Custom Live Help Initial Welcome Bot Text (English)</label>
                  <textarea
                    value={siteChatWelcomeEn}
                    onChange={(e) => setSiteChatWelcomeEn(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none h-16 resize-none font-semibold text-zinc-900"
                    placeholder="Welcome greeting in English..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-1 text-zinc-500 font-bold">Custom Live Help Initial Welcome Bot Text (Tamil / தமிழ்)</label>
                  <textarea
                    value={siteChatWelcomeTa}
                    onChange={(e) => setSiteChatWelcomeTa(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none h-16 resize-none font-bold text-zinc-900"
                    placeholder="தனிப்பயன் தமிழ் வரவேற்பு உரை..."
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-zinc-200 shadow-sm rounded-3xl p-5 flex justify-end">
              <button
                type="submit"
                className="px-8 py-3.5 bg-black hover:bg-zinc-900 border border-zinc-800 text-white rounded-xl text-xs font-extrabold tracking-widest uppercase transition-all shadow-md shadow-zinc-100"
              >
                {isTa ? "மாற்றங்களைச் சேமிக்க" : "Save All Categorized Configs"}
              </button>
            </div>
          </form>
        )}

        {/* --- TAB: REVIEW MODERATION --- */}
        {activeTab === "reviews" && (
          <div className="space-y-6" id="view-admin-reviews">
            <div className="bg-white border border-zinc-200 shadow-sm rounded-3xl p-5">
              <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-4 border-b pb-2">
                {isTa ? "வாடிக்கையாளர்களின் கருத்துகள் தணிக்கை" : "Listed Customer Product Reviews & Deletion Gate"}
              </h4>

              <div className="space-y-4">
                {products.flatMap(p => p.reviews.map(r => ({ ...r, product: p }))).map((rev, i) => (
                  <div 
                    key={rev.id || i} 
                    className="bg-zinc-50 hover:bg-zinc-100/50 transition-colors p-4 rounded-2xl border border-zinc-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <p className="text-[10px] text-zinc-400 font-mono uppercase tracking-wide">
                        PRODUCT: {rev.product.nameEn} ({rev.product.nameTa})
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-extrabold text-zinc-950 uppercase">{rev.reviewerName}</span>
                        <div className="flex text-amber-500 font-bold">
                          {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}
                        </div>
                        <span className="text-[10px] text-zinc-400 font-mono">({rev.date})</span>
                      </div>
                      <p className="font-medium text-zinc-700 italic mt-1 bg-white px-2 py-1.5 border border-zinc-150 rounded-lg">
                        "{rev.comment}"
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.product.id, rev.id)}
                      className="px-4 py-2 bg-zinc-100 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 text-zinc-650 rounded-xl transition-all border border-zinc-200 flex items-center justify-center gap-1.5 max-w-xs font-bold font-mono self-end sm:self-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isTa ? "நீக்கு" : "Delete"}</span>
                    </button>
                  </div>
                ))}

                {products.flatMap(p => p.reviews).length === 0 && (
                  <p className="text-center text-zinc-400 italic py-6">No customer reviews have been written yet.</p>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Custom Toast Notifications overlay portal */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-[600] max-w-sm w-full sm:w-auto animate-in fade-in slide-in-from-bottom duration-300">
          <div className={`p-4 rounded-2xl shadow-xl border flex items-center justify-between gap-3 text-xs font-bold leading-relaxed ${
            notification.type === "error" 
              ? "bg-rose-50 border-rose-200 text-rose-800" 
              : notification.type === "info"
              ? "bg-amber-50 border-amber-200 text-amber-800"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}>
            <span>{notification.message}</span>
            <button 
              onClick={() => setNotification(null)}
              className="p-1 hover:bg-black/5 rounded-full shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Custom dynamic Confirmation Modal layout portal */}
      {confirmDialog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[550] animate-in fade-in duration-200">
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="space-y-1.5 text-center">
              <h4 className="text-sm font-black uppercase tracking-widest text-zinc-900">
                {isTa ? "பரிசீலனை தேவை" : "Confirmation Required"}
              </h4>
              <p className="text-xs font-semibold text-zinc-500 leading-relaxed">
                {confirmDialog.message}
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                {isTa ? "இல்லை" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold uppercase tracking-widest transition-colors cursor-pointer shadow-md shadow-rose-100"
              >
                {isTa ? "ஆம்" : "Yes, Proceed"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

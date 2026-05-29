import React, { useState, useEffect } from "react";
import { 
  Product, Order, WebsiteConfig, Language, OrderItem, ColorVariant, Review,
  TAMIL_TRANSLATIONS, ENGLISH_TRANSLATIONS 
} from "./types";
import { motion, AnimatePresence } from "motion/react";

// Import custom written modular components
import ShopView from "./components/ShopView";
import GiftBoxCustomizer from "./components/GiftBoxCustomizer";
import AdminPanel from "./components/AdminPanel";
import HistoryLog from "./components/HistoryLog";
import InvoiceView from "./components/InvoiceView";
import CustomerChat from "./components/CustomerChat";

// Import Lucide standard system icons
import { 
  ShoppingBag, Gift, Shield, History, Globe, 
  Trash2, ShoppingCart, User, Landmark, MapPin, 
  MessageSquare, FileText, Check, Phone, ArrowLeft, Heart, X, Menu
} from "lucide-react";

// Premium Text Reveal Animation Component
function FadeUpText({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <motion.span 
      className={`inline-block ${className}`}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.05,
          }
        }
      }}
    >
      {words.map((word, index) => (
        <motion.span
          key={index}
          className="inline-block mr-[0.2em] last:mr-0"
          variants={{
            hidden: { opacity: 0, y: 15, filter: "blur(2px)" },
            visible: { opacity: 1, y: 0, filter: "none", transition: { duration: 0.45, ease: "easeOut" } }
          }}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
}

// Letter Reveal Animation Component for super bold branding
function DecodedBrandingText({ text, className = "" }: { text: string; className?: string }) {
  const chars = Array.from(text);
  return (
    <motion.span 
      className={`inline-block tracking-widest ${className}`}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.02,
          }
        }
      }}
    >
      {chars.map((char, index) => (
        <motion.span
          key={index}
          className="inline-block cursor-default"
          variants={{
            hidden: { opacity: 0, scale: 0.5, y: 8 },
            visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 180, damping: 12 } }
          }}
          whileHover={{ scale: 1.25, color: "#e11d48", transition: { duration: 0.15 } }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.span>
  );
}

export default function App() {
  // 1. Language Toggle. Default language English as requested
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem("lit_language");
    return (saved as Language) || "en";
  });

  // 2. Active Screen flow router state
  const [currentView, setCurrentView] = useState<"home" | "shop" | "customizer" | "history" | "admin" | "checkout">("home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Save language to memory
  useEffect(() => {
    localStorage.setItem("lit_language", lang);
  }, [lang]);

  // 3. Website Configuration state (Seeded with Sri Lankan and Tamil Nadu district courier tariffs)
  const defaultPromoNotes = [
    {
      ta: "🚚 Rs. 10,000க்கு மேல் வாங்கும் ஆர்டர்களுக்கு இலவச ஹோம் டெலிவரி!",
      en: "🚚 Free Home Delivery on all premium orders above Rs. 10,000!"
    },
    {
      ta: "🎁 எங்களின் 3D அன்புப் பெட்டி (Combo Gift Box) மூலம் உங்கள் அன்புக்குரியவர்களுக்குப் பரிசளியுங்கள்!",
      en: "🎁 Pack customized luxury collections into our 3D Gift Box with live previews!"
    },
    {
      ta: "✨ 100% தூய்மையான இயற்கை போசாக்குணவுகள், பாரம்பரிய பட்டு வேட்டி சேலைகள் மற்றும் வனப்புத் தரும் பொருட்கள்!",
      en: "✨ 100% Pure Organic Nutrition, Handcrafted Authentic Silks, & Radiant Beauty Essences!"
    },
    {
      ta: "💬 ஏதேனும் சந்தேகம் உள்ளதா? வாட்ஸ்அப் அல்லது நேரடி சாட் மூலம் உடனடியாக எங்களை அழைக்கவும்!",
      en: "💬 Got questions? Direct chat with us via the live WhatsApp custom help bubble!"
    }
  ];

  const [currentPromoIdx, setCurrentPromoIdx] = useState(0);
  const [promoProgress, setPromoProgress] = useState(0);

  const [config, setConfig] = useState<WebsiteConfig>(() => {
    const saved = localStorage.getItem("lit_config");
    const defaultSrilankaDistricts = [
      { nameEn: "Ampara", nameTa: "அம்பாறை", deliveryCharge: 450 },
      { nameEn: "Anuradhapura", nameTa: "அனுராதபுரம்", deliveryCharge: 420 },
      { nameEn: "Badulla", nameTa: "பதுளை", deliveryCharge: 450 },
      { nameEn: "Batticaloa", nameTa: "மட்டக்களப்பு", deliveryCharge: 400 },
      { nameEn: "Colombo", nameTa: "கொழும்பு", deliveryCharge: 300 },
      { nameEn: "Galle", nameTa: "காலி", deliveryCharge: 400 },
      { nameEn: "Gampaha", nameTa: "கம்பஹா", deliveryCharge: 350 },
      { nameEn: "Hambantota", nameTa: "அம்பாந்தோட்டை", deliveryCharge: 450 },
      { nameEn: "Jaffna", nameTa: "யாழ்ப்பாணம்", deliveryCharge: 400 },
      { nameEn: "Kalutara", nameTa: "களுத்துறை", deliveryCharge: 350 },
      { nameEn: "Kandy", nameTa: "கண்டி", deliveryCharge: 400 },
      { nameEn: "Kegalle", nameTa: "கேகாலை", deliveryCharge: 400 },
      { nameEn: "Kilinochchi", nameTa: "கிளிநொச்சி", deliveryCharge: 420 },
      { nameEn: "Kurunegala", nameTa: "குருநாகல்", deliveryCharge: 400 },
      { nameEn: "Mannar", nameTa: "மன்னார்", deliveryCharge: 450 },
      { nameEn: "Matale", nameTa: "மாத்தளை", deliveryCharge: 410 },
      { nameEn: "Matara", nameTa: "மாத்தறை", deliveryCharge: 400 },
      { nameEn: "Moneragala", nameTa: "மொனராகலை", deliveryCharge: 450 },
      { nameEn: "Mullaitivu", nameTa: "முல்லைத்தீவு", deliveryCharge: 450 },
      { nameEn: "Nuwara Eliya", nameTa: "நுவரெலியா", deliveryCharge: 420 },
      { nameEn: "Polonnaruwa", nameTa: "பொலன்னறுவை", deliveryCharge: 420 },
      { nameEn: "Puttalam", nameTa: "புத்தளம்", deliveryCharge: 420 },
      { nameEn: "Ratnapura", nameTa: "இரத்தினபுரி", deliveryCharge: 400 },
      { nameEn: "Trincomalee", nameTa: "திருகோணமலை", deliveryCharge: 400 },
      { nameEn: "Vavuniya", nameTa: "வவுனியா", deliveryCharge: 410 },
    ];

    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.districtsList || parsed.districtsList.length !== 25) {
        parsed.districtsList = defaultSrilankaDistricts;
      }
      if (!parsed.promoNotes) {
        parsed.promoNotes = defaultPromoNotes;
      }
      // Upgrade placeholder numbers smoothly for existing sessions
      if (parsed.whatsappNumber === "94771234567" || parsed.whatsappNumber === "94765427361") {
        parsed.whatsappNumber = "94765471361";
      }
      if (parsed.phone === "0771234567" || parsed.phone === "0765427361 / 0779272181") {
        parsed.phone = "0765471361 / 0779272181";
      }
      if (!parsed.email || parsed.email === "laks.sukir@lit.com") {
        parsed.email = "kunarasasulaksan@gmail.com";
      }
      return parsed;
    }
    return {
      shopName: "LIT",
      headlineEn: "ULTRA-ADVANCED LUXURY 3D CUSTOM STORE",
      headlineTa: "அதிநவீன ஆடம்பர 3D அன்புப் பெட்டிப் பேரங்காடி",
      subheadlineEn: "Handcrafted Traditional Clothing collections, Organic Superfoods, & Sandalwood Beauty",
      subheadlineTa: "தேர்ந்தெடுக்கப்பட்ட பாரம்பரிய ஆடைகள், இயற்கை போசாக்குணவுகள், மற்றும் சந்தன மேனிப் பொலிவுப் பொருட்கள்",
      aboutUsEn: "LIT is an ultra-modern hybrid retail outlet bridging local premium micro-crafting with state-of-the-art interactive digital experiences. Formed in Jaffna & Sri Lanka, we package tradition inside 3D rotating boxes.",
      aboutUsTa: "LIT என்பது உள்ளூர் கைவினைத் தயாரிப்புகளையும் அதிநவீன 3D டிஜிட்டல் முப்பரிமாண தொழில்நுட்பத்தையும் இணைக்கும் ஒரு பேரங்காடியாகும். யாழ்ப்பாணம் மற்றும் இலங்கைத் பாரம்பரியப் பொருட்கள் இங்கே 3D அன்புப் பெட்டிகள் வடிவில் அழகாகப் பொதியப்பட்டு வழங்கப்படுகிறது.",
      phone: "0765471361 / 0779272181",
      whatsappNumber: "94765471361",
      email: "kunarasasulaksan@gmail.com",
      address: "Traditional Bazaar Road, Jaffna, Sri Lanka",
      districtsList: defaultSrilankaDistricts,
      promoNotes: defaultPromoNotes,
      wrappingFee: 250,
    };
  });

  // Persist config state
  useEffect(() => {
    localStorage.setItem("lit_config", JSON.stringify(config));
  }, [config]);

  // Charging progress bar interval for the announcement banner
  useEffect(() => {
    const activePromos = config.promoNotes || defaultPromoNotes;
    if (activePromos.length === 0) return;

    const interval = setInterval(() => {
      setPromoProgress((prev) => {
        if (prev >= 100) {
          setCurrentPromoIdx((idx) => (idx + 1) % activePromos.length);
          return 0;
        }
        return prev + 1; // 1% charge per 50ms = 5s total duration
      });
    }, 50);

    return () => clearInterval(interval);
  }, [config.promoNotes]);

  // 4. Products list state (Seeded with high standard catalog)
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem("lit_products");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "PROD-SILK-SAREE",
        nameEn: "Kanchipuram Designer Silk Saree",
        nameTa: "காஞ்சிபுரம் பட்டுச் சேலை (Majestic Zari)",
        category: "dresses",
        subcategory: "female",
        price: 4800,
        descriptionEn: "100% pure organic mulberry silk hand-knit in Kanchipuram with traditional golden zari threads and floral borders.",
        descriptionTa: "தூய மல்பெரி பட்டு நூல்கள் கொண்டு காஞ்சிபுரத்தில் பாரம்பரியமாக நெய்யப்பட்ட அலகுமிளிரும் பட்டுச் சேலை. திருமண கொண்டாட்டங்களுக்கு உகந்தது.",
        sizes: ["Free Size / One Size"],
        colors: [
          { name: "Majestic Red / சிவப்பு", hex: "#dc2626" },
          { name: "Crimson Pink / இளஞ்சிவப்பு", hex: "#db2777" },
          { name: "Royal Black / நிலவுக் கறுப்பு", hex: "#18181b" },
        ],
        rating: 4.9,
        reviews: [
          { id: "1", reviewerName: "அகல்யா", rating: 5, comment: "மிகவும் அழகான பட்டுச் சேலை! ஜரிகை வேலைப்பாடுகள் தரமாக உள்ளது.", date: "2026-05-12" },
          { id: "2", reviewerName: "Kamalesh", rating: 4.8, comment: "Authentic silk, very smooth texture and shiny borders inside.", date: "2026-05-24" }
        ],
        featured: true,
      },
      {
        id: "PROD-VESHTI-KITS",
        nameEn: "Classical Silk Veshti & Shirt Combo",
        nameTa: "பாரம்பரிய பட்டு வேட்டி & சட்டைத் தொகுப்பு",
        category: "dresses",
        subcategory: "male",
        price: 2450,
        descriptionEn: "Elegant cream-gold traditional Veshti bordered with heavy silk thread stitching, paired with matchable premium shirt.",
        descriptionTa: "மங்கள விழாக்களுக்கான நேர்த்தியான பட்டு வேட்டி மற்றும் மென்பட்டு முழு நீளச் சட்டைத் தொகுப்பு. தங்கப் பார்டர் கொண்டது.",
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: [
          { name: "Golden Cream / கிரீம்", hex: "#fef3c7" },
          { name: "Pure White / வெண்மை", hex: "#ffffff" },
        ],
        rating: 4.8,
        reviews: [
          { id: "1", reviewerName: "சுரேஷ் குமார்", rating: 5, comment: "வேட்டி சட்டை தரம் அருமை. அளவுகள் சரியாகப் பொருந்துகிறது.", date: "2026-05-18" }
        ],
        featured: true,
      },
      {
        id: "PROD-BABY-PAVADAI",
        nameEn: "Premium Trad Baby Pattu Pavadai",
        nameTa: "குழந்தைகளுக்கான பட்டுப் பாவாடைத் தொகுதி",
        category: "dresses",
        subcategory: "baby",
        price: 1200,
        descriptionEn: "Traditional South Indian dress set for infant baby girl with customized adjustable waist string and heavy lining safety soft layer.",
        descriptionTa: "குழந்தைகளுக்கான மென்மையான பாரம்பரிய கைத்தறி பட்டுப் பாவாடைத் தொகுதி. தோலுக்கு அலர்ஜி ஏற்படுத்தாத தரமான பருத்தி லைனிங் கொண்டது.",
        sizes: ["S", "M", "L"],
        colors: [
          { name: "Bright Pink / பூக்கள் ரோஸ்", hex: "#ec4899" },
          { name: "Saffron Yellow / மஞ்சள்", hex: "#f59e0b" },
        ],
        rating: 4.7,
        reviews: [],
        featured: true,
      },
      {
        id: "PROD-HERBAL-DYE",
        nameEn: "Natural Organic Sandal Hair Dye",
        nameTa: "இயற்கை மூலிகை முடி சாயம்",
        category: "beauty",
        price: 450,
        descriptionEn: "Ammonia-free organic formulation incorporating pure sandal essence, henna leaf juice and Amla concentrates, protecting roots.",
        descriptionTa: "அம்மோனியா கலக்காத 100% இயற்கை முறையில் தயாரிக்கப்பட்ட மூலிகை முடி சாயம். நெல்லிக்காய் மற்றும் சந்தன சாறு கொண்டு கூந்தலுக்கு மினுமினுப்பைத் தரும்.",
        colors: [
          { name: "Natural Black / கருமையான கறுப்பு", hex: "#0c0a09" }
        ],
        rating: 4.6,
        reviews: [
          { id: "1", reviewerName: "சரவணபவன்", rating: 4, comment: "நல்ல வண்ணம் தருகிறது. தலையில் எரிச்சல் எதுவும் ஏற்படவில்லை.", date: "2026-05-20" }
        ],
      },
      {
        id: "PROD-SANDAL-MASK",
        nameEn: "Pure Sandalwood Glow Skin Facepack",
        nameTa: "தூய சந்தன முகப் பொலிவுப் பூச்சு",
        category: "beauty",
        price: 380,
        descriptionEn: "Genuine sandal powder powderized using wooden pestle, effective against acne marks and tanning lines.",
        descriptionTa: "இயற்கையான சந்தன மரங்களை கைகளால் அரைத்துத் தயாரிக்கப்பட்ட மேனிக் காப்புக் கலவை. முகப்பரு மற்றும் கருந்திட்டுக்களை நீக்கி பொலிவைத் தரும்.",
        colors: [
          { name: "Sandal Gold / பொன்னிறச் சந்தனம்", hex: "#fbbf24" }
        ],
        rating: 4.9,
        reviews: [],
      },
      {
        id: "PROD-DESI-GHEE",
        nameEn: "A2 Gir Cow Desi Organic Ghee",
        nameTa: "நாட்டுப்பசு நெய் (A2 Gir Cow)",
        category: "organic",
        price: 850,
        descriptionEn: "Extracted from premium native Gir cows utilizing the traditional clockwise earthen-pot Bilona churn method.",
        descriptionTa: "நாட்டுப்பசுக்களின் பாலில் இருந்து பாரம்பரிய பிலோனா மத்து முறையில் கனிவாக கடையப்பட்ட தூய வாசனை நெய். ஊட்டச்சத்துக்கள் நிறைந்தது.",
        colors: [
          { name: "Golden Amber / நெய் மஞ்சள்", hex: "#fbbf24" }
        ],
        rating: 4.9,
        reviews: [
          { id: "1", reviewerName: "மீரா தேவி", rating: 5, comment: "மணமும் சுவையும் மிகவும் அற்புதம்! வீட்டில் காய்ச்சியது போல உள்ளது.", date: "2026-05-15" }
        ],
      },
      {
        id: "PROD-FOREST-HONEY",
        nameEn: "Wild Forest Organic Honey",
        nameTa: "இயற்கை அடர்காட்டுத் தேன்",
        category: "organic",
        price: 600,
        descriptionEn: "Raw, uncultivated multicharacter wild forest honey extracted directly by tribal communities without external artificial sweeteners added.",
        descriptionTa: "அடர்ந்த காடுகளில் உறைந்துள்ள தேன்கூடுகளில் இருந்து இயற்கை முறையில் சேகரிக்கப்பட்ட தூய தேன். எந்தவொரு இரசாயனங்களும் சேர்க்கப்படவில்லை.",
        colors: [
          { name: "Liquid Bronze / தேன் பிரவுன்", hex: "#b45309" }
        ],
        rating: 4.8,
        reviews: [],
      }
    ];
  });

  // Save products update to client
  useEffect(() => {
    localStorage.setItem("lit_products", JSON.stringify(products));
  }, [products]);

  // 5. Incoming Orders state
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem("lit_orders");
    if (saved) return JSON.parse(saved);
    return [];
  });

  // Save orders to local db
  useEffect(() => {
    localStorage.setItem("lit_orders", JSON.stringify(orders));
  }, [orders]);

  // 6. Global Standard Shopping Cart (Uncluttered)
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // 7. Active Checkout states
  const [isGiftCheckout, setIsGiftCheckout] = useState(false);
  const [giftBoxName, setGiftBoxName] = useState("");
  const [giftBoxNote, setGiftBoxNote] = useState("");
  const [giftBoxBaseColor, setGiftBoxBaseColor] = useState("red");
  const [wrappingFee, setWrappingFee] = useState(0);

  // Checkout Form fields states with Validation triggers
  const [checkName, setCheckName] = useState("");
  const [checkPhone, setCheckPhone] = useState("");
  const [checkDistrict, setCheckDistrict] = useState("");
  const [checkAddress, setCheckAddress] = useState("");
  const [checkAltPhone, setCheckAltPhone] = useState("");
  const [checkLandmark, setCheckLandmark] = useState("");
  const [checkEmail, setCheckEmail] = useState("");
  const [checkNote, setCheckNote] = useState("");
  const [checkoutError, setCheckoutError] = useState("");

  // 8. Generated Active invoice after checkout success
  const [activeInvoice, setActiveInvoice] = useState<Order | null>(null);

  const t = lang === "ta" ? TAMIL_TRANSLATIONS : ENGLISH_TRANSLATIONS;
  const isTa = lang === "ta";

  // Navigation handlers
  const handleNavigate = (view: typeof currentView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Add Item to conventional Cart
  const handleAddToCart = (product: Product, quantity: number, color: ColorVariant, size?: string) => {
    const existing = cart.find(
      (it) => it.productId === product.id && it.color === color.name && it.size === size
    );

    if (existing) {
      setCart(
        cart.map((it) =>
          it.productId === product.id && it.color === color.name && it.size === size
            ? { ...it, quantity: it.quantity + quantity }
            : it
        )
      );
    } else {
      const newItem: OrderItem = {
        id: `ITEM-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        productId: product.id,
        productNameEn: product.nameEn,
        productNameTa: product.nameTa,
        quantity,
        color: color.name,
        colorHex: color.hex,
        size,
        price: product.price,
        category: product.category,
      };
      setCart([...cart, newItem]);
    }
  };

  const handleQuickBuy = (product: Product, quantity: number, color: ColorVariant, size?: string) => {
    const newItem: OrderItem = {
      id: `ITEM-QB-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      productId: product.id,
      productNameEn: product.nameEn,
      productNameTa: product.nameTa,
      quantity,
      color: color.name,
      colorHex: color.hex,
      size,
      price: product.price,
      category: product.category,
      image: color.imageBase64 || undefined,
    };
    setCart([newItem]);
    setIsGiftCheckout(false);
    setWrappingFee(0);
    setIsCartOpen(false);
    handleNavigate("checkout");
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCart(cart.filter((it) => it.id !== itemId));
  };

  const handleUpdateCartQuantity = (itemId: string, qty: number) => {
    if (qty < 1) return;
    setCart(cart.map((it) => (it.id === itemId ? { ...it, quantity: qty } : it)));
  };

  // 3D Custom Box Checkout Direct Trigger
  const handleProceedGiftBoxCheckout = (
    giftItems: { product: Product; quantity: number; color: string; colorHex: string; size?: string; price: number }[],
    boxName: string,
    boxNote: string,
    boxColor: string,
    boxWrappingCharge: number
  ) => {
    // Generate order item interfaces for gift box items
    const formattedItems: OrderItem[] = giftItems.map((item, index) => ({
      id: `GIFT-ITEM-${index}-${Date.now()}`,
      productId: item.product.id,
      productNameEn: item.product.nameEn,
      productNameTa: item.product.nameTa,
      quantity: item.quantity,
      color: item.color,
      colorHex: item.colorHex,
      size: item.size,
      price: item.price,
      category: item.product.category,
    }));

    // Override cart as ONLY this gift box items
    setCart(formattedItems);
    setIsGiftCheckout(true);
    setGiftBoxName(boxName);
    setGiftBoxNote(boxNote);
    setGiftBoxBaseColor(boxColor);
    setWrappingFee(boxWrappingCharge);

    // Pre-fill fields or trigger checkout view routing
    handleNavigate("checkout");
  };

  const startCheckoutNormal = () => {
    if (cart.length === 0) {
      return;
    }
    setIsCartOpen(false);
    setIsGiftCheckout(false);
    setWrappingFee(0);
    setCheckoutError("");
    handleNavigate("checkout");
  };

  // Submit payment form and save Order
  const handleFormSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();

    // Field validation checks (mandatory ones)
    if (!checkName.trim()) {
      setCheckoutError(isTa ? "பெயரை சரிவர உள்ளீடு செய்க!" : "Customer Name is required!");
      return;
    }
    if (!checkPhone.trim() || checkPhone.length < 8) {
      setCheckoutError(isTa ? "சரியான தொலைபேசி எண்ணை உள்ளீடு செய்க!" : "A valid Customer Contact Phone Number is mandatory!");
      return;
    }
    if (!checkDistrict) {
      setCheckoutError(isTa ? "தயவுசெய்து விநியோக மாவட்டத்தைத் தேர்ந்தெடுக்கவும்!" : "Courier district location must be selected!");
      return;
    }
    if (!checkAddress.trim() || checkAddress.length < 6) {
      setCheckoutError(isTa ? "விநியோக முகவரியை சரிவர உள்ளீடு செய்க!" : "Detailed parcel Delivery Address is required!");
      return;
    }
    setCheckoutError("");

    // Auto calculate shipping cost based on selected config district list
    const foundDistrict = config.districtsList.find(
      (d) => d.nameEn.toLowerCase() === checkDistrict.toLowerCase()
    );
    const deliveryFee = foundDistrict ? foundDistrict.deliveryCharge : 250;

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const grandTotal = subtotal + deliveryFee + wrappingFee;

    // Generate unique Order Code: LIT-260528-7C3F
    const randCode = Math.random().toString(36).substring(2, 6).toUpperCase();
    const datePrefix = new Date().toISOString().slice(2, 10).replace(/-/g, "");
    const generatedOrderCode = `LIT-${datePrefix}-${randCode}`;

    const completedOrder: Order = {
      id: generatedOrderCode,
      customerName: checkName.trim(),
      phone: checkPhone.trim(),
      altPhone: checkAltPhone.trim() || undefined,
      district: checkDistrict,
      address: checkAddress.trim(),
      landmark: checkLandmark.trim() || undefined,
      email: checkEmail.trim() || undefined,
      customNote: checkNote.trim() || undefined,
      items: cart,
      isGiftBox: isGiftCheckout,
      giftBoxName: isGiftCheckout ? giftBoxName : undefined,
      giftBoxNote: isGiftCheckout ? giftBoxNote : undefined,
      giftBoxBaseColor: isGiftCheckout ? giftBoxBaseColor : undefined,
      subtotal,
      deliveryCharge: deliveryFee,
      total: grandTotal,
      status: "Pending",
      date: new Date().toISOString(),
    };

    // Save under list representation database state
    const newOrdersList = [completedOrder, ...orders];
    setOrders(newOrdersList);

    // Empty cart and states
    setCart([]);
    setCheckName("");
    setCheckPhone("");
    setCheckAltPhone("");
    setCheckAddress("");
    setCheckLandmark("");
    setCheckEmail("");
    setCheckNote("");
    setCheckoutError("");

    // Trigger Invoice View popup modal
    setActiveInvoice(completedOrder);
    
    // Auto route to home view
    setCurrentView("home");
  };

  // Add review from users
  const handleAddNewReview = (prodId: string, rev: Review) => {
    const updated = products.map((p) => {
      if (p.id === prodId) {
        return {
          ...p,
          reviews: [rev, ...p.reviews],
        };
      }
      return p;
    });
    setProducts(updated);
  };

  // Compute local subtotal for cart indicator
  const cartSubtotal = cart.reduce((acc, it) => acc + it.price * it.quantity, 0);
  const totalCartCount = cart.reduce((acc, it) => acc + it.quantity, 0);

  // Auto calculate checkout form totals live
  const activeDistrictCharge = config.districtsList.find(
    (d) => d.nameEn.toLowerCase() === checkDistrict.toLowerCase()
  )?.deliveryCharge || 0;

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans flex flex-col relative" id="lit-application-shell">
      
      {/* Topmost Interactive Announcement Ticker with charging progress line */}
      <div className="relative bg-zinc-950 text-[11.5px] font-bold text-center py-3 px-8 text-zinc-200 select-none border-b border-zinc-900 overflow-hidden min-h-[42px] flex items-center justify-center print:hidden" id="rotating-advertisement-banner">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
          <span className="w-2 h-2 bg-rose-500 rounded-full animate-ping shrink-0" />
          
          <AnimatePresence mode="wait">
            <motion.span
              key={currentPromoIdx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="text-zinc-200 font-medium tracking-wide flex items-center"
            >
              {lang === "ta" 
                ? (config.promoNotes?.[currentPromoIdx]?.ta || defaultPromoNotes[currentPromoIdx]?.ta)
                : (config.promoNotes?.[currentPromoIdx]?.en || defaultPromoNotes[currentPromoIdx]?.en)
              }
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Dynamic Charging progress bar line */}
        <div 
          className="absolute bottom-0 left-0 h-[2.5px] bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 transition-all duration-75"
          style={{ width: `${promoProgress}%` }}
        />
      </div>

      {/* Main Luxury Header Navigation (Page background White specified) */}
      <header className="bg-white/95 sticky top-0 z-40 border-b border-zinc-150 backdrop-blur-md px-4 py-3 md:py-4 print:hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo Brand "LIT" with Red, Black, and Pink Mix Multi-Design and dynamic reflections */}
          <motion.div 
            onClick={() => handleNavigate("home")} 
            className="flex items-center gap-3.5 cursor-pointer bg-white group select-none"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Round 3D Multi-Design Emblem Medallion in Red, Black, and Pink */}
            <motion.div 
              className="w-11 h-11 rounded-full bg-gradient-to-br from-[#ef4444] via-[#ec4899] to-zinc-950 text-white font-black flex items-center justify-center shadow-[0_5px_15px_rgba(236,72,153,0.35),inset_0_2px_4px_rgba(255,255,255,0.4),inset_0_-2px_4px_rgba(0,0,0,0.5)] border-2 border-[#f43f5e] relative overflow-hidden flex-shrink-0"
              animate={{ 
                rotateY: [0, 180, 360]
              }}
              transition={{ 
                duration: 6, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            >
              {/* Embossed internal circular rim for coin realism */}
              <div className="absolute inset-0.5 rounded-full border border-white/20 pointer-events-none" />
              {/* Radial glint sweep */}
              <motion.div 
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent -skew-x-12 -translate-x-full"
                animate={{ translateX: ["-100%", "200%"] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear", repeatDelay: 1.5 }}
              />
              <span className="text-[13px] font-sans font-black tracking-tighter text-white drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.8)] z-10">LIT</span>
            </motion.div>

            <div className="leading-none pt-1">
              <div className="relative">
                {/* Main Red, Black, and Pink Multi-Design Typography Logo with reflective depth */}
                <h1 className="text-3xl font-black tracking-[0.08em] flex items-center select-none font-display uppercase">
                  {/* L is Red & Black */}
                  <motion.span
                    className="inline-block text-transparent bg-clip-text bg-gradient-to-b from-red-650 via-rose-600 to-zinc-950 filter drop-shadow-[0_1.5px_1.5px_rgba(244,63,94,0.3)]"
                    animate={{ rotateY: [0, 360] }}
                    transition={{
                      duration: 5.5,
                      repeat: Infinity,
                      delay: 0,
                      ease: "easeInOut"
                    }}
                    whileHover={{ scale: 1.25, transition: { duration: 0.15 } }}
                  >
                    L
                  </motion.span>
                  
                  {/* I is custom deep Onyx with neon Pink aura */}
                  <motion.span
                    className="inline-block text-zinc-950 filter drop-shadow-[0_2.5px_4px_rgba(236,72,153,0.7)] mx-0.5"
                    animate={{ rotateY: [0, 360] }}
                    transition={{
                      duration: 5.5,
                      repeat: Infinity,
                      delay: 0.35,
                      ease: "easeInOut"
                    }}
                    whileHover={{ scale: 1.25, transition: { duration: 0.15 } }}
                  >
                    I
                  </motion.span>
                  
                  {/* T is vibrant Pink & Red */}
                  <motion.span
                    className="inline-block text-transparent bg-clip-text bg-gradient-to-b from-pink-500 via-rose-550 to-zinc-900 filter drop-shadow-[0_1.5px_1.5px_rgba(236,72,153,0.3)]"
                    animate={{ rotateY: [0, 360] }}
                    transition={{
                      duration: 5.5,
                      repeat: Infinity,
                      delay: 0.7,
                      ease: "easeInOut"
                    }}
                    whileHover={{ scale: 1.25, transition: { duration: 0.15 } }}
                  >
                    T
                  </motion.span>
                </h1>

                {/* Mirror Reflection ("Ulta" inverted branding logo reflection effect in red, pink & black) */}
                <div className="absolute -bottom-2 left-0 overflow-hidden h-3 w-full select-none pointer-events-none opacity-30 filter blur-[0.5px]">
                  <div className="text-3xl font-black tracking-[0.08em] flex items-center justify-start origin-top transform scale-y-[-0.6] opacity-50 uppercase">
                    <span className="inline-block text-transparent bg-clip-text bg-gradient-to-t from-red-650 via-rose-600 to-zinc-950">L</span>
                    <span className="inline-block text-zinc-950 mx-0.5" style={{ textShadow: "0 -2px 4px rgba(236,72,153,0.7)" }}>I</span>
                    <span className="inline-block text-transparent bg-clip-text bg-gradient-to-t from-pink-550 via-rose-550 to-zinc-900">T</span>
                  </div>
                </div>
              </div>

              <p className="text-[8px] font-mono bg-clip-text text-transparent bg-gradient-to-r from-red-600 via-pink-500 to-zinc-900 tracking-[0.25em] font-extrabold uppercase mt-1 animate-pulse pb-0.5">
                LUXURY STORE
              </p>
            </div>
          </motion.div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-[12px] font-black uppercase tracking-widest text-zinc-600">
            <button 
              onClick={() => handleNavigate("home")} 
              className={`hover:text-rose-600 transition-colors ${currentView === "home" ? "text-rose-600" : ""}`}
              id="nav-link-home"
            >
              {t.navHome}
            </button>
            <button 
              onClick={() => handleNavigate("shop")} 
              className={`hover:text-rose-600 transition-colors ${currentView === "shop" ? "text-rose-600" : ""}`}
              id="nav-link-shop"
            >
              {t.navShop}
            </button>
            <button 
              onClick={() => handleNavigate("customizer")} 
              className={`hover:text-rose-600 transition-colors ${currentView === "customizer" ? "text-rose-600" : ""}`}
              id="nav-link-gift"
            >
              👑 {t.navGiftBox}
            </button>
            <button 
              onClick={() => handleNavigate("history")} 
              className={`hover:text-rose-600 transition-colors ${currentView === "history" ? "text-rose-600" : ""}`}
              id="nav-link-history"
            >
              {t.navHistory}
            </button>
            <button 
              onClick={() => handleNavigate("admin")} 
              className={`hover:text-rose-600 transition-colors ${currentView === "admin" ? "text-rose-600" : ""}`}
              id="nav-link-admin"
            >
              🔐 {t.navAdmin}
            </button>
          </nav>

          {/* Right Accessories (Cart trigger) */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            
            {/* Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(!isCartOpen)}
              className="relative p-2 bg-black hover:bg-neutral-900 border border-neutral-850 text-white rounded-xl shadow-md transition-all scale-100 hover:scale-105"
              id="cart-accessor-btn"
            >
              <ShoppingCart className="w-4.5 h-4.5 text-pink-400" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white font-mono rounded-full w-4.5 h-4.5 flex items-center justify-center text-[9px] font-bold border border-white">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Mobile Nav Hamburger Toggle button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-zinc-800 bg-zinc-50 border border-zinc-200 rounded-xl hover:bg-zinc-100 transition-colors"
              title="Menu"
              id="mobile-hamburger-btn"
            >
              {isMobileMenuOpen ? <X className="w-4.5 h-4.5 text-rose-600" /> : <Menu className="w-4.5 h-4.5" />}
            </button>

          </div>
        </div>
      </header>

      {/* Mobile navigation links sheet drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="lg:hidden bg-white border-b border-zinc-150 overflow-hidden sticky top-[61px] sm:top-[69px] z-30 shadow-md"
            id="mobile-navigation-drawer"
          >
            <div className="px-5 py-4 flex flex-col gap-3 text-xs font-black uppercase tracking-widest text-zinc-600">
              <button 
                onClick={() => { handleNavigate("home"); setIsMobileMenuOpen(false); }} 
                className={`text-left py-2.5 border-b border-zinc-100 hover:text-rose-650 transition-colors flex items-center justify-between ${currentView === "home" ? "text-rose-600" : ""}`}
              >
                <span>🏠 {t.navHome}</span>
                {currentView === "home" && <Check className="w-4 h-4 text-rose-600" />}
              </button>
              <button 
                onClick={() => { handleNavigate("shop"); setIsMobileMenuOpen(false); }} 
                className={`text-left py-2.5 border-b border-zinc-100 hover:text-rose-650 transition-colors flex items-center justify-between ${currentView === "shop" ? "text-rose-600" : ""}`}
              >
                <span>👜 {t.navShop}</span>
                {currentView === "shop" && <Check className="w-4 h-4 text-rose-600" />}
              </button>
              <button 
                onClick={() => { handleNavigate("customizer"); setIsMobileMenuOpen(false); }} 
                className={`text-left py-2.5 border-b border-zinc-100 hover:text-rose-650 transition-colors flex items-center justify-between ${currentView === "customizer" ? "text-rose-600" : ""}`}
              >
                <span>👑 {t.navGiftBox}</span>
                {currentView === "customizer" && <Check className="w-4 h-4 text-rose-600" />}
              </button>
              <button 
                onClick={() => { handleNavigate("history"); setIsMobileMenuOpen(false); }} 
                className={`text-left py-2.5 border-b border-zinc-100 hover:text-rose-650 transition-colors flex items-center justify-between ${currentView === "history" ? "text-rose-600" : ""}`}
              >
                <span>📜 {t.navHistory}</span>
                {currentView === "history" && <Check className="w-4 h-4 text-rose-600" />}
              </button>
              <button 
                onClick={() => { handleNavigate("admin"); setIsMobileMenuOpen(false); }} 
                className={`text-left py-2.5 hover:text-rose-650 transition-colors flex items-center justify-between ${currentView === "admin" ? "text-rose-600" : ""}`}
              >
                <span>🔐 {t.navAdmin}</span>
                {currentView === "admin" && <Check className="w-4 h-4 text-rose-600" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Dynamic Workspace Body Container (Background remains White) */}
      <main className="flex-1 bg-white relative pb-16">
        
        {/* --- VIEW: LANDING HOMEPAGE --- */}
        {currentView === "home" && (
          <div className="space-y-16 animate-in fade-in duration-300" id="landing-homepage-view">
            
            {/* Elegant Hero Slider Accent */}
            <section className="relative px-6 py-12 md:py-20 text-center space-y-6 max-w-4xl mx-auto">
              <motion.span 
                initial={{ opacity: 0, scale: 0.9, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-100 text-rose-700 text-[10px] font-black uppercase px-3 py-1.5 rounded-full select-none tracking-widest leading-none"
              >
                {isTa ? (config.heroBadgeTa || t.heroBadge) : (config.heroBadgeEn || t.heroBadge)}
              </motion.span>
              
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-black tracking-tight leading-tight space-y-2 font-display">
                <FadeUpText text={isTa ? "பாரம்பரியத்தை" : "EMBRACE TRADITION"} className="text-zinc-900 block" />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-rose-600 via-pink-650 to-red-650 uppercase font-black tracking-wider block py-1.5 leading-tight">
                  <DecodedBrandingText text={isTa ? "முப்பரிமாண 3D முத்திரையோடு" : "WITH A 3D HALLMARK"} />
                </span>
                <FadeUpText text={isTa ? "அடையுங்கள்" : "EXPERIENCE IT"} className="text-zinc-950 block" />
              </h2>

              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45, duration: 0.6 }}
                className="text-xs md:text-sm text-zinc-500 max-w-xl mx-auto leading-relaxed font-semibold font-sans"
              >
                {isTa ? config.subheadlineTa : config.subheadlineEn}
              </motion.p>

              {/* Bold Double action hooks (Red/Black/White colors strictly maintained) */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4"
              >
                <button
                  onClick={() => handleNavigate("shop")}
                  className="w-full sm:w-auto px-6 py-4 bg-black hover:bg-neutral-900 border border-neutral-850 text-white rounded-2xl text-xs font-black tracking-widest uppercase transition-all shadow-lg hover:scale-103 text-center cursor-pointer"
                  id="hero-shop-trigger"
                >
                  {t.shopNow}
                </button>
                <button
                  onClick={() => handleNavigate("customizer")}
                  className="w-full sm:w-auto px-6 py-4 bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-950 font-black rounded-2xl text-xs tracking-widest uppercase transition-all shadow-md hover:scale-103 text-center flex items-center justify-center gap-2 cursor-pointer"
                  id="hero-gift-trigger"
                >
                  <Gift className="w-4 h-4 text-rose-600" />
                  <span>{t.buildGiftBox}</span>
                </button>
              </motion.div>
            </section>

            {/* Gorgeous visual graphic placeholder showing featured categories */}
            <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Box 1 dresses */}
              <div 
                onClick={() => { handleNavigate("shop"); }}
                className="bg-zinc-50 hover:bg-zinc-100 hover:scale-102 transition-all p-8 rounded-3xl border border-zinc-200/60 cursor-pointer flex flex-col justify-between aspect-[4/3] relative overflow-hidden group"
              >
                <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 scale-150 text-zinc-200/50 group-hover:scale-160 transition-transform duration-500 font-bold select-none text-9xl">
                  👗
                </div>
                <div>
                  <span className="text-[9.5px] font-black text-rose-650 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-100 uppercase tracking-widest mb-1.5 inline-block">Category One</span>
                  <h3 className="text-lg font-black text-black uppercase mt-2">{isTa ? "பட்டு உடைகள்" : "Designer Dresses"}</h3>
                  <p className="text-[10px] text-zinc-400 font-medium tracking-wider mt-1 block">
                    {isTa ? "ஆண்கள், பெண்கள் & குழந்தைகளுக்கான பட்டு உடைகள்" : "Premium Silk Selection for Guys, Girls & Kids"}
                  </p>
                </div>
                <span className="text-[10px] text-black font-extrabold tracking-widest uppercase flex items-center gap-1 pt-4">Explore dresses <ArrowLeft className="w-3.5 h-3.5 rotate-180" /></span>
              </div>

              {/* Box 2 Beauty */}
              <div 
                onClick={() => { handleNavigate("shop"); }}
                className="bg-zinc-50 hover:bg-zinc-100 hover:scale-102 transition-all p-8 rounded-3xl border border-zinc-200/60 cursor-pointer flex flex-col justify-between aspect-[4/3] relative overflow-hidden group"
              >
                <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 scale-150 text-zinc-200/50 group-hover:scale-160 transition-transform duration-500 font-bold select-none text-9xl">
                  💄
                </div>
                <div>
                  <span className="text-[9.5px] font-black text-zinc-600 bg-zinc-100 px-2.5 py-1 rounded-md border border-zinc-150 uppercase tracking-widest mb-1.5 inline-block">Category Two</span>
                  <h3 className="text-lg font-black text-black uppercase mt-2">{isTa ? "அழகு சாதனங்கள்" : "Herbal Glow Face"}</h3>
                  <p className="text-[10px] text-zinc-400 font-medium tracking-wider mt-1 block">Organic Hair Dye & pure sandal cosmetic wood</p>
                </div>
                <span className="text-[10px] text-black font-extrabold tracking-widest uppercase flex items-center gap-1 pt-4">Explore Beauty <ArrowLeft className="w-3.5 h-3.5 rotate-180" /></span>
              </div>

              {/* Box 3 Organic foods */}
              <div 
                onClick={() => { handleNavigate("shop"); }}
                className="bg-zinc-50 hover:bg-zinc-100 hover:scale-102 transition-all p-8 rounded-3xl border border-zinc-200/60 cursor-pointer flex flex-col justify-between aspect-[4/3] relative overflow-hidden group"
              >
                <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 scale-150 text-zinc-200/50 group-hover:scale-160 transition-transform duration-500 font-bold select-none text-9xl">
                  🍃
                </div>
                <div>
                  <span className="text-[9.5px] font-black text-zinc-650 bg-zinc-100 px-2.5 py-1 rounded-md border border-zinc-150 uppercase tracking-widest mb-1.5 inline-block">Category Three</span>
                  <h3 className="text-lg font-black text-black uppercase mt-2">{isTa ? "இயற்கை உணவுகள்" : "Pure Organic Foods"}</h3>
                  <p className="text-[10px] text-zinc-400 font-medium tracking-wider mt-1 block">A2 Cow Bilona ghee, pure honeycomb wild nectar</p>
                </div>
                <span className="text-[10px] text-black font-extrabold tracking-widest uppercase flex items-center gap-1 pt-4">Explore organic <ArrowLeft className="w-3.5 h-3.5 rotate-180" /></span>
              </div>

            </section>

            {/* Immersive bilingual about brand narrative box */}
            <section className="bg-zinc-50/50 border-t border-b border-zinc-150/65 py-12 px-6">
              <div className="max-w-4xl mx-auto text-center space-y-4">
                <h4 className="text-xs font-black uppercase text-rose-600 tracking-widest">ABOUT THE BRAND</h4>
                <h3 className="text-2xl font-black text-dark tracking-tight">{isTa ? "பாரம்பரியம் மற்றும் முப்பரிமாண உலகத் தளம்" : "We bridge local craft values with pure interactivity"}</h3>
                <p className="text-xs text-zinc-500 leading-relaxed max-w-2xl mx-auto font-medium">
                  {isTa ? config.aboutUsTa : config.aboutUsEn}
                </p>
              </div>
            </section>

          </div>
        )}

        {/* --- VIEW: SHOPPING CATALOG (Grid & Details) --- */}
        {currentView === "shop" && (
          <div className="max-w-7xl mx-auto px-4" id="primary-shop-section">
            <ShopView
              lang={lang}
              products={products}
              currencySymbol={config.currencySymbol}
              onAddToCart={handleAddToCart}
              onQuickBuy={handleQuickBuy}
              onAddReview={handleAddNewReview}
              onNavigateToCustomizer={() => handleNavigate("customizer")}
            />
          </div>
        )}

        {/* --- VIEW: 3D GIFT COMBO CUSTOMIZER --- */}
        {currentView === "customizer" && (
          <div className="max-w-7xl mx-auto px-4" id="customizer-box-section">
            <GiftBoxCustomizer
              lang={lang}
              products={products}
              config={config}
              onProceedToCheckout={handleProceedGiftBoxCheckout}
            />
          </div>
        )}

        {/* --- VIEW: CUSTOM QUERY HISTORY LOG LOGINS --- */}
        {currentView === "history" && (
          <div className="max-w-7xl mx-auto px-4" id="history-query-section">
            <HistoryLog
              lang={lang}
              orders={orders}
              onSelectOrderInvoice={(ord) => setActiveInvoice(ord)}
            />
          </div>
        )}

        {/* --- VIEW: SECURED CONTROLLER ADMIN PANEL --- */}
        {currentView === "admin" && (
          <div id="admin-secured-portal">
            <AdminPanel
              lang={lang}
              products={products}
              orders={orders}
              config={config}
              onUpdateProducts={(upProd) => setProducts(upProd)}
              onUpdateOrders={(upOrd) => setOrders(upOrd)}
              onUpdateConfig={(upConf) => setConfig(upConf)}
            />
          </div>
        )}

        {/* --- VIEW: SECURE PARCEL CHECKOUT --- */}
        {currentView === "checkout" && (
          <div className="max-w-3xl mx-auto px-6 py-6" id="checkout-form-screen">
            
            <button
              onClick={() => handleNavigate(isGiftCheckout ? "customizer" : "shop")}
              className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-black font-semibold text-xs border border-zinc-200 px-3 py-1.5 rounded-xl transition-all mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isTa ? "முன்னர் திரும்புக" : "Go Back"}</span>
            </button>

            <div className="bg-white border border-zinc-200 rounded-3xl p-6 md:p-8 space-y-6">
              
              {/* Form title */}
              <div className="border-b border-zinc-150 pb-4 h-auto">
                <span className="text-[10px] font-black uppercase text-rose-600 bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-full">{isTa ? "பார்சல் தபால்துறை விவரங்கள்" : "Parcel Courier Details"}</span>
                <h3 className="text-2xl font-black text-black mt-2 uppercase tracking-wide">
                  {isTa ? "ஆர்டரை உறுதிப்படுத்துக" : "Confirm Shipping Checkout"}
                </h3>
                <p className="text-[11px] text-zinc-400 mt-1.5 font-medium">
                  {isTa ? "தேவையான தபால் முகவரித் தரவுகளைப் பதிவிட்டபின் ஆர்டர் வெற்றிகரமாக நிறைவேற்றப்படும்." : "Mandatory billing parameters must be completed to generate your order ticket."}
                </p>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleFormSubmitOrder} className="space-y-6 text-xs font-semibold">
                
                {checkoutError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-start gap-2.5 shadow-xs text-xs font-bold leading-relaxed animate-in fade-in slide-in-from-top-2 duration-300">
                    <span className="shrink-0 text-rose-500 font-bold text-[14px]">⚠️</span>
                    <p>{checkoutError}</p>
                  </div>
                )}
                
                {/* Billing fields splitting */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 font-semibold text-xs text-zinc-550">
                  
                  {/* Recipient Full Name */}
                  <div className="sm:col-span-2">
                    <label className="block mb-1.5 text-zinc-500 uppercase font-bold tracking-wider">
                      {isTa ? "பெறுநரின் முழுப் பெயர் (NAME) *" : "Full Recipient Name *"}
                    </label>
                    <input
                      type="text"
                      value={checkName}
                      onChange={(e) => setCheckName(e.target.value)}
                      placeholder={isTa ? "உதாரணமாக: கு. சுலக்ஷன்" : "E.g., Kunarasa Sulaksan"}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-3 text-xs focus:bg-white focus:border-rose-650 outline-none font-bold text-zinc-950"
                      required
                      id="checkout-name-box"
                    />
                  </div>

                  {/* Recipient Phone Contact */}
                  <div>
                    <label className="block mb-1.5 text-zinc-500 uppercase font-bold tracking-wider">
                      {isTa ? "தொலைபேசி எண் (PHONE) *" : "Contact Phone Number *"}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-[11px] text-zinc-400 font-mono">+94</span>
                      <input
                        type="tel"
                        value={checkPhone}
                        onChange={(e) => setCheckPhone(e.target.value)}
                        placeholder="771234567"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-12 pr-3.5 py-3 text-xs focus:bg-white focus:border-rose-650 outline-none font-mono font-bold text-zinc-950"
                        required
                        id="checkout-phone-box"
                      />
                    </div>
                  </div>

                  {/* Alternate Phone */}
                  <div>
                    <label className="block mb-1.5 text-zinc-500 uppercase font-bold tracking-wider">
                      {isTa ? "மாற்றுத் தொலைபேசி (ALT PHONE - OPTIONAL)" : "Alternate Phone (Optional)"}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-[11px] text-zinc-400 font-mono">+94</span>
                      <input
                        type="tel"
                        value={checkAltPhone}
                        onChange={(e) => setCheckAltPhone(e.target.value)}
                        placeholder="719999999"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-12 pr-3.5 py-3 text-xs focus:bg-white focus:border-rose-650 outline-none font-mono text-zinc-900"
                        id="checkout-altphone-box"
                      />
                    </div>
                  </div>

                  {/* Courier District selector */}
                  <div>
                    <label className="block mb-1.5 text-zinc-500 uppercase font-bold tracking-wider">
                      {isTa ? "விநியோக மாவட்டம் (DISTRICT) *" : "Shipping District Location *"}
                    </label>
                    <select
                      value={checkDistrict}
                      onChange={(e) => setCheckDistrict(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-205 rounded-xl px-3 py-3 outline-none focus:bg-white text-zinc-950 font-bold uppercase transition-all"
                      required
                      id="checkout-district-selector"
                    >
                      <option value="">{isTa ? "-- மாவட்டம் தேர்வு செய்க --" : "-- Select District --"}</option>
                      {config.districtsList.map((d, i) => (
                        <option key={i} value={d.nameEn}>
                          {d.nameEn} {d.nameTa ? ` / ${d.nameTa}` : ""} (Rs. {d.deliveryCharge})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Recipient Email Address */}
                  <div>
                    <label className="block mb-1.5 text-zinc-500 uppercase font-bold tracking-wider">
                      {isTa ? "மின்னஞ்சல் முகவரி (EMAIL - OPTIONAL)" : "Email Address (Optional for tracking)"}
                    </label>
                    <input
                      type="email"
                      value={checkEmail}
                      onChange={(e) => setCheckEmail(e.target.value)}
                      placeholder="E.g., customer@domain.com"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-3 text-xs focus:bg-white focus:border-rose-650 outline-none font-mono text-zinc-900"
                      id="checkout-email-box"
                    />
                  </div>

                  {/* Parcel detail address */}
                  <div className="sm:col-span-2">
                    <label className="block mb-1.5 text-zinc-500 uppercase font-bold tracking-wider">
                      {isTa ? "பூரண விநியோக முகவரி (ADDRESS) *" : "Parcel Delivery Address (Mandatory) *"}
                    </label>
                    <textarea
                      value={checkAddress}
                      onChange={(e) => setCheckAddress(e.target.value)}
                      placeholder={isTa ? "பூட்டு வீதி, நல்லூர், யாழ்ப்பாணம் (Postal detailed location)..." : "No. 45 Nallur Kovil Street, Jaffna post code 40000..."}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-3 text-xs focus:bg-white focus:border-rose-650 outline-none h-20 resize-none font-bold text-zinc-900"
                      required
                      id="checkout-address-box"
                    />
                  </div>

                  {/* Nearest landmark */}
                  <div>
                    <label className="block mb-1.5 text-zinc-500 uppercase font-bold tracking-wider">
                      {isTa ? "அருகிலுள்ள முக்கிய இடம் (LANDMARK - OPTIONAL)" : "Nearest Landmark / Spot (Optional)"}
                    </label>
                    <input
                      type="text"
                      value={checkLandmark}
                      onChange={(e) => setCheckLandmark(e.target.value)}
                      placeholder={isTa ? "எ.கா: நல்லூர் ஆலயத்திற்கு அருகில்..." : "E.g., Near Nallur Temple arches..."}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-3 text-xs focus:bg-white hover:border-zinc-300 outline-none text-zinc-900"
                      id="checkout-landmark-box"
                    />
                  </div>

                  {/* Custom notes */}
                  <div>
                    <label className="block mb-1.5 text-zinc-500 uppercase font-bold tracking-wider">
                      {isTa ? "கூடுதல் விபரம் / மதியுரை (NOTES - OPTIONAL)" : "Custom Instruction Notes (Optional)"}
                    </label>
                    <input
                      type="text"
                      value={checkNote}
                      onChange={(e) => setCheckNote(e.target.value)}
                      placeholder={isTa ? "அஞ்சல் கூரியருக்கு வழிகாட்டும் குறிப்பு..." : "Deliver after 4 PM, please call beforehand..."}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-3 text-xs focus:bg-white hover:border-zinc-300 outline-none text-zinc-900"
                      id="checkout-notes-box"
                    />
                  </div>

                </div>

                {/* Bill statement summaries calculation */}
                <div className="border-t border-zinc-200 pt-5 space-y-3 max-w-sm ml-auto text-xs font-semibold">
                  <div className="flex justify-between text-zinc-500">
                    <span>{isTa ? "பொருட்களின் தொகை (Subtotal):" : "Subtotal elements:"}</span>
                    <span className="font-mono text-zinc-950">{config.currencySymbol || "Rs."} {cartSubtotal.toLocaleString()}</span>
                  </div>

                  {wrappingFee > 0 && (
                    <div className="flex justify-between text-zinc-500">
                      <span>{isTa ? "3D அட்டைப்பெட்டி கட்டணம் (Box wrapping):" : "Gift Wrapping surcharge:"}</span>
                      <span className="font-mono text-zinc-950">{config.currencySymbol || "Rs."} {wrappingFee.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-zinc-500">
                    <span>
                      {isTa ? "விநியோக கட்டணம் (Shipping Fee):" : "Parcel Courier Delivery Fee:"}
                      <br />
                      <span className="text-[10px] text-zinc-400">({checkDistrict || (isTa ? "மாவட்டம் தேர்ந்தெடுக்கவும்" : "District undecided")})</span>
                    </span>
                    <span className="font-mono text-zinc-950">
                      {activeDistrictCharge > 0 ? `${config.currencySymbol || "Rs."} ${activeDistrictCharge.toLocaleString()}` : "FREE"}
                    </span>
                  </div>

                  {/* Total */}
                  <div className="flex justify-between border-t border-dashed border-zinc-300 pt-3 text-sm font-black text-black">
                    <span className="text-rose-600">{isTa ? "செலுத்த வேண்டிய இறுதித் தொகை:" : "Grand Total bill payable:"}</span>
                    <span className="font-mono text-base font-extrabold text-black">
                      {config.currencySymbol || "Rs."} {(cartSubtotal + activeDistrictCharge + wrappingFee).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Final Checkout checkout trigger confirmation */}
                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-4.5 bg-black hover:bg-neutral-900 border border-neutral-800 text-white rounded-2xl text-xs font-black tracking-widest uppercase transition-all shadow-xl shadow-pink-100 flex items-center justify-center gap-2 hover:scale-103 cursor-pointer"
                    id="submit-billing-order-checkout"
                  >
                    <span>{isTa ? "திட்டவட்டமாக ஆர்டர் செய்க" : "Place Order & Generate Invoice"}</span>
                    <Check className="w-4 h-4 text-pink-400 animate-pulse" />
                  </button>
                </div>

              </form>

            </div>
          </div>
        )}

      </main>

      {/* Standard Shopping Cart Pull Drawer OVERLAY */}
      {isCartOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end cursor-pointer"
          onClick={() => setIsCartOpen(false)}
        >
          {/* Main card */}
          <div 
            className="bg-white text-zinc-900 border-l border-zinc-200 w-full max-w-md h-full flex flex-col shadow-2xl relative animate-in slide-in-from-right duration-250 cursor-default"
            onClick={(e) => e.stopPropagation()}
            id="shopping-cart-drawer"
          >
            {/* Header */}
            <div className="bg-zinc-50 px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ShoppingCart className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-sm text-zinc-800 uppercase tracking-widest leading-none">
                  {isTa ? "கூடைப் பட்டியல்" : "My Shopping Cart"} ({totalCartCount})
                </h3>
              </div>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="p-1 hover:bg-zinc-200 rounded-full text-zinc-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List log */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-zinc-50/50" id="cart-rows-viewport">
              {cart.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-white p-3 rounded-xl border border-zinc-200 flex items-center justify-between text-xs font-semibold shadow-2xs"
                >
                  <div className="max-w-[65%] space-y-1">
                    <p className="text-zinc-950 font-black uppercase leading-tight truncate">{isTa ? item.productNameTa : item.productNameEn}</p>
                    <div className="flex flex-wrap gap-1 mt-0.5 text-[10px] text-zinc-400 font-medium font-mono">
                      {item.size && <span className="bg-zinc-100 border px-1 rounded text-[8.5px]">SZ: {item.size}</span>}
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full border border-black/15 inline-block" style={{ backgroundColor: item.colorHex }} />
                        {item.color}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-zinc-950">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </span>

                    {/* Counter updates */}
                    <div className="flex items-center gap-1 bg-zinc-100 border rounded-lg p-0.5">
                      <button 
                        onClick={() => handleUpdateCartQuantity(item.id, item.quantity - 1)}
                        className="px-1.5 py-0.5 bg-white text-[10px] rounded hover:bg-zinc-50 border border-zinc-150"
                      >
                        -
                      </button>
                      <span className="w-4 text-center font-bold font-mono text-[11px] text-zinc-900">{item.quantity}</span>
                      <button 
                        onClick={() => handleUpdateCartQuantity(item.id, item.quantity + 1)}
                        className="px-1.5 py-0.5 bg-white text-[10px] rounded hover:bg-zinc-50 border border-zinc-150"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemoveFromCart(item.id)}
                      className="p-1 hover:text-rose-600 rounded-lg text-zinc-450 border border-zinc-100 hover:border-rose-100 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {cart.length === 0 && (
                <p className="text-center text-zinc-400 italic py-12">
                  {isTa ? "கூடையில் தற்பொழுது பொருட்கள் எதுவும் இல்லை!" : "Your shopping cart is currently empty! Explore the shop catalog to add items."}
                </p>
              )}
            </div>

            {/* Total summary and checkout action button */}
            {cart.length > 0 && (
              <div className="bg-white border-t border-zinc-200 p-5 space-y-4 shadow-inner">
                <div className="flex justify-between text-sm font-black text-black">
                  <span className="text-zinc-500 uppercase tracking-wider">{isTa ? "பொருட்களின் மொத்த மதிப்பு:" : "Accumulated Sum:"}</span>
                  <span className="font-mono text-base font-extrabold text-black">Rs. {cartSubtotal.toLocaleString()}</span>
                </div>

                <button
                  onClick={startCheckoutNormal}
                  className="w-full bg-black hover:bg-neutral-900 text-white rounded-2xl py-4 text-xs font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-100"
                  id="checkout-drawer-trigger"
                >
                  <span>{isTa ? "செக் அவுட் செய்ய முற்படுக" : "Proceed to Checkout"}</span>
                  <ArrowLeft className="w-4 h-4 text-pink-400 rotate-180" />
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Interactive custom helper Chat floating bubble and phone WhatsApp CTA */}
      <CustomerChat
        lang={lang}
        whatsappNumber={config.whatsappNumber}
        shopName={config.shopName}
        customWelcomeEn={config.customSupportMsgEn}
        customWelcomeTa={config.customSupportMsgTa}
      />

      {/* Printable Invoice modal showing success ticket order */}
      {activeInvoice && (
        <InvoiceView
          order={activeInvoice}
          lang={lang}
          onClose={() => setActiveInvoice(null)}
          shopName={config.shopName}
        />
      )}

      {/* Global White-theme footer details */}
      <footer className="bg-zinc-50 border-t border-zinc-150 py-8 px-6 text-center text-xs text-zinc-400 font-medium print:hidden">
        <div className="max-w-7xl mx-auto space-y-3">
          <p>© 2026 {config.shopName} Luxury Store Sri Lanka. Handcrafted interactive 3D commerce.</p>
          <p className="text-zinc-500 font-bold flex items-center justify-center gap-x-4 gap-y-1.5 flex-wrap">
            <span className="flex items-center gap-1.5">
              <span>📧 Email / மின்னஞ்சல்:</span>
              <a href={`mailto:${config.email}`} className="text-zinc-800 hover:text-black hover:underline font-mono transition-colors">{config.email}</a>
            </span>
            <span className="text-zinc-300 hidden sm:inline">|</span>
            <span className="flex items-center gap-1.5">
              <span>📞 Phone / தொலைபேசி:</span>
              <span className="text-zinc-800 font-mono">{config.phone}</span>
            </span>
          </p>
          
          {/* Subtle Setting control for customer language selection */}
          <div className="flex items-center justify-center gap-2 text-zinc-400 text-[11px] font-bold pb-2 pt-1 border-b border-zinc-200/40 max-w-xs mx-auto">
            <span>Language Settings / மொழி:</span>
            <button
              onClick={() => {
                setLang("en");
                localStorage.setItem("lit_language", "en");
              }}
              className={`px-2 py-0.5 rounded transition-all text-[10px] uppercase font-black tracking-wide ${lang === "en" ? "bg-black text-white px-2.5" : "bg-zinc-100 text-zinc-500 hover:text-zinc-800"}`}
              id="footer-lang-en-btn"
            >
              English
            </button>
            <button
              onClick={() => {
                setLang("ta");
                localStorage.setItem("lit_language", "ta");
              }}
              className={`px-2 py-0.5 rounded transition-all text-[10px] font-black ${lang === "ta" ? "bg-black text-white px-2.5" : "bg-zinc-100 text-zinc-500 hover:text-zinc-800"}`}
              id="footer-lang-ta-btn"
            >
              தமிழ்
            </button>
          </div>

          <p className="font-mono text-[9px] uppercase tracking-wider">IndexedDB / LocalStorage State secured. Sri Lankan 25 districts delivery support.</p>
        </div>
      </footer>

    </div>
  );
}

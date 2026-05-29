export interface Review {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
  approved?: boolean;
}

export interface ColorVariant {
  name: string;
  hex: string;
  imageBase64?: string; // Admin can upload base64 images per color
}

export interface Product {
  id: string;
  nameEn: string;
  nameTa: string;
  category: "dresses" | "beauty" | "organic";
  subcategory?: "male" | "female" | "baby";
  price: number;
  descriptionEn: string;
  descriptionTa: string;
  sizes?: string[]; // S, M, L, XL, XXL, etc.
  colors: ColorVariant[];
  rating: number;
  reviews: Review[];
  featured?: boolean;
}

export interface OrderItem {
  id: string; // Unique item instance ID
  productId: string;
  productNameEn: string;
  productNameTa: string;
  quantity: number;
  color: string;
  colorHex: string;
  size?: string;
  price: number;
  category: string;
  image?: string; // base64 or placeholder
}

export interface Order {
  id: string; // e.g., LIT-260528-A7F2
  customerName: string;
  phone: string;
  altPhone?: string;
  district: string;
  address: string;
  landmark?: string;
  email?: string;
  customNote?: string;
  items: OrderItem[];
  isGiftBox: boolean;
  giftBoxName?: string;
  giftBoxNote?: string;
  giftBoxBaseColor?: string;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  status: "Pending" | "Packing" | "Shipped" | "Delivered" | "Cancelled";
  date: string;
}

export interface WebsiteConfig {
  shopName: string;
  headlineEn: string;
  headlineTa: string;
  subheadlineEn: string;
  subheadlineTa: string;
  aboutUsEn: string;
  aboutUsTa: string;
  phone: string;
  whatsappNumber: string; // E.g. "94771234567"
  email: string;
  address: string;
  districtsList: { nameEn: string; nameTa: string; deliveryCharge: number }[];
  promoNotes?: { en: string; ta: string }[];
  heroBadgeEn?: string;
  heroBadgeTa?: string;
  currencySymbol?: string;
  enableRialtoRibbons?: boolean;
  customSupportMsgEn?: string;
  customSupportMsgTa?: string;
  wrappingFee?: number;
}

export type Language = "ta" | "en";

export interface TranslationDict {
  navHome: string;
  navShop: string;
  navGiftBox: string;
  navAdmin: string;
  navHistory: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  shopNow: string;
  buildGiftBox: string;
  categories: string;
  catDresses: string;
  catBeauty: string;
  catOrganic: string;
  subMale: string;
  subFemale: string;
  subBaby: string;
  priceLabel: string;
  reviewsLabel: string;
  addToBox: string;
  removeFromBox: string;
  buyNow: string;
  sizeLabel: string;
  colorLabel: string;
  quantityLabel: string;
  totalLabel: string;
  checkoutBtn: string;
  adminTitle: string;
  adminPasswordPlaceholder: string;
  adminLoginBtn: string;
  adminLogoutBtn: string;
  whatsappChatTitle: string;
  customerServiceChat: string;
  chatPlaceholder: string;
  chatWelcome: string;
  currencySymbol: string;
  reviewsTitle: string;
  writeReviewBtn: string;
  reviewerNamePlaceholder: string;
  reviewerCommentPlaceholder: string;
  submitReviewBtn: string;
}

export const TAMIL_TRANSLATIONS: TranslationDict = {
  navHome: "முகப்பு",
  navShop: "கடை",
  navGiftBox: "3D அன்புப் பெட்டி",
  navAdmin: "நிர்வாகம்",
  navHistory: "கொள்வனவு வரலாறு",
  heroBadge: "🔥 LIT - அதிநவீன மின் விநியோகத்தகம்",
  heroTitle: "உங்களின் விருப்பமான பொருட்களை ஒரே இடத்தில் கடையுங்கள்",
  heroSubtitle: "தமிழிலும் ஆங்கிலத்திலும் சேவை! 3D அன்புப் பெட்டிகள் (Combo Gift Box) மற்றும் அதிவேக விநியோகம்.",
  shopNow: "இப்போதே வாங்கவும்",
  buildGiftBox: "3D அன்புப் பெட்டி உருவாக்கவும்",
  categories: "வகைகள்",
  catDresses: "உடைகள் (ஆடைகள்)",
  catBeauty: "அழகு சாதன பொருட்கள்",
  catOrganic: "இயற்கை போசாக்குணவுகள்",
  subMale: "ஆண்கள்",
  subFemale: "பெண்கள்",
  subBaby: "குழந்தைகள்",
  priceLabel: "விலை",
  reviewsLabel: "மதிப்புரைகள்",
  addToBox: "அன்புப் பெட்டியில் சேர்க்கவும்",
  removeFromBox: "பெட்டியிலிருந்து நீக்கவும்",
  buyNow: "வாங்கவும் (Buy)",
  sizeLabel: "அளவு",
  colorLabel: "வண்ணம்",
  quantityLabel: "அளவு (எண்ணிக்கை)",
  totalLabel: "மொத்தம்",
  checkoutBtn: "திட்டவட்டமாக ஆர்டர் செய்க",
  adminTitle: "நிர்வாகி உள்நுழைவு",
  adminPasswordPlaceholder: "நிர்வாக கடவுச்சொல்லை உள்ளிடவும்",
  adminLoginBtn: "உள்நுழைக",
  adminLogoutBtn: "வெளியேறு",
  whatsappChatTitle: "வாட்ஸ்அப் உதவி",
  customerServiceChat: "வாடிக்கையாளர் உதவி அரட்டை",
  chatPlaceholder: "எப்படி உதவலாம் என்று கேளுங்கள்...",
  chatWelcome: "வணக்கம்! LIT வாடிக்கையாளர் உதவிக்கு வரவேற்கிறோம். நாங்கள் உங்களுக்கு எவ்வாறு உதவலாம்?",
  currencySymbol: "Rs.",
  reviewsTitle: "வாடிக்கையாளர் மதிப்புரைகள்",
  writeReviewBtn: "மதிப்புரை எழுதுக",
  reviewerNamePlaceholder: "உங்கள் பெயர்",
  reviewerCommentPlaceholder: "உங்கள் கருத்துக்கள்...",
  submitReviewBtn: "மதிப்பீட்டை சமர்ப்பிக்கவும்"
};

export const ENGLISH_TRANSLATIONS: TranslationDict = {
  navHome: "Home",
  navShop: "Shop",
  navGiftBox: "3D Gift Box",
  navAdmin: "Admin",
  navHistory: "Order History",
  heroBadge: "🔥 LIT - Premium Digital Store",
  heroTitle: "Shop Your Favorite Products Extravagantly",
  heroSubtitle: "Interactive 3D Custom Gift Boxes with speedy local parcel delivery for all luxury goods.",
  shopNow: "Shop Now",
  buildGiftBox: "Create 3D Gift Box",
  categories: "Categories",
  catDresses: "Dresses",
  catBeauty: "Beauty Products",
  catOrganic: "Organic Foods",
  subMale: "Men",
  subFemale: "Women",
  subBaby: "Baby & Kids",
  priceLabel: "Price",
  reviewsLabel: "Reviews",
  addToBox: "Add to Gift Box",
  removeFromBox: "Remove from Box",
  buyNow: "Buy Now",
  sizeLabel: "Size",
  colorLabel: "Color",
  quantityLabel: "Quantity",
  totalLabel: "Total Sum",
  checkoutBtn: "Proceed to Checkout",
  adminTitle: "Admin Access Gateway",
  adminPasswordPlaceholder: "Enter admin secret password",
  adminLoginBtn: "Secure Login",
  adminLogoutBtn: "Log Out",
  whatsappChatTitle: "WhatsApp Support",
  customerServiceChat: "Customer Service Hub",
  chatPlaceholder: "Type your query here...",
  chatWelcome: "Hello! Welcome to LIT custom support. How can we assist you today? Feel free to ask about products!",
  currencySymbol: "Rs.",
  reviewsTitle: "Customer Reviews",
  writeReviewBtn: "Write a Review",
  reviewerNamePlaceholder: "Your Name",
  reviewerCommentPlaceholder: "Write your valuable feedback here...",
  submitReviewBtn: "Submit Review"
};

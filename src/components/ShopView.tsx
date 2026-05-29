import React, { useState } from "react";
import { Product, Language, ColorVariant, Review } from "../types";
import { Star, MessageSquare, ShoppingBag, Gift, ArrowRight, Check, X, ShieldAlert, Search } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ShopViewProps {
  lang: Language;
  products: Product[];
  currencySymbol?: string;
  onAddToCart: (product: Product, quantity: number, color: ColorVariant, size?: string) => void;
  onQuickBuy: (product: Product, quantity: number, color: ColorVariant, size?: string) => void;
  onAddReview: (productId: string, review: Review) => void;
  onNavigateToCustomizer: () => void;
}

export default function ShopView({
  lang,
  products,
  currencySymbol = "Rs.",
  onAddToCart,
  onQuickBuy,
  onAddReview,
  onNavigateToCustomizer,
}: ShopViewProps) {
  // Navigation filters
  const [selectedCategory, setSelectedCategory] = useState<"all" | "dresses" | "beauty" | "organic">("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState<"all" | "male" | "female" | "baby">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Selection state for Product Detail modal
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [selectedColor, setSelectedColor] = useState<ColorVariant | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [showBuySuccessAlert, setShowBuySuccessAlert] = useState(false);

  // Review creation form states
  const [reviewerName, setReviewerName] = useState("");
  const [reviewerComment, setReviewerComment] = useState("");
  const [reviewerRating, setReviewerRating] = useState(5);

  const isTa = lang === "ta";

  const handleOpenDetail = (p: Product) => {
    setActiveProduct(p);
    setSelectedColor(p.colors[0] || { name: "Default", hex: "#000000" });
    setSelectedSize(p.sizes && p.sizes.length > 0 ? p.sizes[0] : "");
    setQuantity(1);
    
    // Clear review inputs
    setReviewerName("");
    setReviewerComment("");
    setReviewerRating(5);
  };

  const handleTriggerBuy = () => {
    if (!activeProduct || !selectedColor) return;

    onAddToCart(activeProduct, quantity, selectedColor, selectedSize || undefined);
    setShowBuySuccessAlert(true);
    
    // Auto clear alert shortly
    setTimeout(() => {
      setShowBuySuccessAlert(false);
      setActiveProduct(null);
    }, 1200);
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct || !reviewerName.trim() || !reviewerComment.trim()) return;

    const newRev: Review = {
      id: `REV-${Date.now()}`,
      reviewerName: reviewerName.trim(),
      rating: reviewerRating,
      comment: reviewerComment.trim(),
      date: new Date().toLocaleDateString(),
    };

    onAddReview(activeProduct.id, newRev);

    // Append localized feedback
    alert(isTa ? "உங்கள் மதிப்புரை வெற்றிகரமாக சேர்க்கப்பட்டது!" : "Your feedback has been appended successfully!");

    // Insert review in active modal's display
    setActiveProduct({
      ...activeProduct,
      reviews: [newRev, ...activeProduct.reviews],
    });

    setReviewerName("");
    setReviewerComment("");
    setReviewerRating(5);
  };

  // Filtering products list
  const filteredProducts = products.filter((p) => {
    if (selectedCategory !== "all" && p.category !== selectedCategory) return false;
    if (p.category === "dresses" && selectedSubcategory !== "all" && p.subcategory !== selectedSubcategory) return false;
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      const matchEn = p.nameEn.toLowerCase().includes(q);
      const matchTa = p.nameTa ? p.nameTa.toLowerCase().includes(q) : false;
      return matchEn || matchTa;
    }
    return true;
  });

  return (
    <div className="font-sans bg-white min-h-screen text-neutral-800 space-y-8 p-3" id="main-shop-catalog">
      
      {/* Category banner highlights */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-zinc-200 pb-5 gap-4">
        <div className="flex flex-wrap gap-2 text-xs font-black uppercase tracking-wider">
          <button
            onClick={() => { setSelectedCategory("all"); setSelectedSubcategory("all"); }}
            className={`px-4.5 py-2.5 rounded-full transition-all border ${
              selectedCategory === "all"
                ? "bg-black border-black text-white shadow-md shadow-pink-100"
                : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-350"
            }`}
          >
            {isTa ? "அனைத்து பொருட்கள்" : "All Products"}
          </button>
          
          <button
            onClick={() => { setSelectedCategory("dresses"); setSelectedSubcategory("all"); }}
            className={`px-4.5 py-2.5 rounded-full transition-all border ${
              selectedCategory === "dresses"
                ? "bg-black border-black text-white shadow-md shadow-pink-100"
                : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-350"
            }`}
          >
            👗 {isTa ? "ஆடைகள் (Dresses)" : "Dresses"}
          </button>

          <button
            onClick={() => { setSelectedCategory("beauty"); setSelectedSubcategory("all"); }}
            className={`px-4.5 py-2.5 rounded-full transition-all border ${
              selectedCategory === "beauty"
                ? "bg-black border-black text-white shadow-md shadow-pink-100"
                : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-350"
            }`}
          >
            💄 {isTa ? "அழகு சாதனங்கள்" : "Beauty"}
          </button>

          <button
            onClick={() => { setSelectedCategory("organic"); setSelectedSubcategory("all"); }}
            className={`px-4.5 py-2.5 rounded-full transition-all border ${
              selectedCategory === "organic"
                ? "bg-black border-black text-white shadow-md shadow-pink-100"
                : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-350"
            }`}
          >
            🍃 {isTa ? "இயற்கை உணவுகள்" : "OrganicFoods"}
          </button>
        </div>

        {/* Search controls & gift shortcuts container */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          {/* Real-time search bar */}
          <div className="relative min-w-[240px] sm:w-64 flex-grow sm:flex-grow-0" id="product-search-bar-wrapper">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              id="product-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isTa ? "பொருட்களைத் தேடுக..." : "Search products by name..."}
              className="w-full bg-zinc-50 hover:bg-zinc-100/50 focus:bg-white border border-zinc-200 focus:border-black rounded-full pl-9 pr-8 py-2.5 text-xs font-semibold outline-none transition-all placeholder-zinc-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-black transition-colors"
                id="clear-search-button"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Combo gift box shortcut */}
          <button
            onClick={onNavigateToCustomizer}
            className="px-4 py-2.5 bg-gradient-to-r from-rose-600 to-pink-500 hover:from-rose-700 text-white rounded-full text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-rose-100 shrink-0"
            id="customizer-sidebar-trigger"
          >
            <Gift className="w-4 h-4 text-white" />
            <span>{isTa ? "3D அன்புப் பெட்டி செய்க" : "Build Gift Box"}</span>
          </button>
        </div>
      </div>

      {/* Dress Subdivisions filter options */}
      {selectedCategory === "dresses" && (
        <div className="flex gap-2 text-xs font-semibold overflow-x-auto whitespace-nowrap pb-2 animate-in fade-in duration-200">
          <span className="text-zinc-400 self-center tracking-wider font-bold uppercase mr-1">{isTa ? "வகைப்பாடு:" : "Dresses Category:"}</span>
          {[
            { tag: "all", labelTa: "அனைத்தும்", labelEn: "All Dresses" },
            { tag: "male", labelTa: "ஆண்கள் (Men)", labelEn: "Men" },
            { tag: "female", labelTa: "பெண்கள் (Women)", labelEn: "Women" },
            { tag: "baby", labelTa: "குழந்தைகள் (Baby)", labelEn: "Baby & Kids" },
          ].map((sub) => (
            <button
              key={sub.tag}
              onClick={() => setSelectedSubcategory(sub.tag as any)}
              className={`px-3.5 py-1.5 border rounded-full transition-all ${
                selectedSubcategory === sub.tag
                  ? "bg-rose-50 border-rose-400 text-rose-700 font-bold"
                  : "bg-white border-zinc-200 text-zinc-500 hover:border-zinc-300"
              }`}
            >
              {isTa ? sub.labelTa : sub.labelEn}
            </button>
          ))}
        </div>
      )}

      {/* Grid listing */}
      <motion.div 
        layout
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6" 
        id="products-catalog-grid"
      >
        <AnimatePresence mode="popLayout">
          {filteredProducts.map((p) => {
            // Find standard thumbnail image from the very first color if present
            const firstImage = p.colors[0]?.imageBase64;
            return (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -15 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                whileHover={{ y: -6, scale: 1.015 }}
                key={p.id}
                className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col h-full cursor-pointer"
                onClick={() => handleOpenDetail(p)}
                id={`product-card-${p.id}`}
              >
                {/* Product graphical presentation block */}
                <div className="relative aspect-[4/3] bg-gradient-to-b from-zinc-50 to-white overflow-hidden flex items-center justify-center border-b border-zinc-100">
                  {firstImage ? (
                    <img
                      src={firstImage}
                      alt={p.nameEn}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    // Elegant abstract gradient matching the default product category if no image uploaded
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                      <span 
                        className="w-10 h-10 rounded-full border border-black/10 shadow-inner scale-125 mb-2 transition-transform duration-300 group-hover:scale-135"
                        style={{ backgroundColor: p.colors[0]?.hex || "#db2777" }}
                      />
                      <p className="text-[10px] text-zinc-400 font-mono tracking-widest uppercase font-black">
                        {p.category}
                      </p>
                    </div>
                  )}

                  {/* Rating badges */}
                  <div className="absolute top-3 left-3 bg-white/95 border border-zinc-200/50 backdrop-blur-xs px-2 py-0.5 rounded-md text-[10px] font-bold text-zinc-700 flex items-center gap-1 shadow-2xs">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>{p.rating.toFixed(1)}</span>
                  </div>
                </div>

                {/* Text content details */}
                <div className="p-4 flex flex-col flex-grow space-y-1.5 justify-between">
                  <div>
                    <h3 className="text-xs font-black uppercase text-zinc-900 tracking-wide group-hover:text-rose-600 transition-colors">
                      {p.nameEn}
                    </h3>
                    <p className="text-[12px] font-bold text-rose-650">
                      {p.nameTa}
                    </p>
                    
                    {/* Category breadcrumb */}
                    <span className="inline-block mt-2 bg-zinc-50 border border-zinc-150 rounded px-1.5 py-0.5 text-[9px] font-bold text-zinc-400 uppercase tracking-widest leading-none">
                      {p.category} {p.subcategory ? `> ${p.subcategory}` : ""}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                    <span className="font-mono text-sm font-black text-black">
                      {currencySymbol} {p.price.toLocaleString()}
                    </span>
                    
                    <span className="bg-rose-50 group-hover:bg-rose-600 text-rose-600 group-hover:text-white rounded-lg p-2 transition-all">
                      <ShoppingBag className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredProducts.length === 0 && (
          <div className="col-span-full text-center text-zinc-400 py-12 px-4 space-y-2" id="no-products-message">
            <p className="italic">
              {searchQuery.trim() !== ""
                ? (isTa ? `"${searchQuery}" இற்கான பொருட்கள் எதுவும் காணப்படவில்லை.` : `No products found matching "${searchQuery}".`)
                : (isTa ? "இந்தப் பிரிவில் தற்பொழுது பொருட்கள் எதுவும் இல்லை." : "No products available in this filtered category.")}
            </p>
            {searchQuery.trim() !== "" && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs text-rose-650 hover:text-rose-700 font-bold underline transition-colors cursor-pointer"
                id="clear-search-empty-trigger"
              >
                {isTa ? "தேடலை நீக்குக" : "Clear Search Query"}
              </button>
            )}
          </div>
        )}
      </motion.div>

      {/* --- MODAL DETAILED POPUP: BUY & SELECTS & REVIEWS WRITER WITH FRAMER MOTION --- */}
      <AnimatePresence>
        {activeProduct && selectedColor && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
            id="product-detail-modal"
            onClick={() => setActiveProduct(null)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-gray-200 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl relative grid grid-cols-1 md:grid-cols-12 max-h-[95vh] md:max-h-[90vh]"
              id="product-detail-card"
            >
              {/* Close trigger */}
              <button
                onClick={() => setActiveProduct(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-white/90 hover:bg-zinc-100 text-zinc-500 rounded-full border border-zinc-200 shadow-md transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Left Block: Interactive image renderer based on COLOR SELECTION (span 5) */}
              <div className="col-span-1 md:col-span-5 bg-gradient-to-b from-zinc-50 to-white p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-zinc-150 overflow-y-auto">
                <span className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100 uppercase tracking-widest leading-none mb-4 block select-none">
                  {selectedColor.name} Variant Preview
                </span>

                {/* Dynamic Image change logic based on selected color option */}
                <div className="w-full aspect-square max-w-[280px] bg-white border border-zinc-150 rounded-2xl p-2 shadow-inner overflow-hidden flex items-center justify-center relative">
                  {selectedColor.imageBase64 ? (
                    <img
                      src={selectedColor.imageBase64}
                      alt={selectedColor.name}
                      className="w-full h-full object-cover rounded-xl"
                      referrerPolicy="no-referrer"
                      id="dynamic-product-preview-img"
                    />
                  ) : (
                    // Beautiful colored representation sphere if specialized image not loaded yet
                    <div className="flex flex-col items-center justify-center space-y-3 p-4">
                      <div 
                        className="w-24 h-24 rounded-full border-4 border-white shadow-xl flex items-center justify-center"
                        style={{ backgroundColor: selectedColor.hex }}
                      >
                        <ShoppingBag className="w-8 h-8 text-white/50" />
                      </div>
                      <p className="text-[11px] font-mono text-zinc-400 font-extrabold uppercase">Representing Color Choice</p>
                    </div>
                  )}
                </div>

                {/* Color chips listed right under image for quick toggle */}
                <div className="mt-5 space-y-2 text-center">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">{isTa ? "வர்ணங்கள்:" : "Color Selections:"}</span>
                  <div className="flex justify-center gap-1.5 flex-wrap">
                    {activeProduct.colors.map((c, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedColor(c)}
                        className={`px-2.5 py-1 text-[10px] font-bold border rounded-lg uppercase flex items-center gap-1.5 transition-all ${
                          selectedColor.hex === c.hex
                            ? "bg-rose-50 border-rose-500 text-rose-700"
                            : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-350"
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full border border-black/10 inline-block" style={{ backgroundColor: c.hex }} />
                        <span>{c.name.split("/")[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Block: Configuration parameters, checkout action & Reviews form (span 7) */}
              <div className="col-span-1 md:col-span-7 flex flex-col overflow-y-auto max-h-[50vh] md:max-h-full p-6 space-y-6">
                
                {/* Product description header */}
                <div className="border-b border-zinc-150 pb-4 space-y-1">
                  <span className="bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded text-[9.5px] font-bold text-zinc-400 uppercase tracking-widest">{activeProduct.category}</span>
                  <h3 className="text-xl font-black text-zinc-950 uppercase mt-2">
                    {activeProduct.nameEn}
                  </h3>
                  <p className="text-sm text-rose-600 font-semibold">{activeProduct.nameTa}</p>

                  <p className="text-xl font-mono font-black text-black pt-2">{currencySymbol} {activeProduct.price.toLocaleString()}</p>
                </div>

                {/* Narratives: Tamil descriptions only as requested */}
                <div className="text-xs leading-relaxed text-zinc-600 font-medium whitespace-pre-line bg-zinc-50 p-3 rounded-xl border border-zinc-150">
                  {activeProduct.descriptionTa}
                </div>

                {/* Buying parameters selectors */}
                <div className="space-y-4 border-t border-b border-zinc-100 py-4">
                  
                  {/* Size select for dresses catalog */}
                  {activeProduct.category === "dresses" && activeProduct.sizes && (
                    <div className="text-xs space-y-1.5">
                      <span className="block text-zinc-550 font-bold uppercase tracking-wider">{isTa ? "அளவு தேர்வுசெய்:" : "Select Clothing Size:"}</span>
                      <div className="flex gap-2">
                        {activeProduct.sizes.map((sz) => (
                          <button
                            key={sz}
                            onClick={() => setSelectedSize(sz)}
                            className={`w-11 py-1.5 border rounded-lg text-[10.5px] font-bold transition-all ${
                              selectedSize === sz
                                ? "bg-rose-600 border-rose-600 text-white shadow-xs"
                                : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-350"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quantity select counter */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-550 font-bold uppercase tracking-wider">{isTa ? "பொருட்களின் எண்ணிக்கை:" : "Select Quantity Count:"}</span>
                    <div className="flex items-center gap-2 bg-zinc-100 p-1 border border-zinc-200 rounded-xl">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-2.5 py-1 bg-white border border-zinc-150 text-xs font-bold rounded-lg hover:bg-zinc-50"
                      >
                        -
                      </button>
                      <span className="w-10 text-center font-extrabold text-sm text-neutral-900 font-mono">{quantity}</span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="px-2.5 py-1 bg-white border border-zinc-150 text-xs font-bold rounded-lg hover:bg-zinc-50"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Submit Buy Now / Add to Cart Option click */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="purchase-options-container">
                    {/* Add to Cart */}
                    <button
                      type="button"
                      onClick={handleTriggerBuy}
                      disabled={showBuySuccessAlert}
                      className="w-full bg-white hover:bg-zinc-50 text-black border border-zinc-300 rounded-2xl py-3.5 text-xs font-black tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      id="add-to-cart-trigger"
                    >
                      <ShoppingBag className="w-4 h-4 text-zinc-500" />
                      <span>{isTa ? "கூடையில் சேர்க்க" : "Add to Cart"}</span>
                    </button>

                    {/* Direct Quick Buy */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!activeProduct || !selectedColor) return;
                        onQuickBuy(activeProduct, quantity, selectedColor, selectedSize || undefined);
                        setActiveProduct(null);
                      }}
                      className="w-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white rounded-2xl py-3.5 text-xs font-black tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-md shadow-rose-200 cursor-pointer"
                      id="quick-buy-trigger"
                    >
                      <span className="text-sm">⚡</span>
                      <span>{isTa ? "உடனடி கொள்வனவு" : "Quick Buy"}</span>
                    </button>
                  </div>

                  {showBuySuccessAlert && (
                    <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-3 rounded-xl text-xs font-bold text-center animate-bounce">
                      🎉 {isTa ? "கூடையில் வெற்றிகரமாக சேர்க்கப்பட்டது!" : "Successfully packed under Shopping cart!"}
                    </div>
                  )}
                </div>

                {/* REVIEWS SYSTEM MODULE */}
                <div className="space-y-4 border-t border-zinc-100 pt-4">
                  <h4 className="text-xs font-black uppercase text-zinc-900 tracking-wider flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    {isTa ? "வாடிக்கையாளர் மதிப்புரைகள்" : "Customer Feedback & Reviews"} ({activeProduct.reviews.length})
                  </h4>

                  {/* Review Writer Form */}
                  <form onSubmit={submitReview} className="p-4 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-3">
                    <span className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">{isTa ? "உங்கள் அனுபவத்தை எழுதுங்கள்" : "Insert your review comments"}</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                      <div>
                        <input
                          type="text"
                          value={reviewerName}
                          onChange={(e) => setReviewerName(e.target.value)}
                          placeholder={isTa ? "உங்கள் பெயர்..." : "Your Name..."}
                          className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 outline-none"
                          required
                        />
                      </div>
                      {/* Star scale select */}
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500">{isTa ? "மதிப்பீடு:" : "Rating:"}</span>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewerRating(star)}
                              className="p-0.5 focus:outline-none"
                            >
                              <Star 
                                className={`w-4 h-4 ${
                                  reviewerRating >= star 
                                    ? "text-amber-500 fill-amber-500" 
                                    : "text-zinc-350"
                                }`} 
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <textarea
                        value={reviewerComment}
                        onChange={(e) => setReviewerComment(e.target.value)}
                        placeholder={isTa ? "கருத்துக்களைப் பகிருங்கள்..." : "Comment feedback detail..."}
                        className="w-full bg-white border border-zinc-200 rounded-lg p-2.5 text-xs outline-none h-14 resize-none"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-4 py-2 bg-zinc-900 hover:bg-black text-white text-[10px] font-bold rounded-lg uppercase tracking-wider transition-colors"
                    >
                      {isTa ? "கருத்தைச் சமர்ப்பி" : "Submit Feedback"}
                    </button>
                  </form>

                  {/* Reviews Logs */}
                  <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
                    {activeProduct.reviews.map((rev) => (
                      <div key={rev.id} className="bg-white p-3 rounded-xl border border-zinc-150 text-xs space-y-1 shadow-2xs">
                        <div className="flex justify-between items-center text-zinc-500 font-mono text-[10px]">
                          <span className="font-bold text-zinc-800 uppercase">{rev.reviewerName}</span>
                          <span className="font-semibold text-zinc-400">{rev.date}</span>
                        </div>
                        <div className="flex text-amber-500 text-[10px]">
                          {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}
                        </div>
                        <p className="text-zinc-750 font-medium italic">"{rev.comment}"</p>
                      </div>
                    ))}

                    {activeProduct.reviews.length === 0 && (
                      <p className="text-center text-zinc-400 italic text-[11px] py-4">No reviews written yet! Be the first to share your experience.</p>
                    )}
                  </div>

                </div>

              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

import React, { useState } from "react";
import { Product, Language, ColorVariant, TranslationDict, TAMIL_TRANSLATIONS, ENGLISH_TRANSLATIONS, WebsiteConfig } from "../types";
import ThreeDBoxCanvas from "./ThreeDBoxCanvas";
import { Gift, Plus, Minus, ArrowRight, CheckCircle, ShoppingCart, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface GiftBoxItem {
  product: Product;
  quantity: number;
  selectedColor: ColorVariant;
  selectedSize?: string;
}

interface GiftBoxCustomizerProps {
  lang: Language;
  products: Product[];
  config?: WebsiteConfig; // Dynamically pass down dynamic configurations
  onProceedToCheckout: (
    giftItems: { product: Product; quantity: number; color: string; colorHex: string; size?: string; price: number }[],
    boxName: string,
    boxNote: string,
    boxColor: string,
    wrappingFee: number
  ) => void;
}

export default function GiftBoxCustomizer({
  lang,
  products,
  config,
  onProceedToCheckout,
}: GiftBoxCustomizerProps) {
  // Config states for Box Inscription
  const [boxName, setBoxName] = useState("");
  const [wishNote, setWishNote] = useState("");
  const [boxColor, setBoxColor] = useState<"red" | "black" | "pink" | "white">("red");
  const [isOpen, setIsOpen] = useState(true); // default box open in 3D

  // Packed list items inside this specific Combo Box
  const [packedItems, setPackedItems] = useState<GiftBoxItem[]>([]);

  // Local helper states for active product configuration popup in Customizer
  const [configuringProduct, setConfiguringProduct] = useState<Product | null>(null);
  const [tempColor, setTempColor] = useState<ColorVariant | null>(null);
  const [tempSize, setTempSize] = useState<string>("");

  const isTa = lang === "ta";

  // Rigid Box wrapping premium fee
  const WRAPPING_FEE = config?.wrappingFee !== undefined ? config.wrappingFee : 250;

  // Packed products listing sum calculation
  const itemsSum = packedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalBoxPrice = itemsSum + WRAPPING_FEE;

  const handleOpenConfigurator = (p: Product) => {
    setConfiguringProduct(p);
    setTempColor(p.colors[0] || { name: "Default", hex: "#ff007f" });
    setTempSize(p.sizes && p.sizes.length > 0 ? p.sizes[0] : "");
  };

  const handlePushToBox = () => {
    if (!configuringProduct || !tempColor) return;

    // Check if item instance with exact product, color, size exists
    const existingIndex = packedItems.findIndex(
      (item) =>
        item.product.id === configuringProduct.id &&
        item.selectedColor.hex === tempColor.hex &&
        item.selectedSize === tempSize
    );

    if (existingIndex > -1) {
      const updated = [...packedItems];
      updated[existingIndex].quantity += 1;
      setPackedItems(updated);
    } else {
      setPackedItems([
        ...packedItems,
        {
          product: configuringProduct,
          quantity: 1,
          selectedColor: tempColor,
          selectedSize: tempSize || undefined,
        },
      ]);
    }

    setConfiguringProduct(null);
  };

  const incrementPackedItem = (idx: number) => {
    const updated = [...packedItems];
    updated[idx].quantity += 1;
    setPackedItems(updated);
  };

  const decrementPackedItem = (idx: number) => {
    const updated = [...packedItems];
    if (updated[idx].quantity > 1) {
      updated[idx].quantity -= 1;
      setPackedItems(updated);
    } else {
      setPackedItems(updated.filter((_, i) => i !== idx));
    }
  };

  const handleCheckoutCombo = () => {
    if (packedItems.length === 0) {
      alert(
        isTa
          ? "அன்பு அட்டைப் பெட்டியில் சேர்க்க குறைந்தபட்சம் ஒரு பொருளைத் தேர்ந்தெடுக்கவும்!"
          : "Please packs at least one item into your Gift Box before proceeding to checkout!"
      );
      return;
    }

    if (!boxName.trim()) {
      alert(
        isTa
          ? "அன்புப் பெட்டிக்கு மேல் அச்சிட ஒரு பெயரை உள்ளிடவும்!"
          : "Please write a custom Box inscription Name (e.g. Sukir) before proceeding!"
      );
      return;
    }

    // Format packed items into standard order items
    const formatted = packedItems.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      color: item.selectedColor.name,
      colorHex: item.selectedColor.hex,
      size: item.selectedSize,
      price: item.product.price,
    }));

    onProceedToCheckout(formatted, boxName, wishNote, boxColor, WRAPPING_FEE);
  };

  const totalPackedQuantity = packedItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="font-sans text-neutral-800 space-y-8 p-3" id="gift-box-customizer-viewport">
      
      {/* Title Header */}
      <div className="text-center space-y-2.5 max-w-xl mx-auto">
        <span className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 px-3.5 py-1.5 rounded-full text-[10.5px] text-rose-600 font-extrabold uppercase tracking-widest leading-none">
          <Gift className="w-4 h-4 text-rose-500 animate-bounce" />
          {isTa ? "3D பிரத்தியேக அன்புப் பெட்டி" : "Interactive 3D Gift Box Designer"}
        </span>
        <h2 className="text-3xl font-black text-black">
          {isTa ? "உங்கள் சொந்த அன்புப் பெட்டியை உருவாக்குங்கள்" : "Craft Your Custom 3D Combo Gift Box"}
        </h2>
        <p className="text-xs text-zinc-500 leading-relaxed font-semibold">
          {isTa 
            ? "கீழேயுள்ள வகைகளிலிருந்து பொருட்களைத் தேர்ந்தெடுத்து உங்கள் பெட்டியை அலங்கரித்துக் கொள்ளுங்கள். உங்கள் வாழ்த்துக்கள் 3D அஞ்சல் அட்டை வடிவில் காண்பிக்கப்படும்." 
            : "Choose products across our beautiful catalog, engrave your recipient custom name, insert a heartwarming handwritten note, and orbit the 3D Gift Box preview live!"}
        </p>
      </div>

      {/* Main split display: 3D interactive model on Left, Config panels on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left block 3D Renderer (span 5) */}
        <div className="lg:col-span-5 bg-white border border-zinc-200 p-5 rounded-3xl space-y-4 lg:sticky lg:top-24 select-none">
          <h4 className="text-[10.5px] uppercase font-black tracking-widest text-zinc-400">
            {isTa ? "3D முப்பரிமாணக் காட்சி (நேரடி)" : "Real-time 3D Interactive preview"}
          </h4>

          {/* Interactive Canvas */}
          <ThreeDBoxCanvas
            boxName={boxName}
            wishNote={wishNote}
            boxColor={boxColor}
            isOpen={isOpen}
            selectedProductsCount={totalPackedQuantity}
            enableRialtoRibbons={config?.enableRialtoRibbons !== false}
          />

          {/* Interactive controls */}
          <div className="flex flex-col gap-3 pt-2">
            
            {/* Box Base wrapping colors */}
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-zinc-500">{isTa ? "பெட்டியின் வண்ணம் தேர்ந்தெடு:" : "Choose Gift Warp Color:"}</span>
              <div className="flex gap-2">
                {(["red", "black", "pink", "white"] as const).map((color) => {
                  const colorsHexMap = { red: "#db2777", black: "#18181b", pink: "#f472b6", white: "#fafafa" };
                  return (
                    <button
                      key={color}
                      onClick={() => setBoxColor(color)}
                      className={`w-6 h-6 rounded-full border transition-all hover:scale-110 ${
                        boxColor === color ? "ring-2 ring-rose-500 ring-offset-2 scale-110" : "border-zinc-300"
                      }`}
                      style={{ backgroundColor: colorsHexMap[color] }}
                      title={color}
                    />
                  );
                })}
              </div>
            </div>

            {/* Lid Toggle */}
            <div className="flex items-center justify-between text-xs font-semibold border-t border-zinc-100 pt-3">
              <span className="text-zinc-500">{isTa ? "பரிசுப் பெட்டியின் மூடி:" : "Box Lid Cover controls:"}</span>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className={`px-4 py-1.5 rounded-lg text-[10.5px] font-bold uppercase transition-colors tracking-wide ${
                  isOpen 
                    ? "bg-rose-50 border border-rose-200 text-rose-700" 
                    : "bg-black border border-stone-850 text-white"
                }`}
                id="box-lid-toggle"
              >
                {isOpen ? (isTa ? "மூடியை மூடு" : "Close Lid Cover") : (isTa ? "மூடியைத் திற" : "Open lid cover")}
              </button>
            </div>

          </div>
        </div>

        {/* Right block details forms (span 7) */}
        <div className="lg:col-span-7 space-y-7">
          
          {/* Section 1: Box Custom Text Engraving */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-black uppercase text-rose-900 tracking-wider flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-rose-500" />
              {isTa ? "1. பிரத்தியேக எழுத்துக்கள் வடிவமைப்பு" : "1. Card & Cover Text Customization"}
            </h3>

            <div className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-zinc-500 mb-1.5 font-bold">
                  {isTa ? "பெட்டியின் மேல் அச்சிடவேண்டிய பெயர் (Box Name):" : "Gift Box Cover Holder Name (Inscribed):"}
                </label>
                <input
                  type="text"
                  maxLength={18}
                  value={boxName}
                  onChange={(e) => setBoxName(e.target.value)}
                  placeholder={isTa ? "உதாரணமாக: சுகிர் / அம்மா" : "E.g., To My Best Friend / Sukir"}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-3 text-xs outline-none focus:bg-white focus:border-rose-600 font-semibold"
                  id="gift-box-name-input"
                />
                <p className="text-[10px] text-zinc-400 mt-1 font-medium italic">Max 18 characters. Updates in golden typeface overlay on box lid cover live.</p>
              </div>

              <div>
                <label className="block text-zinc-500 mb-1.5 font-sans font-bold">
                  {isTa ? "வாழ்த்து அட்டைக் குறிப்பு (Wish Note for Postcard):" : "Handwritten Wish Card message:"}
                </label>
                <textarea
                  maxLength={55}
                  value={wishNote}
                  onChange={(e) => setWishNote(e.target.value)}
                  placeholder={isTa ? "அன்பான வாழ்த்துக்கள்... (Postcard message)" : "Write warm wishes here..."}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-3 text-xs outline-none focus:bg-white focus:border-rose-600 h-20 resize-none font-semibold"
                  id="gift-box-note-input"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Choose Products & Pack Boxes */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-150 pb-2.5">
              <div>
                <h3 className="text-xs font-black uppercase text-rose-900 tracking-wider flex items-center gap-1.5">
                  <Gift className="w-4.5 h-4.5 text-rose-500" />
                  {isTa ? "2. பெட்டிக்குள் சேர்க்க வேண்டிய பொருட்கள்" : "2. SELECT LUXURY INVENTORIES TO PACK"}
                </h3>
                <p className="text-[10px] text-zinc-500 mt-1">
                  {isTa ? "தயாரிப்புகளின் பெயர்கள் ஆங்கிலத்திலும், விபரங்கள் தமிழ் தழுவியதாக அமைக்கப்பட்டுள்ளன." : "Product titles are in English, with descriptive narratives only in Tamil."}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Category dresses */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-md uppercase tracking-wider">{isTa ? "ஆடைகள்" : "Dresses & Silks"}</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 font-semibold">
                  {products.filter(p => p.category === "dresses").map(prod => (
                    <div key={prod.id} className="bg-white p-3.5 rounded-2xl border border-zinc-200 flex flex-col justify-between text-xs gap-2 shadow-xs hover:border-zinc-300 transition-all">
                      <div className="space-y-1">
                        <p className="font-extrabold text-neutral-950 leading-tight">{prod.nameEn}</p>
                        <p className="text-[10px] text-rose-600 leading-normal font-bold line-clamp-2">{prod.descriptionTa}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-zinc-100 mt-1">
                        <p className="text-[11px] font-mono text-zinc-900 font-extrabold">Rs. {prod.price.toLocaleString()}</p>
                        <button
                          onClick={() => handleOpenConfigurator(prod)}
                          className="px-2.5 py-1.5 bg-black hover:bg-neutral-800 text-white rounded-lg text-[9.5px] font-extrabold uppercase shrink-0 transition-all hover:scale-105 cursor-pointer"
                        >
                          + Add To Box
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Category beauty */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-zinc-600 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded-md uppercase tracking-wider">{isTa ? "அழகு சாதனங்கள்" : "Essences & Beauty"}</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 font-semibold">
                  {products.filter(p => p.category === "beauty").map(prod => (
                    <div key={prod.id} className="bg-white p-3.5 rounded-2xl border border-zinc-200 flex flex-col justify-between text-xs gap-2 shadow-xs hover:border-zinc-300 transition-all">
                      <div className="space-y-1">
                        <p className="font-extrabold text-neutral-950 leading-tight">{prod.nameEn}</p>
                        <p className="text-[10px] text-rose-600 leading-normal font-bold line-clamp-2">{prod.descriptionTa}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-zinc-100 mt-1">
                        <p className="text-[11px] font-mono text-zinc-900 font-extrabold">Rs. {prod.price.toLocaleString()}</p>
                        <button
                          onClick={() => handleOpenConfigurator(prod)}
                          className="px-2.5 py-1.5 bg-black hover:bg-neutral-800 text-white rounded-lg text-[9.5px] font-extrabold uppercase shrink-0 transition-all hover:scale-105 cursor-pointer"
                        >
                          + Add To Box
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Category organic */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-zinc-600 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded-md uppercase tracking-wider">{isTa ? "இயற்கை உணவுகள்" : "Organic Superfoods"}</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 font-semibold">
                  {products.filter(p => p.category === "organic").map(prod => (
                    <div key={prod.id} className="bg-white p-3.5 rounded-2xl border border-zinc-200 flex flex-col justify-between text-xs gap-2 shadow-xs hover:border-zinc-300 transition-all">
                      <div className="space-y-1">
                        <p className="font-extrabold text-neutral-950 leading-tight">{prod.nameEn}</p>
                        <p className="text-[10px] text-rose-600 leading-normal font-bold line-clamp-2">{prod.descriptionTa}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-zinc-100 mt-1">
                        <p className="text-[11px] font-mono text-zinc-900 font-extrabold">Rs. {prod.price.toLocaleString()}</p>
                        <button
                          onClick={() => handleOpenConfigurator(prod)}
                          className="px-2.5 py-1.5 bg-black hover:bg-neutral-800 text-white rounded-lg text-[9.5px] font-extrabold uppercase shrink-0 transition-all hover:scale-105 cursor-pointer"
                        >
                          + Add To Box
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Configuration Overlay Model Dialog */}
          {configuringProduct && tempColor && (
            <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white border border-gray-200 rounded-3xl w-full max-w-sm p-6 space-y-5 animate-in zoom-in-95 duration-200 shadow-2xl relative">
                <div className="flex justify-between items-center border-b border-zinc-100 pb-2">
                  <span className="text-[9.5px] font-extrabold text-rose-600 uppercase tracking-widest leading-none">PACK ITEM PARAMETERS</span>
                  <button onClick={() => setConfiguringProduct(null)} className="p-1 text-zinc-400 hover:text-black hover:bg-zinc-100 rounded-full">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-xs">
                  <h4 className="text-base font-extrabold text-zinc-950">
                    {configuringProduct.nameEn}
                  </h4>
                  <p className="text-xs font-mono font-bold text-zinc-600 mt-1">
                    Price: Rs. {configuringProduct.price.toLocaleString()}
                  </p>
                </div>

                {/* Color Selector */}
                <div className="text-xs space-y-1.5">
                  <span className="block text-zinc-500 mb-1">{isTa ? "வர்ணம் தேர்வுசெய்க:" : "Select Color Variant:"}</span>
                  <div className="flex flex-wrap gap-2">
                    {configuringProduct.colors.map((col, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setTempColor(col)}
                        className={`px-3 py-1.5 border rounded-lg flex items-center gap-1.5 font-semibold uppercase text-[10px] transition-all ${
                          tempColor.hex === col.hex 
                            ? "bg-rose-50 border-rose-500 text-rose-700 ring-1 ring-rose-500" 
                            : "bg-white border-zinc-200 hover:border-zinc-300 text-zinc-800"
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full border border-black/10 inline-block shrink-0" style={{ backgroundColor: col.hex }} />
                        <span>{col.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size Selector for dresses */}
                {configuringProduct.category === "dresses" && configuringProduct.sizes && (
                  <div className="text-xs space-y-1.5">
                    <span className="block text-zinc-500 mb-1">{isTa ? "ஆடைகளின் அளவுகள் (Dresses Size):" : "Clothing Size:"}</span>
                    <div className="flex gap-1.5 overflow-x-auto whitespace-nowrap">
                      {configuringProduct.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setTempSize(sz)}
                          className={`w-11 py-1.5 border rounded-lg text-[10px] font-bold transition-all ${
                            tempSize === sz 
                              ? "bg-rose-600 border-rose-600 text-white shadow-sm" 
                              : "bg-white border-zinc-200 hover:border-zinc-300 text-zinc-700"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handlePushToBox}
                  className="w-full bg-black hover:bg-neutral-900 text-white rounded-xl py-3 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 shadow-md"
                >
                  <ShoppingCart className="w-4 h-4 text-pink-400" />
                  <span>{isTa ? "பெட்டியில் அமுக்கு" : "Pack under Inside Box"}</span>
                </button>
              </div>
            </div>
          )}

          {/* Section 3: Packed Items Breakdown inside the Gift Box */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-black uppercase text-zinc-900 tracking-wider flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              {isTa ? "3. தற்பொழுது பெட்டியிலுள்ள பொருட்கள்" : "3. GORGEOUS INVENTORIES INSIDE BOX"}
            </h3>

            {packedItems.length === 0 ? (
              <p className="text-xs text-zinc-400 italic text-center py-4">
                {isTa ? "உங்கள் அன்புப் பெட்டி வெறுமையாக உள்ளது! தயாரிப்புகளைத் தேர்ந்தெடுத்து சேர்க்கவும்." : "Your Gift Box is empty! Choose beautiful catalog above to pack in."}
              </p>
            ) : (
              <motion.div layout className="space-y-3">
                {packedItems.map((item, idx) => (
                  <div 
                    key={idx} 
                    className="bg-white p-3.5 border border-zinc-200 rounded-2xl flex items-center justify-between text-xs font-semibold"
                  >
                    <div>
                      <p className="text-neutral-950 uppercase font-black">{item.product.nameEn}</p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10.5px] text-zinc-500">
                        {item.selectedSize && (
                          <span className="bg-zinc-100 border border-zinc-150 rounded px-1.5 py-0.5 text-[9.5px]">
                            SZ: {item.selectedSize}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full border border-black/10 inline-block shrink-0" style={{ backgroundColor: item.selectedColor.hex }} />
                          {item.selectedColor.name}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Pricing */}
                      <span className="font-mono text-zinc-950">
                        Rs. {(item.product.price * item.quantity).toLocaleString()}
                      </span>

                      {/* Add / Remove selectors */}
                      <div className="flex items-center gap-1.5 bg-zinc-50 border border-zinc-150 rounded-xl p-1">
                        <button 
                          onClick={() => decrementPackedItem(idx)}
                          className="p-1 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-zinc-200"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center font-bold text-zinc-900">{item.quantity}</span>
                        <button 
                          onClick={() => incrementPackedItem(idx)}
                          className="p-1 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-zinc-200"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Subtotals & box wrapping surcharge */}
                <div className="border-t border-zinc-205 pt-4 space-y-2.5 max-w-xs ml-auto text-xs">
                  <div className="flex justify-between text-zinc-500 font-semibold">
                    <span>{isTa ? "பொருட்களின் உத்தேசத் தொகை:" : "Accumulated Items:"}</span>
                    <span className="font-mono text-zinc-900">Rs. {itemsSum.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-zinc-500 font-semibold">
                    <span>
                      {isTa ? "அன்பு அட்டைப்பெட்டி கட்டணம்:" : "Rigid Gift wrapping Box fee:"}
                      <br />
                      <span className="text-[10px] text-zinc-400">({isTa ? "வாழ்த்து அட்டையுடன்" : "With wish card & premium shredding"})</span>
                    </span>
                    <span className="font-mono text-zinc-900">Rs. {WRAPPING_FEE.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-zinc-300 pt-3 text-sm font-black text-black">
                    <span className="text-rose-600">{isTa ? "மொத்தப் பெட்டித் தொகை (Total Box):" : "Total Box Value:"}</span>
                    <span className="font-mono text-base font-extrabold text-black">Rs. {totalBoxPrice.toLocaleString()}</span>
                  </div>
                </div>

                {/* Checkout Trigger */}
                <div className="pt-4 flex justify-end">
                  <button
                    onClick={handleCheckoutCombo}
                    className="w-full sm:w-auto px-6 py-4 bg-black hover:bg-neutral-900 border border-neutral-800 text-white rounded-2xl text-xs font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-100 hover:scale-103"
                    id="combo-gift-box-checkout-trigger"
                  >
                    <span>{isTa ? "பெட்டியுடன் செக் அவுட் செய்க" : "Proceed to Checkout with Box"}</span>
                    <ArrowRight className="w-4 h-4 text-pink-400" />
                  </button>
                </div>

              </motion.div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}

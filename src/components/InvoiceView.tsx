import React, { useEffect } from "react";
import { Order, Language } from "../types";
import { Printer, CheckCircle, Gift, Phone, MapPin, Clipboard, Download } from "lucide-react";

interface InvoiceViewProps {
  order: Order;
  lang: Language;
  onClose: () => void;
  shopName: string;
}

export default function InvoiceView({ order, lang, onClose, shopName }: InvoiceViewProps) {
  
  useEffect(() => {
    // Automatically trigger print dialog once component mounts and layout is painted
    const timer = setTimeout(() => {
      window.print();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadReceipt = () => {
    const rawContent = `=============================================
             ${shopName.toUpperCase()} LUXURY STORE
                   INVOICE RECEIPT
=============================================
Order ID: #${order.id}
Date: ${new Date(order.date).toLocaleString()}
Status: ${order.status}

RECIPIENT & ADDRESS INFORMATION:
---------------------------------------------
Name: ${order.customerName}
Phone: +94 ${order.phone} ${order.altPhone ? ` / +94 ${order.altPhone}` : ""}
Address: ${order.address}
${order.landmark ? `Landmark: ${order.landmark}` : ""}
${order.email ? `Email: ${order.email}` : ""}

DELIVERY CONFIGURATION:
---------------------------------------------
District: ${order.district}
Method: ${order.isGiftBox ? "Premium 3D Gift Box" : "Standard Registered Parcel"}
${order.giftBoxName ? `Printed Name: ${order.giftBoxName}` : ""}
${order.giftBoxNote ? `Wish Card: ${order.giftBoxNote}` : ""}

ITEMIZED ORDER BREAKDOWN:
---------------------------------------------
${order.items.map(item => `- ${item.productNameEn} (Size: ${item.size || "N/A"}, Color: ${item.color}) x ${item.quantity} [Rs. ${(item.price * item.quantity).toLocaleString()}]`).join("\n")}

---------------------------------------------
Items Subtotal: Rs. ${order.subtotal.toLocaleString()}
Delivery Fee:   Rs. ${order.deliveryCharge.toLocaleString()}
---------------------------------------------
Grand Total:    Rs. ${order.total.toLocaleString()}
=============================================
      Thank you for shopping luxurious products with LIT!
          Contact WhatsApp support for inquiries.
=============================================`;

    const blob = new Blob([rawContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `LIT_Invoice_${order.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const isTa = lang === "ta";

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      id="invoice-modal-overlay"
    >
      <div 
        className="bg-white border border-gray-200 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]"
        id="invoice-modal-content"
      >
        {/* Top Control Bar (Hidden when printing via global print class) */}
        <div className="bg-zinc-50 px-6 py-4 border-b border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-sm text-zinc-800">
              {isTa ? "ஆர்டர் வெற்றிகரமாக பதிவுசெய்யப்பட்டது!" : "Order Placed Successfully!"}
            </h3>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Download Text Receipt */}
            <button
              onClick={handleDownloadReceipt}
              className="px-3.5 py-2 bg-zinc-950 hover:bg-neutral-900 border border-zinc-800 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-sm"
              title="Download text copy of the receipt"
              id="download-text-receipt-btn"
            >
              <Download className="w-4 h-4 text-pink-400" />
              <span>{isTa ? "பதிவிறக்குக (.txt)" : "Download Receipt"}</span>
            </button>
            {/* Print Trigger */}
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm shadow-rose-100"
              id="print-invoice-action-btn"
            >
              <Printer className="w-4 h-4" />
              {isTa ? "அச்சிடுக / PDF" : "Print / PDF"}
            </button>
            <button
              onClick={onClose}
              className="px-3.5 py-2 hover:bg-zinc-200 text-zinc-500 rounded-xl text-xs font-bold transition-all"
              id="close-invoice-action-btn"
            >
              {isTa ? "மூடுக" : "Close"}
            </button>
          </div>
        </div>

        {/* Printable Area - framed cleanly */}
        <div 
          className="flex-1 overflow-y-auto p-6 md:p-8 print:p-0 print:overflow-visible text-zinc-900"
          id="printable-invoice-body"
        >
          {/* Custom style injection for precise full-page print control */}
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              body * {
                visibility: hidden;
              }
              #printable-invoice-body, #printable-invoice-body * {
                visibility: visible;
              }
              #printable-invoice-body {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0;
                padding: 20px !important;
                background: white !important;
                color: black !important;
              }
              .print\\:hidden {
                display: none !important;
              }
            }
          `}} />

          {/* Invoice Header details */}
          <div className="flex flex-col md:flex-row md:justify-between border-b border-zinc-200 pb-6 gap-4">
            <div>
              <div className="text-3xl font-extrabold tracking-widest text-black flex items-center gap-2">
                <span className="bg-rose-600 text-white px-2.5 py-0.5 rounded-lg text-2xl">L</span>
                <span>LIT</span>
              </div>
              <p className="text-xs text-zinc-500 font-semibold mt-1 tracking-wider uppercase">
                {isTa ? "உயர்தர பாரம்பரிய ஆடைகள் & இயற்கை பொருட்கள்" : "Premium Designer Dresses & Organic Superfoods"}
              </p>
              <span className="inline-block mt-3 bg-zinc-100 border border-zinc-200/80 px-2 py-0.5 rounded-md text-[10px] text-zinc-600 font-mono">
                DATE: {new Date(order.date).toLocaleDateString()}
              </span>
            </div>

            <div className="md:text-right">
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                {isTa ? "பற்றுச்சீட்டு" : "INVOICE STATEMENT"}
              </span>
              <h2 className="text-xl font-mono font-bold text-zinc-900 mt-2">
                #{order.id}
              </h2>
              <p className="text-xs text-zinc-500 font-semibold mt-0.5">
                {isTa ? "ஆர்டர் நிலை:" : "Status:"} <span className="text-emerald-700 font-bold">{order.status}</span>
              </p>
            </div>
          </div>

          {/* Delivery & Customer Info Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-b border-zinc-100">
            <div>
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                {isTa ? "வாடிக்கையாளர் & முகவரி" : "Recipient & Address Information"}
              </h4>
              <div className="mt-3.5 space-y-2 text-xs font-medium text-zinc-700">
                <p className="text-sm font-extrabold text-black uppercase tracking-wide">
                  {order.customerName}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-zinc-400" />
                  +94 {order.phone} {order.altPhone ? ` / +94 ${order.altPhone}` : ""}
                </p>
                <div className="bg-zinc-50 p-2.5 rounded-xl border border-zinc-150 text-zinc-600 leading-relaxed font-mono">
                  {order.address}
                </div>
                {order.landmark && (
                  <p className="text-zinc-500 text-[11px] font-semibold">
                    📍 {isTa ? "அருகிலுள்ள இடம்:" : "Landmark:"} <span className="text-zinc-700">{order.landmark}</span>
                  </p>
                )}
                {order.email && (
                  <p className="text-zinc-500">
                    📧 {order.email}
                  </p>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                <Clipboard className="w-3.5 h-3.5 text-zinc-500" />
                {isTa ? "விநியோக விபரங்கள்" : "Delivery Configuration"}
              </h4>
              <div className="mt-3 text-xs space-y-2 text-zinc-700 font-medium">
                <div>
                  <span className="text-zinc-400">{isTa ? "மாவட்டம்:" : "District / Location:"}</span>
                  <p className="font-extrabold text-black uppercase mt-0.5">{order.district}</p>
                </div>
                <div>
                  <span className="text-zinc-400">{isTa ? "முறைமை:" : "Method:"}</span>
                  <p className="font-bold text-zinc-800 mt-0.5">
                    {order.isGiftBox 
                      ? (isTa ? "📦 பிரீமியம் 3D அன்புப் பெட்டி" : "📦 Premium 3D Combo Box Pack") 
                      : (isTa ? "🚚 தரப்படுத்தப்பட்ட கூரியர் அஞ்சல்" : "🚚 Standard Registered Parcel Service")}
                  </p>
                </div>
                {order.customNote && (
                  <div className="mt-1 bg-rose-50/50 p-2 rounded-lg border border-rose-100 text-[11px] text-zinc-600">
                    <strong>{isTa ? "வாடிக்கையாளர் குறிப்பு:" : "Customer Note:"}</strong> {order.customNote}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Render 3D Gift Box variables if applicable */}
          {order.isGiftBox && (
            <div className="bg-gradient-to-r from-rose-50 via-white to-pink-50 p-4 border border-rose-100 rounded-2xl my-5">
              <h4 className="text-xs font-bold text-rose-900 uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
                <Gift className="w-4 h-4 text-rose-500 animate-pulse" />
                {isTa ? "பிரத்தியேக 3D அன்புப் பெட்டி விபரங்கள்" : "Customized 3D Gift Box parameters"}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs text-rose-950">
                <div className="bg-white/80 p-2.5 rounded-lg border border-pink-100">
                  <span className="text-[10px] text-rose-400 font-bold uppercase block">{isTa ? "பெட்டியில் எழுதப்பட்ட பெயர்:" : "Name printed on Box:"}</span>
                  <span className="text-sm font-bold block text-zinc-950 mt-1">✨ {order.giftBoxName || "No Name"}</span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-lg border border-pink-100">
                  <span className="text-[10px] text-rose-400 font-bold uppercase block">{isTa ? "அன்பு அட்டை வாழ்த்துரை:" : "Wish Card message:"}</span>
                  <span className="font-mono text-zinc-800 text-xs italic block mt-1">"{order.giftBoxNote || "Best Wishes!"}"</span>
                </div>
              </div>
            </div>
          )}

          {/* Sorted Bill Items Table */}
          <div className="mt-6">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">
              {isTa ? "ஆர்டர் செய்யப்பட்ட பொருட்கள்" : "Itemized Order Breakdown"}
            </h4>
            <div className="border border-zinc-150 rounded-2xl overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-150 font-bold text-zinc-700">
                  <tr>
                    <th className="p-3">{isTa ? "பொருளின் விபரம்" : "Product details"}</th>
                    <th className="p-3 text-center">{isTa ? "அளவு / வர்ணம்" : "Size/Color"}</th>
                    <th className="p-3 text-center">{isTa ? "எண்ணிக்கை" : "Qty"}</th>
                    <th className="p-3 text-right">{isTa ? "இறுதி விலை" : "Subtotal"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-150 text-zinc-800">
                  {order.items.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50/50 transition-colors">
                      <td className="p-3">
                        <div className="font-semibold text-zinc-950">
                          {isTa ? item.productNameTa : item.productNameEn}
                        </div>
                        <div className="text-[10px] text-zinc-400 font-medium">Class: {item.category}</div>
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex flex-col items-center gap-0.5">
                          {item.size && (
                            <span className="bg-zinc-100 border border-zinc-205 px-1.5 py-0.5 rounded text-[9.5px] font-bold text-zinc-700">
                              SZ: {item.size}
                            </span>
                          )}
                          <span className="flex items-center gap-1 mt-1 text-[10px]">
                            <span 
                              className="w-2.5 h-2.5 rounded-full border border-black/20" 
                              style={{ backgroundColor: item.colorHex }} 
                            />
                            {item.color}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-center font-bold text-zinc-900">{item.quantity}</td>
                      <td className="p-3 text-right font-mono font-bold text-black">
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pricing Totals Section */}
          <div className="mt-6 flex flex-col items-end gap-2.5 max-w-sm ml-auto border-t border-zinc-200 pt-6">
            <div className="flex justify-between w-full text-xs text-zinc-500 font-medium">
              <span>{isTa ? "பொருட்களின் தொகை (Subtotal):" : "Items Subtotal:"}</span>
              <span className="font-mono font-semibold text-zinc-900">Rs. {order.subtotal.toLocaleString()}</span>
            </div>
            
            <div className="flex justify-between w-full text-xs text-zinc-500 font-medium">
              <span>
                {isTa ? "விநியோகக் கட்டணம் (Delivery Charge):" : "Parcel Delivery Fee:"}
                <br />
                <span className="text-[10px] text-zinc-400">({order.district})</span>
              </span>
              <span className="font-mono font-semibold text-zinc-900">
                {order.deliveryCharge > 0 ? `Rs. ${order.deliveryCharge.toLocaleString()}` : "FREE"}
              </span>
            </div>

            {/* Total Payment */}
            <div className="flex justify-between w-full text-sm font-bold border-t border-dashed border-zinc-300 pt-3 text-black">
              <span className="text-rose-600">{isTa ? "மொத்தத் தொகை (Grand Total):" : "Grand Total Payable:"}</span>
              <span className="font-mono text-base font-extrabold text-black">
                Rs. {order.total.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Disclaimer / Thank You Note */}
          <div className="mt-8 text-center border-t border-zinc-150 pt-6 text-[11px] text-zinc-500 space-y-1">
            <span className="font-bold text-rose-600">💖 {isTa ? "எங்களுடன் வாங்கியமைக்கு மிக்க நன்றி!" : "Thank You for choosing LIT!"} 💖</span>
            <p className="font-medium">{isTa ? "ஆர்டர்கள் தொடர்பான கேள்விகளுக்கு வாட்ஸ்அப் அல்லது நேரடி அரட்டை மூலம் எங்களை அழைக்கவும்." : "In case of delivery questions, please message us on WhatsApp with your Order Code."}</p>
            <p className="font-mono text-[9px] text-zinc-400">LIT eCommerce Sri Lanka / South India | Generated via Browser IndexedDB Secure Storage.</p>
          </div>

        </div>
      </div>
    </div>
  );
}

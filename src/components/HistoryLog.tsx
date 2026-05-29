import React, { useState } from "react";
import { Order, Language } from "../types";
import { Search, History, Ticket, ArrowUpRight } from "lucide-react";

interface HistoryLogProps {
  lang: Language;
  orders: Order[];
  onSelectOrderInvoice: (o: Order) => void;
}

export default function HistoryLog({ lang, orders, onSelectOrderInvoice }: HistoryLogProps) {
  const [searchInput, setSearchInput] = useState("");
  const [searched, setSearched] = useState(false);
  
  const isTa = lang === "ta";

  // Filter orders related to that typed email or phone number
  const userOrders = orders.filter((o) => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return false;

    // Check email match
    const emailMatch = o.email?.trim().toLowerCase() === q;

    // Normalizing characters digits to match phone numbers
    const cleanQ = q.replace(/[^0-9+]/g, "");
    const cleanPhone = o.phone ? o.phone.replace(/[^0-9+]/g, "") : "";
    const cleanAltPhone = o.altPhone ? o.altPhone.replace(/[^0-9+]/g, "") : "";

    // Exact or subset phone matches (e.g. 0765471361 inside "0765471361 / 0779272181")
    const phoneMatch = cleanPhone && cleanQ && (cleanPhone.includes(cleanQ) || cleanQ.includes(cleanPhone));
    const altPhoneMatch = cleanAltPhone && cleanQ && (cleanAltPhone.includes(cleanQ) || cleanQ.includes(cleanAltPhone));

    return emailMatch || phoneMatch || altPhoneMatch || (o.phone?.trim() === searchInput.trim());
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearched(true);
    }
  };

  return (
    <div className="font-sans bg-white min-h-[70vh] text-neutral-800 max-w-4xl mx-auto p-4 space-y-6" id="customer-order-history-viewport">
      
      {/* Title */}
      <div className="text-center space-y-2 max-w-lg mx-auto">
        <span className="inline-flex items-center gap-1 bg-zinc-100 border border-zinc-200 px-3 py-1 rounded-full text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest block mx-auto">
          <History className="w-4 h-4 text-pink-500" />
          {isTa ? "உங்கள் ஆர்டர் விபரங்கள்" : "Recipient Order History Log"}
        </span>
        <h2 className="text-2xl font-black text-black">
          {isTa ? "கொள்வனவு வரலாறு கண்காணிப்பு" : "Track & Query Your Orders"}
        </h2>
        <p className="text-xs text-zinc-500 font-semibold leading-relaxed">
          {isTa 
            ? "முன்னர் ஆர்டர் செய்யும்போது வழங்கிய மின்னஞ்சல் முகவரி அல்லது தொலைபேசி இலக்கத்தை உள்ளிட்டு உங்களின் பார்சல் பயண நிலையை அறியவும்." 
            : "Simply lookup orders status and load past printable invoices using the email address or phone number synchronized with checkout."}
        </p>
      </div>

      {/* Email / Phone Search input form */}
      <form onSubmit={handleSearch} className="bg-zinc-50 border border-zinc-200/80 p-6 rounded-3xl max-w-md mx-auto space-y-4">
        <div className="text-xs font-medium">
          <label className="block text-zinc-500 mb-1.5">
            {isTa ? "மின்னஞ்சல் அல்லது தொலைபேசி இலக்கம்:" : "Your Billing Email or Phone Number:"}
          </label>
          <div className="relative">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={isTa ? "மின்னஞ்சல் அல்லது தொலைபேசி..." : "e.g., kunarasasulaksan@gmail.com / 0765471361"}
              className="w-full bg-white border border-zinc-200 rounded-xl pl-9 pr-4 py-3 text-xs outline-none focus:bg-white focus:border-rose-600 font-semibold font-mono"
              required
              id="history-lookup-query"
            />
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5" />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-black hover:bg-neutral-900 border border-neutral-800 text-white rounded-xl py-3.5 text-xs font-extrabold tracking-widest uppercase transition-all shadow-md shadow-pink-100"
          id="history-lookup-submit"
        >
          {isTa ? "விபரங்களைத் தேடுக" : "Query History Now"}
        </button>
      </form>

      {/* Search results */}
      {searched && (
        <div className="space-y-4 pt-4 animate-in fade-in slide-in-from-bottom-2 duration-250">
          <h3 className="text-xs font-black uppercase text-zinc-400 tracking-wider">
            {isTa ? "கண்டறியப்பட்ட ஆர்டர்கள்" : "Registered Billing Statements Found"} ({userOrders.length})
          </h3>

          <div className="space-y-3.5">
            {userOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white hover:bg-zinc-50/50 transition-all border border-zinc-200 p-4.5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer shadow-sm text-xs"
                onClick={() => onSelectOrderInvoice(ord)}
                title="View Invoice Sheet"
                id={`history-row-${ord.id}`}
              >
                <div className="space-y-1.5 text-neutral-600 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-zinc-800 font-bold uppercase tracking-wide text-sm">#{ord.id}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[9.5px] font-extrabold tracking-wider uppercase text-white ${
                      ord.status === "Pending" ? "bg-rose-500" :
                      ord.status === "Packing" ? "bg-amber-500" :
                      ord.status === "Shipped" ? "bg-blue-500" :
                      ord.status === "Delivered" ? "bg-emerald-500" :
                      "bg-zinc-500"
                    }`}>
                      {ord.status}
                    </span>
                  </div>
                  <p className="text-[10.5px]">Recipient: <strong className="text-black uppercase text-xs">{ord.customerName}</strong></p>
                  <p className="text-[10px] text-zinc-400">Date Ordered: {new Date(ord.date).toLocaleDateString()}</p>
                </div>

                <div className="flex items-center justify-between md:text-right md:flex-col gap-2 border-t md:border-none pt-2.5 md:pt-0">
                  <div>
                    <span className="text-[10px] text-zinc-400 block font-bold uppercase">{isTa ? "பொருட்கள்: " : "Items: "}{ord.items.length}</span>
                    <span className="text-sm font-mono font-black text-black block mt-0.5">Rs. {ord.total.toLocaleString()}</span>
                  </div>

                  <span className="inline-flex items-center gap-1 bg-rose-55 hover:bg-rose-100 text-rose-600 px-3 py-1.5 rounded-xl font-bold font-mono tracking-widest text-[9.5px] transition-colors border border-rose-100">
                    <span>VIEW INVOICE</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />
                  </span>
                </div>
              </div>
            ))}

            {userOrders.length === 0 && (
              <p className="text-center text-zinc-400 italic py-8 border border-dashed border-zinc-200 rounded-3xl bg-zinc-50/50">
                {isTa ? "வழங்கப்பட்ட தகவல் உகந்த முந்தைய ஆர்டர்கள் எதுவும் இல்லை." : "No orders matching this email or phone number have been registered yet under this browser memory."}
              </p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

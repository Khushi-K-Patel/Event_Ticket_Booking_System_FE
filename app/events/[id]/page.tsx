"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { SectionAvailability } from "@/types/types";

export default function EventDetail({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [availability, setAvailability] = useState<SectionAvailability[]>([]);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
    const [discount, setDiscount] = useState(false);

    // Form state
    const [selectedSection, setSelectedSection] = useState("");
    const [selectedRow, setSelectedRow] = useState("");
    const [quantity, setQuantity] = useState(0);
    const [showModal, setShowModal] = useState(false);

    const fetchAvailability = () => {
        api.getEventAvailability(id)
            .then((data) => {
                setAvailability(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Page error:", err);
                router.push("/");
            });
    };

    useEffect(() => {
        fetchAvailability();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);


    const section = availability.find(s => s.name === selectedSection);
    const row = section?.rows.find(r => r.name === selectedRow);
    const availableSeats = row?.availableSeats || 0;
    const isOverCapacity = quantity > availableSeats && selectedRow !== "";

    const resetForm = () => {
        setSelectedSection("");
        setSelectedRow("");
        setQuantity(0);
        setDiscount(false);
        fetchAvailability();
    };

    const handlePurchase = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSection || !selectedRow || quantity < 1) {
            setMessage({ text: "Please select section, row and at least 1 ticket", type: "error" });
            return;
        }

        if (isOverCapacity) {
            setMessage({ text: `Cannot book more than ${availableSeats} available seats`, type: "error" });
            return;
        }

        setBooking(true);
        setMessage(null);
        setDiscount(false);

        try {
            const data = await api.purchaseTickets(id, {
                sectionName: selectedSection,
                rowName: selectedRow,
                quantity
            });
            console.log("DATA", data);

            if (data.success) {
                setMessage({ text: data.message, type: "success" });
                setDiscount(data.groupDiscount);
                setShowModal(true);
                fetchAvailability();
            } else {
                setMessage({ text: data.message, type: "error" });
                setShowModal(true);
            }
        } catch (err) {
            console.log(err);
            setMessage({ text: "Network error", type: "error" });
            setShowModal(true);
        } finally {
            setBooking(false);
        }
    };

    const renderSeats = () => {
        if (!row) return null;

        const total = row.totalSeats;
        const booked = row.bookedSeats;
        const seats = [];

        for (let i = 1; i <= total; i++) {
            let bgColor = "bg-white border-gray-300 shadow-sm"; // Available
            let label = "Available";

            if (i <= booked) {
                bgColor = "bg-gray-400 border-gray-400"; // Booked
                label = "Booked";
            } else if (quantity > 0 && i <= booked + quantity && !isOverCapacity) {
                bgColor = "bg-green-500 border-green-500 shadow-md transform scale-105"; // Selection
                label = "Selecting";
            }

            seats.push(
                <div
                    key={i}
                    title={label}
                    className={`w-6 h-6 sm:w-8 sm:h-8 rounded-md border-2 ${bgColor} transition-all duration-300 ease-in-out`}
                />
            );
        }

        return (
            <div className="mt-12 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-end">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Seat Map</h3>
                        <p className="text-sm text-gray-500">{selectedSection} • {selectedRow}</p>
                    </div>
                    <div className="flex gap-4 text-xs font-semibold">
                        <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 bg-white border-2 border-gray-300 rounded-sm"></div>
                            <span>Available</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 bg-gray-400 border-2 border-gray-400 rounded-sm"></div>
                            <span>Booked</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 bg-green-500 border-2 border-green-500 rounded-sm"></div>
                            <span>Selection</span>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2.5 p-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 justify-start items-center min-h-30">
                    {seats}
                </div>

                <p className="text-center text-xs text-gray-400 italic">
                    Grid represents {selectedSection} - {selectedRow} layout ({row.totalSeats} total seats)
                </p>
            </div>
        );
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-pulse flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin"></div>
                <p className="text-indigo-600 font-medium">Scanning availability...</p>
            </div>
        </div>
    );

    return (
        <main className="min-h-screen p-6 sm:p-12 bg-[#F8FAFC] text-gray-900">
            {/* Modal Overlay */}
            {showModal && message && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-4xl p-10 max-w-sm w-full shadow-2xl transform animate-in zoom-in-95 duration-300 text-center relative overflow-hidden">
                        <div className={`absolute top-0 left-0 w-full h-2 ${message.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>

                        <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center text-4xl mb-6 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'
                            }`}>
                            {message.type === 'success' ? '✓' : '✕'}
                        </div>

                        <h2 className={`text-2xl font-black mb-4 ${message.type === 'success' ? 'text-emerald-900' : 'text-rose-900'
                            }`}>
                            {message.type === 'success' ? 'Success!' : 'Oops!'}
                        </h2>

                        <p className="text-gray-600 font-medium mb-8 leading-relaxed">
                            {message.text}
                        </p>

                        {message.type === 'success' && discount && (
                            <div className="mb-8 p-4 bg-indigo-50 border border-indigo-100 rounded-2xl">
                                <span className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Benefit Applied</span>
                                <span className="block text-xl font-black text-indigo-700">10% Off Group Reward</span>
                            </div>
                        )}

                        <button
                            onClick={() => {
                                setShowModal(false);
                                resetForm();
                            }}
                            className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-black transition-all hover:scale-[1.02] active:scale-95 shadow-lg"
                        >
                            Got it
                        </button>
                    </div>
                </div>
            )}

            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <Link href="/" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold transition-colors group">
                        <span className="group-hover:-translate-x-1 transition-transform">←</span>
                        Back to Events
                    </Link>
                </div>

                <div className="grid lg:grid-cols-5 gap-8">
                    {/* Left: Booking Form */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600"></div>
                            <h2 className="text-2xl font-bold mb-6">Book Your Place</h2>

                            <form onSubmit={handlePurchase} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Section</label>
                                    <select
                                        className="w-full p-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                                        value={selectedSection}
                                        onChange={(e) => {
                                            setSelectedSection(e.target.value);
                                            setSelectedRow("");
                                            setMessage(null);
                                        }}
                                    >
                                        <option value="">Select Section</option>
                                        {availability.map(s => (
                                            <option key={s.name} value={s.name}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Row</label>
                                    <select
                                        className="w-full p-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium disabled:opacity-50"
                                        value={selectedRow}
                                        onChange={(e) => {
                                            setSelectedRow(e.target.value);
                                            setMessage(null);
                                        }}
                                        disabled={!selectedSection}
                                    >
                                        <option value="">Select Row</option>
                                        {availability.find(s => s.name === selectedSection)?.rows.map(r => (
                                            <option key={r.name} value={r.name}>
                                                Row {r.name} ({r.availableSeats} Left)
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Ticket Quantity</label>
                                    <input
                                        type="number"
                                        className={`w-full p-3 bg-gray-50 border-0 rounded-xl focus:ring-2 transition-all font-bold ${isOverCapacity ? 'focus:ring-red-500 bg-red-50 text-red-700' : 'focus:ring-indigo-500'
                                            }`}
                                        min="0"
                                        value={quantity}
                                        onChange={(e) => {
                                            setQuantity(parseInt(e.target.value) || 0);
                                            setMessage(null);
                                        }}
                                    />
                                    {isOverCapacity && (
                                        <p className="text-red-500 text-[11px] mt-2 font-bold uppercase tracking-tight flex items-center gap-1">
                                            <span>⚠️</span> Exceeds available seats ({availableSeats} left)
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={!selectedRow || isOverCapacity || booking || quantity < 1}
                                    className={`w-full py-4 rounded-xl font-black text-sm uppercase tracking-widest transition-all shadow-lg ${!selectedRow || isOverCapacity || booking || quantity < 1
                                        ? "bg-gray-200 text-gray-400 cursor-not-allowed opacity-60 shadow-none"
                                        : "bg-indigo-600 text-white hover:bg-indigo-700 hover:-translate-y-0.5"
                                        }`}
                                >
                                    {booking ? "Sealing the deal..." : "Confirm Purchase"}
                                </button>
                            </form>
                        </div>

                        {/* Availability Overview List */}
                        <div className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
                            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="text-indigo-600">📊</span>
                                Availability Stats
                            </h3>
                            <div className="space-y-6">
                                {availability.map((sec) => (
                                    <div key={sec.name} className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-black uppercase tracking-widest text-gray-400">{sec.name}</span>
                                            <span className="text-[10px] font-bold px-2 py-0.5 bg-gray-100 rounded-full text-gray-500">
                                                {sec.rows.reduce((acc, r) => acc + r.availableSeats, 0)} Total Left
                                            </span>
                                        </div>
                                        <div className="grid gap-2">
                                            {sec.rows.map((r) => (
                                                <div
                                                    key={r.name}
                                                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${selectedSection === sec.name && selectedRow === r.name
                                                        ? 'bg-indigo-50 border-indigo-200 ring-1 ring-indigo-200'
                                                        : 'bg-gray-50 border-transparent hover:border-gray-200'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-2 h-2 rounded-full ${r.availableSeats === 0 ? 'bg-rose-500' :
                                                            r.availableSeats < 5 ? 'bg-amber-500' : 'bg-emerald-500'
                                                            }`}></div>
                                                        <span className="text-sm font-bold text-gray-700">Row {r.name}</span>
                                                    </div>
                                                    <span className={`text-xs font-black ${r.availableSeats === 0 ? 'text-rose-500' : 'text-gray-900'
                                                        }`}>
                                                        {r.availableSeats} / {r.totalSeats}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right: Visualization */}
                    <div className="lg:col-span-3 space-y-8">
                        <div className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 min-h-100">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-bold">Venue View</h2>
                                <div className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                                    Real-time Map
                                </div>
                            </div>

                            {!selectedRow ? (
                                <div className="h-64 flex flex-col items-center justify-center text-center opacity-40">
                                    <div className="text-5xl mb-4">📍</div>
                                    <p className="font-bold max-w-50">Select a section and row to view the seating layout</p>
                                </div>
                            ) : (
                                renderSeats()
                            )}
                        </div>

                        {/* Summary Card */}
                        <div className="bg-indigo-900 text-white p-8 rounded-3xl shadow-xl overflow-hidden relative group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-white/20 transition-colors"></div>
                            <div className="relative">
                                <h3 className="text-indigo-200 text-xs font-black uppercase tracking-widest mb-4">Current Selection</h3>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-3xl font-black mb-1">{selectedSection || "—"}</div>
                                        <div className="text-indigo-300 font-medium">Row {selectedRow || "—"}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-4xl font-black">{quantity}</div>
                                        <div className="text-indigo-300 font-medium whitespace-nowrap">Tickets Selected</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

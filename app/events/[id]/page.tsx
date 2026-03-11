"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";

interface RowAvailability {
    name: string;
    availableSeats: number;
}

interface SectionAvailability {
    name: string;
    rows: RowAvailability[];
}

export default function EventDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [availability, setAvailability] = useState<SectionAvailability[]>([]);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
    const [discount, setDiscount] = useState(false);

    // Form state
    const [selectedSection, setSelectedSection] = useState("");
    const [selectedRow, setSelectedRow] = useState("");
    const [quantity, setQuantity] = useState(1);

    const fetchAvailability = () => {
        fetch(`http://localhost:3001/events/${id}/availability`)
            .then((res) => res.json())
            .then((data) => {
                setAvailability(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Page error:", err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchAvailability();
    }, [id]);

    const handlePurchase = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSection || !selectedRow) {
            setMessage({ text: "Please select section and row", type: "error" });
            return;
        }

        setBooking(true);
        setMessage(null);
        setDiscount(false);

        try {
            const res = await fetch(`http://localhost:3001/events/${id}/purchase`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sectionName: selectedSection, rowName: selectedRow, quantity }),
            });

            const data = await res.json();

            if (res.ok) {
                setMessage({ text: data.message, type: "success" });
                setDiscount(data.groupDiscount);
                fetchAvailability();
            } else {
                setMessage({ text: data.error, type: "error" });
            }
        } catch (err) {
            setMessage({ text: "Network error", type: "error" });
        } finally {
            setBooking(false);
        }
    };

    if (loading) return <div className="p-8">Loading availability...</div>;

    return (
        <main className="min-h-screen p-8 bg-gray-50 text-gray-800">
            <div className="max-w-4xl mx-auto">
                <Link href="/" className="text-indigo-600 hover:overline mb-8 inline-block">← Back to Events</Link>
                <h1 className="text-3xl font-bold mb-8">Event Availability & Booking</h1>

                <div className="grid gap-8 md:grid-cols-2">
                    {/* Availability Display */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-semibold mb-4 border-b pb-2">Seat Availability</h2>
                        {availability.map((section) => (
                            <div key={section.name} className="mb-6">
                                <h3 className="font-bold text-indigo-700 mb-2">{section.name}</h3>
                                <div className="space-y-2">
                                    {section.rows.map((row) => (
                                        <div key={row.name} className="flex justify-between items-center text-sm p-2 bg-gray-50 rounded">
                                            <span>{row.name}</span>
                                            <span className={`font-mono ${row.availableSeats === 0 ? "text-red-500" : "text-green-600"}`}>
                                                {row.availableSeats} seats left
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Booking Form */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
                        <h2 className="text-xl font-semibold mb-4 border-b pb-2">Book Tickets</h2>
                        <form onSubmit={handlePurchase} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Section</label>
                                <select
                                    value={selectedSection}
                                    onChange={(e) => { setSelectedSection(e.target.value); setSelectedRow(""); }}
                                    className="w-full p-2 border rounded-lg"
                                    required
                                >
                                    <option value="">Select Section</option>
                                    {availability.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Row</label>
                                <select
                                    value={selectedRow}
                                    onChange={(e) => setSelectedRow(e.target.value)}
                                    className="w-full p-2 border rounded-lg"
                                    required
                                    disabled={!selectedSection}
                                >
                                    <option value="">Select Row</option>
                                    {selectedSection && availability.find(s => s.name === selectedSection)?.rows.map(r => (
                                        <option key={r.name} value={r.name}>{r.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Quantity</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                                    className="w-full p-2 border rounded-lg"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={booking}
                                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:bg-gray-400 transition-colors"
                            >
                                {booking ? "Processing..." : "Purchase Tickets"}
                            </button>
                        </form>

                        {message && (
                            <div className={`mt-4 p-4 rounded-lg text-sm font-medium ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                {message.text}
                                {discount && <div className="mt-1 font-bold">✨ Group Discount Applied! ✨</div>}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}

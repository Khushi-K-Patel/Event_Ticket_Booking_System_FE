/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

export default function CreateEvent() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [date, setDate] = useState("");
    const [sections, setSections] = useState([{ name: "", rows: [{ name: "", totalSeats: 10 }] }]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const addSection = () => {
        setSections([...sections, { name: "", rows: [{ name: "", totalSeats: 10 }] }]);
    };

    const removeSection = (index: number) => {
        if (sections.length > 1) {
            setSections(sections.filter((_, i) => i !== index));
        }
    };

    const addRow = (sectionIndex: number) => {
        const newSections = [...sections];
        newSections[sectionIndex].rows.push({ name: "", totalSeats: 10 });
        setSections(newSections);
    };

    const removeRow = (sectionIndex: number, rowIndex: number) => {
        const newSections = [...sections];
        if (newSections[sectionIndex].rows.length > 1) {
            newSections[sectionIndex].rows = newSections[sectionIndex].rows.filter((_, i) => i !== rowIndex);
            setSections(newSections);
        }
    };

    const updateSectionName = (index: number, val: string) => {
        const newSections = [...sections];
        newSections[index].name = val;
        setSections(newSections);
    };

    const updateRow = (sectionIndex: number, rowIndex: number, field: "name" | "totalSeats", val: any) => {
        const newSections = [...sections];
        newSections[sectionIndex].rows[rowIndex] = { ...newSections[sectionIndex].rows[rowIndex], [field]: val };
        setSections(newSections);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await api.createEvent({ name, date, sections });
            router.push("/");
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen p-8 bg-gray-50 text-gray-800">
            <div className="max-w-4xl mx-auto">
                <Link href="/" className="text-indigo-600 hover:underline mb-8 inline-block">← Back to Events</Link>
                <h1 className="text-3xl font-bold mb-8">Create New Event</h1>

                <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 space-y-6">
                    {error && (
                        <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm font-medium">
                            {error}
                        </div>
                    )}

                    <div className="grid gap-6 md:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium mb-1">Event Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full p-2 border rounded-lg"
                                placeholder="e.g. Summer Concert"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Date</label>
                            <input
                                type="date"
                                min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full p-2 border rounded-lg"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-6 pt-4">
                        <div className="flex justify-between items-center border-b pb-2">
                            <h2 className="text-xl font-semibold">Sections & Rows</h2>
                            <button
                                type="button"
                                onClick={addSection}
                                className="text-indigo-600 text-sm font-bold hover:text-indigo-800"
                            >
                                + Add Section
                            </button>
                        </div>

                        {sections.map((section, sIndex) => (
                            <div key={sIndex} className="p-4 bg-gray-50 rounded-lg space-y-4 relative">
                                {sections.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeSection(sIndex)}
                                        className="absolute top-4 right-4 text-red-500 hover:text-red-700 text-xs font-bold"
                                        title="Remove Section"
                                    >
                                        ✕ Remove Section
                                    </button>
                                )}
                                <div className="flex gap-4 items-center">
                                    <input
                                        type="text"
                                        placeholder="Section Name (e.g. Front Row)"
                                        value={section.name}
                                        onChange={(e) => updateSectionName(sIndex, e.target.value)}
                                        className="flex-1 p-2 border rounded-lg"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => addRow(sIndex)}
                                        className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-bold"
                                    >
                                        + Add Row
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    {section.rows.map((row, rIndex) => (
                                        <div key={rIndex} className="flex gap-4 items-center">
                                            <input
                                                type="text"
                                                placeholder="Row (e.g. A)"
                                                value={row.name}
                                                onChange={(e) => updateRow(sIndex, rIndex, "name", e.target.value)}
                                                className="w-1/3 p-2 border rounded-lg text-sm"
                                                required
                                            />
                                            <input
                                                type="number"
                                                placeholder="Seats"
                                                value={row.totalSeats}
                                                onChange={(e) => updateRow(sIndex, rIndex, "totalSeats", parseInt(e.target.value))}
                                                className="w-1/4 p-2 border rounded-lg text-sm"
                                                min="1"
                                                required
                                            />
                                            {section.rows.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeRow(sIndex, rIndex)}
                                                    className="text-red-400 hover:text-red-600"
                                                    title="Remove Row"
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:bg-gray-400 transition-colors"
                    >
                        {loading ? "Creating..." : "Create Event"}
                    </button>
                </form>
            </div>
        </main>
    );
}

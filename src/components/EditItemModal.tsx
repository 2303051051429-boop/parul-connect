import { useState, useRef, useEffect } from 'react';
import { X, Upload, Cpu, Sparkles, MapPin, Tag, FileText, AlertCircle, Pencil } from 'lucide-react';
import type { Category, Item, ItemStatus } from '../types';
import { useApp } from '../context/AppContext';

const CATEGORIES: Category[] = ['Electronics', 'Clothing', 'Books', 'Keys', 'Wallet', 'Bag', 'ID Card', 'Other'];
const LOCATIONS = [
    'Central Library - Block A',
    'Main Canteen - Ground Floor',
    'Block C - Classroom 301',
    'Sports Complex - Parking Lot',
    'Admin Block - ATM Corner',
    'Computer Science Lab - Block D',
    'Student Cafeteria - Block B',
    'Main Gate - Security Cabin',
    'Block A - Seminar Hall',
    'Gymnasium - Block F',
    'Examination Hall - Block E',
    'Hostel Block 3 - Main Entrance',
    'Other Location',
];

function detectCategory(title: string): Category {
    const t = title.toLowerCase();
    if (/phone|laptop|charger|earphone|airpod|calculator|tablet|camera|cable|usb/i.test(t)) return 'Electronics';
    if (/jacket|shirt|hoodie|jeans|shoes|cap|cloth|dress/i.test(t)) return 'Clothing';
    if (/book|notebook|textbook|notes|copy/i.test(t)) return 'Books';
    if (/key|keychain/i.test(t)) return 'Keys';
    if (/wallet|purse/i.test(t)) return 'Wallet';
    if (/bag|backpack|suitcase/i.test(t)) return 'Bag';
    if (/id|card|identity/i.test(t)) return 'ID Card';
    return 'Other';
}

interface Props {
    item: Item;
    onClose: () => void;
}

export default function EditItemModal({ item, onClose }: Props) {
    const { editItem } = useApp();
    const [status, setStatus] = useState<ItemStatus>(item.status === 'Resolved' ? 'Lost' : item.status as ItemStatus);
    const [title, setTitle] = useState(item.title);
    const [description, setDescription] = useState(item.description);
    const [category, setCategory] = useState<Category>(item.category);
    const [location, setLocation] = useState(item.location);
    const [imagePreview, setImagePreview] = useState<string | null>(item.imageUrl || null);
    const [aiDetecting, setAiDetecting] = useState(false);
    const [aiDetected, setAiDetected] = useState(item.aiTagged);
    const [submitting, setSubmitting] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    // Close on Escape
    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    const handleTitleChange = async (val: string) => {
        setTitle(val);
        if (val.length > 4) {
            setAiDetecting(true);
            setAiDetected(false);
            await new Promise((r) => setTimeout(r, 600));
            setCategory(detectCategory(val));
            setAiDetecting(false);
            setAiDetected(true);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { alert('Image must be under 5MB'); return; }
        const reader = new FileReader();
        reader.onload = (ev) => setImagePreview(ev.target?.result as string);
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !description || !location) return;
        setSubmitting(true);
        await new Promise((r) => setTimeout(r, 900));
        editItem(item.id, {
            title,
            description,
            category,
            status,
            location,
            imageUrl: imagePreview || item.imageUrl,
            aiTagged: aiDetected,
        });
        setSubmitting(false);
        onClose();
    };

    return (
        <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white rounded-t-3xl border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-[#7B1C1C]/10 rounded-xl flex items-center justify-center">
                            <Pencil className="w-4 h-4 text-[#7B1C1C]" />
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900 text-lg">Edit Item</h2>
                            <p className="text-xs text-gray-500 mt-0.5">Update item details or photo</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {/* Status */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Item Status</label>
                        <div className="flex gap-2">
                            {(['Lost', 'Found'] as ItemStatus[]).map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => setStatus(s)}
                                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${status === s
                                            ? s === 'Lost'
                                                ? 'bg-red-50 border-red-500 text-red-700'
                                                : 'bg-green-50 border-green-500 text-green-700'
                                            : 'border-gray-200 text-gray-400 hover:border-gray-300'
                                        }`}
                                >
                                    <AlertCircle className="inline w-3.5 h-3.5 mr-1.5" />
                                    {s}
                                </button>
                            ))}
                        </div>
                        {item.status === 'Resolved' && (
                            <p className="text-[10px] text-amber-600 mt-1.5 flex items-center gap-1">
                                ⚠️ This item was Resolved — editing will change its status.
                            </p>
                        )}
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Item Title</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => handleTitleChange(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1C1C]/30 focus:border-[#7B1C1C]"
                                placeholder="e.g., Blue Laptop Charger, Red Jacket..."
                                required
                            />
                            {aiDetecting && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-blue-500">
                                    <div className="w-3 h-3 border border-blue-400 border-t-blue-600 rounded-full animate-spin" />
                                    <span className="text-[10px] font-medium">AI detecting...</span>
                                </div>
                            )}
                            {aiDetected && !aiDetecting && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-green-500">
                                    <Sparkles className="w-3 h-3" />
                                    <span className="text-[10px] font-medium">AI tagged</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                            <FileText className="inline w-3 h-3 mr-1" />
                            Description
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1C1C]/30 focus:border-[#7B1C1C] resize-none"
                            placeholder="Describe the item in detail..."
                            required
                        />
                    </div>

                    {/* Category */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                <Tag className="inline w-3 h-3 mr-1" />
                                Category
                            </label>
                            {aiDetected && (
                                <span className="flex items-center gap-1 text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded-full font-medium">
                                    <Cpu className="w-2.5 h-2.5" />
                                    AI Suggested
                                </span>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {CATEGORIES.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setCategory(cat)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${category === cat
                                            ? 'bg-[#7B1C1C] border-[#7B1C1C] text-white shadow-md'
                                            : 'border-gray-200 text-gray-600 hover:border-[#7B1C1C]/40 hover:bg-[#7B1C1C]/5'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Location */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                            <MapPin className="inline w-3 h-3 mr-1" />
                            Location
                        </label>
                        <select
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1C1C]/30 focus:border-[#7B1C1C]"
                            required
                        >
                            <option value="">Select location on campus...</option>
                            {LOCATIONS.map((loc) => (
                                <option key={loc} value={loc}>{loc}</option>
                            ))}
                        </select>
                    </div>

                    {/* Image Upload */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                            <Upload className="inline w-3 h-3 mr-1" />
                            Item Photo
                        </label>
                        <div
                            onClick={() => fileRef.current?.click()}
                            className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${imagePreview ? 'border-[#7B1C1C]/40 bg-[#7B1C1C]/5' : 'border-gray-200 hover:border-[#7B1C1C]/40 hover:bg-gray-50'
                                }`}
                        >
                            {imagePreview ? (
                                <div className="relative">
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        className="w-full h-36 object-cover rounded-lg"
                                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'; }}
                                    />
                                    <div className="absolute inset-0 bg-black/30 rounded-lg flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                        <div className="bg-white/90 rounded-xl px-3 py-2 flex items-center gap-2">
                                            <Upload className="w-4 h-4 text-[#7B1C1C]" />
                                            <span className="text-xs font-semibold text-[#7B1C1C]">Click to change photo</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="py-4">
                                    <Upload className="w-6 h-6 text-gray-300 mx-auto mb-2" />
                                    <p className="text-xs text-gray-500">Click to upload new photo</p>
                                    <p className="text-[10px] text-gray-400 mt-1">PNG, JPG up to 5MB</p>
                                </div>
                            )}
                        </div>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 bg-[#7B1C1C] hover:bg-[#6B0F1A] text-white py-3 rounded-xl font-bold text-sm transition-all shadow-lg shadow-[#7B1C1C]/20 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                        >
                            {submitting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Pencil className="w-4 h-4" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

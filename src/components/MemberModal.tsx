import React, { useState, useEffect } from 'react';
import { Person, Gender } from '../types';
import { X, Camera, Save, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface MemberModalProps {
  mode: 'add' | 'edit';
  person: Person | null;
  persons: Person[];
  onClose: () => void;
  onSave: (person: Person) => void;
}

export default function MemberModal({ mode, person, persons, onClose, onSave }: MemberModalProps) {
  const [formData, setFormData] = useState<Partial<Person>>({
    name: '',
    gender: 'male',
    photo: '',
    fatherId: '',
    motherId: '',
    spouseId: '',
    birthDate: '',
    birthOrder: '',
    isDeceased: false,
  });

  useEffect(() => {
    if (mode === 'edit' && person) {
      setFormData(person);
    }
  }, [mode, person]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPerson: Person = {
      id: formData.id || Math.random().toString(36).substr(2, 9),
      name: formData.name || 'Unknown',
      gender: formData.gender as Gender,
      photo: formData.photo || `https://picsum.photos/seed/${formData.name}/200`,
      fatherId: formData.fatherId,
      motherId: formData.motherId,
      spouseId: formData.spouseId,
      birthDate: formData.birthDate,
      birthOrder: formData.birthOrder,
      isDeceased: formData.isDeceased,
    };
    onSave(newPerson);
  };

  const fathers = persons.filter(p => p.gender === 'male' && p.id !== person?.id);
  const mothers = persons.filter(p => p.gender === 'female' && p.id !== person?.id);
  const potentialSpouses = persons.filter(p => p.id !== person?.id);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="bg-white w-full max-w-[420px] rounded-t-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        <div className="p-6 flex justify-between items-center border-b border-neutral-100">
          <h2 className="text-xl font-bold text-neutral-800">
            {mode === 'add' ? 'Tambah Anggota' : 'Edit Profil'}
          </h2>
          <button onClick={onClose} className="p-2 bg-neutral-100 rounded-full text-neutral-500">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Photo Upload Placeholder */}
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className={cn(
                "w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden flex items-center justify-center bg-neutral-100",
                formData.gender === 'male' ? "bg-blue-50" : "bg-pink-50"
              )}>
                {formData.photo ? (
                  <img src={formData.photo} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <Camera className="text-neutral-300" size={32} />
                )}
              </div>
              <button type="button" className="absolute bottom-0 right-0 p-2 bg-blue-500 text-white rounded-full shadow-lg">
                <Camera size={14} />
              </button>
            </div>
            <p className="text-[10px] text-neutral-400 mt-2 uppercase font-bold tracking-widest">Unggah Foto</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1 block">Nama Lengkap</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
                placeholder="Masukkan nama..."
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1 block">Urutan Anak (misal: Anak ke-1)</label>
              <input 
                type="text" 
                value={formData.birthOrder || ''}
                onChange={e => setFormData({ ...formData, birthOrder: e.target.value })}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
                placeholder="Masukkan urutan..."
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1 block">Jenis Kelamin</label>
                <div className="flex bg-neutral-50 p-1 rounded-2xl border border-neutral-200">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, gender: 'male' })}
                    className={cn(
                      "flex-1 py-2 text-xs font-bold rounded-xl transition-all",
                      formData.gender === 'male' ? "bg-blue-500 text-white shadow-md" : "text-neutral-500"
                    )}
                  >
                    Laki-laki
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, gender: 'female' })}
                    className={cn(
                      "flex-1 py-2 text-xs font-bold rounded-xl transition-all",
                      formData.gender === 'female' ? "bg-pink-500 text-white shadow-md" : "text-neutral-500"
                    )}
                  >
                    Perempuan
                  </button>
                </div>
              </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1 block">Tgl Lahir</label>
                <input 
                  type="date" 
                  value={formData.birthDate}
                  onChange={e => setFormData({ ...formData, birthDate: e.target.value })}
                  className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all text-sm"
                />
              </div>
              <div className="flex-1 flex items-end">
                <label className="flex items-center gap-2 cursor-pointer p-3 bg-neutral-50 border border-neutral-200 rounded-2xl w-full">
                  <input 
                    type="checkbox" 
                    checked={formData.isDeceased || false}
                    onChange={e => setFormData({ ...formData, isDeceased: e.target.checked })}
                    className="w-4 h-4 accent-red-500"
                  />
                  <span className="text-xs font-bold text-neutral-600">Almarhum</span>
                </label>
              </div>
            </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1 block">Ayah</label>
                <select 
                  value={formData.fatherId || ''}
                  onChange={e => setFormData({ ...formData, fatherId: e.target.value })}
                  className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none text-sm"
                >
                  <option value="">Pilih Ayah</option>
                  {fathers.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1 block">Ibu</label>
                <select 
                  value={formData.motherId || ''}
                  onChange={e => setFormData({ ...formData, motherId: e.target.value })}
                  className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none text-sm"
                >
                  <option value="">Pilih Ibu</option>
                  {mothers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1 block">Pasangan (Suami/Istri)</label>
              <select 
                value={formData.spouseId || ''}
                onChange={e => setFormData({ ...formData, spouseId: e.target.value })}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none text-sm"
              >
                <option value="">Pilih Pasangan</option>
                {potentialSpouses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            {mode === 'edit' && (
              <button 
                type="button"
                className="flex-1 py-4 bg-red-50 text-red-500 font-bold rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                <Trash2 size={18} />
                Hapus
              </button>
            )}
            <button 
              type="submit"
              className="flex-[2] py-4 bg-blue-600 text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-blue-200 active:scale-95 transition-transform"
            >
              <Save size={18} />
              Simpan Data
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

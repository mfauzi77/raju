import { useState, useEffect, useMemo } from 'react';
import { Person } from './types';
import FamilyTree from './components/FamilyTree';
import BottomNav from './components/BottomNav';
import MemberModal from './components/MemberModal';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';

const INITIAL_DATA: Person[] = [
  // Generasi 1 (Keluarga Dukri)
  { id: 'dukri', name: 'Dukri', gender: 'male', spouseId: 'tini', bio: 'Asal Nagarayu' },
  { id: 'tini', name: 'Tini binti Kasid', gender: 'female', spouseId: 'dukri' },
  { id: 'sainah', name: 'Sainah', gender: 'female', fatherId: 'dukri', motherId: 'tini', birthOrder: 'Anak ke-1' },
  { id: 'tarhani', name: 'Tarhani', gender: 'male', fatherId: 'dukri', motherId: 'tini', birthOrder: 'Anak ke-2' },
  { id: 'wasir', name: 'Wasir', gender: 'male', fatherId: 'dukri', motherId: 'tini', birthOrder: 'Anak ke-3' },
  { id: 'rais', name: 'RAIS', gender: 'male', fatherId: 'dukri', motherId: 'tini', spouseId: 'juminah', birthOrder: 'Anak ke-4', bio: 'Merantau ke Subang' },

  // Generasi 1 (Keluarga Ahmad)
  { id: 'ahmad', name: 'Ahmad', gender: 'male', spouseId: 'tarmah' },
  { id: 'tarmah', name: 'Tarmah binti Takwad', gender: 'female', spouseId: 'ahmad' },
  { id: 'wakinah', name: 'Wakinah (Sampet)', gender: 'female', fatherId: 'ahmad', motherId: 'tarmah', birthOrder: 'Anak ke-1' },
  { id: 'sariah', name: 'Sariah', gender: 'female', fatherId: 'ahmad', motherId: 'tarmah', birthOrder: 'Anak ke-2' },
  { id: 'juminah', name: 'JUMINAH', gender: 'female', fatherId: 'ahmad', motherId: 'tarmah', spouseId: 'rais', birthOrder: 'Anak ke-3' },
  { id: 'tasrun', name: 'Tasrun', gender: 'male', fatherId: 'ahmad', motherId: 'tarmah', birthOrder: 'Anak ke-4' },
  { id: 'nasori', name: 'Nasori', gender: 'male', fatherId: 'ahmad', motherId: 'tarmah', birthOrder: 'Anak ke-5' },
  { id: 'kastumi', name: 'Kastumi', gender: 'female', fatherId: 'ahmad', motherId: 'tarmah', birthOrder: 'Anak ke-6' },

  // Generasi 3 (Keturunan Rais & Juminah)
  { id: 'lilis', name: 'Lilis Kholisoh', gender: 'female', fatherId: 'rais', motherId: 'juminah', spouseId: 'budi', isDeceased: true, birthOrder: 'Anak ke-1' },
  { id: 'budi', name: 'Budi Parwanto', gender: 'male', spouseId: 'lilis' },
  { id: 'warsono', name: 'Warsono', gender: 'male', fatherId: 'rais', motherId: 'juminah', spouseId: 'paini', birthOrder: 'Anak ke-2' },
  { id: 'paini', name: 'Paini', gender: 'female', spouseId: 'warsono' },
  { id: 'rihanah', name: 'Rihanah', gender: 'female', fatherId: 'rais', motherId: 'juminah', isDeceased: true, birthOrder: 'Anak ke-3' },
  { id: 'maroyah', name: 'Maroyah', gender: 'female', fatherId: 'rais', motherId: 'juminah', spouseId: 'fatullah', birthOrder: 'Anak ke-4' },
  { id: 'fatullah', name: 'Fatullah', gender: 'male', spouseId: 'maroyah' },
  { id: 'abdul_kohar', name: 'Abdul Kohar', gender: 'male', fatherId: 'rais', motherId: 'juminah', spouseId: 'umi_farida', birthOrder: 'Anak ke-5' },
  { id: 'umi_farida', name: 'Umi Farida', gender: 'female', spouseId: 'abdul_kohar' },
  { id: 'agus_mulyawan', name: 'Agus Mulyawan (Wasim)', gender: 'male', fatherId: 'rais', motherId: 'juminah', spouseId: 'eliyah', birthOrder: 'Anak ke-6' },
  { id: 'eliyah', name: 'Eliyah binti Parta', gender: 'female', spouseId: 'agus_mulyawan' },
  { id: 'nurrohmah', name: 'Nurrohmah', gender: 'female', fatherId: 'rais', motherId: 'juminah', isDeceased: true, birthOrder: 'Anak ke-7' },
  { id: 'abdunurrohim', name: 'Abdunurrohim', gender: 'male', fatherId: 'rais', motherId: 'juminah', spouseId: 'apri', birthOrder: 'Anak ke-8' },
  { id: 'apri', name: 'Apri', gender: 'female', spouseId: 'abdunurrohim', isDeceased: true },
  { id: 'kosim', name: 'Kosim Mulhadi', gender: 'male', fatherId: 'rais', motherId: 'juminah', isDeceased: true, birthOrder: 'Anak ke-9' },
  { id: 'muji_yanto', name: 'Muji Yanto', gender: 'male', fatherId: 'rais', motherId: 'juminah', spouseId: 'khomsatun', birthOrder: 'Anak ke-10' },
  { id: 'khomsatun', name: 'Khomsatun Alafitri', gender: 'female', spouseId: 'muji_yanto' },

  // Generasi 4 (Cucu)
  { id: 'fauzi', name: 'Muhammad Fauzi', gender: 'male', fatherId: 'warsono', motherId: 'paini', spouseId: 'murtafiah', birthOrder: 'Anak ke-1' },
  { id: 'murtafiah', name: 'Murtafiah Taka', gender: 'female', spouseId: 'fauzi' },
  { id: 'sonia', name: 'Sonia Rahma Putri', gender: 'female', fatherId: 'warsono', motherId: 'paini', birthOrder: 'Anak ke-2' },
  { id: 'dini', name: 'Dini Salsadila', gender: 'female', fatherId: 'warsono', motherId: 'paini', birthOrder: 'Anak ke-3' },
  { id: 'naela', name: 'Naela', gender: 'female', fatherId: 'fatullah', motherId: 'maroyah', birthOrder: 'Anak ke-1' },
  { id: 'fima', name: 'Fima', gender: 'female', fatherId: 'fatullah', motherId: 'maroyah', birthOrder: 'Anak ke-2' },
  { id: 'akmal', name: 'Muhammad Akmal Azizi', gender: 'male', fatherId: 'abdul_kohar', motherId: 'umi_farida', birthOrder: 'Anak ke-1' },
  { id: 'azmi', name: 'Dhia Azmi Maulida', gender: 'female', fatherId: 'abdul_kohar', motherId: 'umi_farida', birthOrder: 'Anak ke-2' },
  { id: 'maizati', name: 'Maizati Khoiro Ameliyah', gender: 'female', fatherId: 'agus_mulyawan', motherId: 'eliyah', birthOrder: 'Anak ke-1' },
  { id: 'aghnia', name: 'Aghnia Nurul Fadhilah', gender: 'female', fatherId: 'agus_mulyawan', motherId: 'eliyah', birthOrder: 'Anak ke-2' },
  { id: 'kanzia', name: 'Kanzia Arisha Briella', gender: 'female', fatherId: 'agus_mulyawan', motherId: 'eliyah', birthOrder: 'Anak ke-3' },
  { id: 'fika', name: 'Fika', gender: 'female', fatherId: 'abdunurrohim', motherId: 'apri', birthOrder: 'Anak ke-1' },
  { id: 'noval', name: 'Noval', gender: 'male', fatherId: 'abdunurrohim', motherId: 'apri', birthOrder: 'Anak ke-2' },
  { id: 'yumna', name: 'Yumna Aulia Zahra', gender: 'female', fatherId: 'muji_yanto', motherId: 'khomsatun', birthOrder: 'Anak ke-1' },
  { id: 'arsilla', name: 'Arsilla Naira Putri', gender: 'female', fatherId: 'muji_yanto', motherId: 'khomsatun', birthOrder: 'Anak ke-2' },
  { id: 'ali', name: 'Ali Fahrezi', gender: 'male', fatherId: 'muji_yanto', motherId: 'khomsatun', birthOrder: 'Anak ke-3' },

  // Generasi 5 (Cicit)
  { id: 'abercio', name: 'Abercio Dhia Watazyka', gender: 'male', fatherId: 'fauzi', motherId: 'murtafiah', birthOrder: 'Anak ke-1' },
  { id: 'akio', name: 'Akio Dhia Watazyka', gender: 'male', fatherId: 'fauzi', motherId: 'murtafiah', birthOrder: 'Anak ke-2' }
];

export default function App() {
  const [persons, setPersons] = useState<Person[]>(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState('tree');
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');

  const handleAddMember = (newPerson: Person) => {
    setPersons(prev => [...prev, newPerson]);
    setIsModalOpen(false);
  };

  const handleUpdateMember = (updatedPerson: Person) => {
    setPersons(prev => prev.map(p => p.id === updatedPerson.id ? updatedPerson : p));
    setIsModalOpen(false);
    setSelectedPerson(null);
  };

  const handleNodeClick = (person: Person) => {
    setSelectedPerson(person);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleLongPress = (person: Person) => {
    setSelectedPerson(person);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  return (
    <div className="flex flex-col h-screen bg-neutral-50 font-sans text-neutral-900 overflow-hidden max-w-[420px] mx-auto shadow-2xl border-x border-neutral-200">
      {/* Header */}
      <header className="px-6 py-4 bg-white border-bottom border-neutral-100 flex justify-between items-center z-10">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-neutral-800 leading-tight">Silsilah Keluarga Besar Rais & Juminah</h1>
          <p className="text-[10px] text-neutral-500 italic">Keluarga Besar Dukri & Ahmad</p>
        </div>
        <button 
          onClick={() => {
            setSelectedPerson(null);
            setModalMode('add');
            setIsModalOpen(true);
          }}
          className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center shadow-lg active:scale-95 transition-transform"
        >
          <Plus size={24} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden bg-neutral-50">
        {activeTab === 'tree' && (
          <FamilyTree 
            persons={persons} 
            onNodeClick={handleNodeClick}
            onLongPress={handleLongPress}
          />
        )}
        
        {activeTab !== 'tree' && (
          <div className="flex flex-col items-center justify-center h-full text-neutral-400 p-8 text-center">
            <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
              {activeTab === 'members' && <Plus className="rotate-45" />}
            </div>
            <p className="text-sm font-medium uppercase tracking-widest">Fitur {activeTab} segera hadir</p>
            <p className="text-xs mt-2">Halaman ini sedang dalam pengembangan.</p>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Modals */}
      <AnimatePresence>
        {isModalOpen && (
          <MemberModal 
            mode={modalMode}
            person={selectedPerson}
            persons={persons}
            onClose={() => setIsModalOpen(false)}
            onSave={modalMode === 'add' ? handleAddMember : handleUpdateMember}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

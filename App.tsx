import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import SubscriptionConfigCard from './components/SubscriptionConfigCard';
import PaymentDetailsCard from './components/PaymentDetailsCard';

type ViewState = 'config' | 'details';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('config');

  const handleConfigFinish = () => {
    setView('details');
  };

  const handleDetailsSave = () => {
    alert("Dados salvos com sucesso! (Fim do fluxo de demonstração)");
  };

  const handleBack = () => {
    if (view === 'details') {
      setView('config');
    } else {
      // Placeholder for navigating back to main site
      console.log("Navigating back...");
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] font-sans text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-20 flex items-center">
             <div className="flex items-center gap-2.5">
                <img src="https://i.ibb.co/ccjKF1mj/logo-SOlo.png" alt="Logo" className="h-9 w-auto" />
                <span className="text-2xl font-bold text-[#2e365c] tracking-tight">PROSPECT<span className="text-[#a5b4fc] text-sm font-semibold ml-0.5" style={{verticalAlign: 'super'}}>B2B</span></span>
             </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-10">
        {/* Back Button */}
        <button 
          onClick={handleBack}
          className="group flex items-center gap-2 text-[#64748b] hover:text-[#5850EC] transition-colors mb-8 text-[14px] font-bold"
        >
          <div className="p-1 rounded-md group-hover:bg-[#5850EC]/10 transition-colors">
            <ChevronLeft size={18} className="transition-transform group-hover:-translate-x-0.5" strokeWidth={2.5} />
          </div>
          Voltar
        </button>

        {/* Content Area */}
        <div className="transition-all duration-500 ease-in-out">
          {view === 'config' ? (
            <div className="animate-in fade-in zoom-in-95 duration-500">
              <SubscriptionConfigCard onFinish={handleConfigFinish} />
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
               <div className="flex justify-center w-full">
                  <div className="w-full max-w-2xl">
                    <PaymentDetailsCard 
                        onSave={handleDetailsSave} 
                        onBack={handleBack} 
                        initialPaymentMethod="credit" 
                    />
                  </div>
               </div>
            </div>
          )}
        </div>

        <div className="mt-12 text-center text-gray-400 text-xs pb-8">
          <p>
            Checkout Flow Demo &copy; {new Date().getFullYear()}
          </p>
        </div>
      </main>
    </div>
  );
};

export default App;
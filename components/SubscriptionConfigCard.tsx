import React, { useState } from 'react';
import { Check, ChevronDown, CreditCard, ChevronUp, Tag, Lock, Pencil, QrCode, ShieldCheck } from 'lucide-react';

interface SubscriptionConfigCardProps {
  onFinish: () => void;
}

const PAYMENT_METHODS = [
  { id: 'credit', label: 'Cartão de Crédito', icon: CreditCard },
  { id: 'pix', label: 'Pix', icon: QrCode },
];

const SubscriptionConfigCard: React.FC<SubscriptionConfigCardProps> = ({ onFinish }) => {
  // Configuração
  const [userCount, setUserCount] = useState(1);
  const [voucher, setVoucher] = useState('');
  
  // Pagamento
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  
  // Dados do Cartão
  const [isCardSaved, setIsCardSaved] = useState(false);
  const [cardData, setCardData] = useState({
    firstName: '',
    lastName: '',
    number: '',
    expiry: '',
    cvc: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const pricePerUser = 249;

  const highlights = [
    'Análise de mercado nacional com IA',
    'Leads inteligentes e qualificados',
    'CRM de vendas integrado',
    'Dashboards interativos em tempo real',
    'Automação de processos repetitivos'
  ];

  // --- Handlers de Formatação e Input ---

  const handleUserCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val)) setUserCount(Math.max(1, val));
    else setUserCount(1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['.', ',', '-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
  };

  const formatCardNumber = (val: string) => val.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);
  const formatExpiry = (val: string) => val.replace(/\D/g, '').replace(/^(\d{2})(\d)/, '$1/$2').slice(0, 5);
  const formatCVC = (val: string) => val.replace(/\D/g, '').slice(0, 4);
  
  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let finalVal = value;
    if (name === 'number') finalVal = formatCardNumber(value);
    if (name === 'expiry') finalVal = formatExpiry(value);
    if (name === 'cvc') finalVal = formatCVC(value);

    setCardData({ ...cardData, [name]: finalVal });
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  // --- Validação e Salvamento ---

  const validateCard = () => {
    const newErrors: Record<string, string> = {};
    let isValid = true;
    if (!cardData.number || cardData.number.length < 19) { newErrors.cardNumber = 'Inválido'; isValid = false; }
    if (!cardData.expiry || cardData.expiry.length < 5) { newErrors.expiry = 'Inválido'; isValid = false; }
    if (!cardData.cvc || cardData.cvc.length < 3) { newErrors.cvc = 'Inválido'; isValid = false; }
    if (!cardData.firstName) { newErrors.firstName = 'Obrigatório'; isValid = false; }
    if (!cardData.lastName) { newErrors.lastName = 'Obrigatório'; isValid = false; }
    setErrors(newErrors);
    return isValid;
  };

  const handleSaveCard = () => {
    if (validateCard()) {
      setIsCardSaved(true);
    }
  };

  const handleEditCard = () => {
    setIsCardSaved(false);
  };

  const handleFinish = () => {
    if (paymentMethod.id === 'credit' && !isCardSaved) {
      if (validateCard()) {
         onFinish();
      }
    } else {
        onFinish();
    }
  };

  // Identificação da bandeira
  const getCardBrandInfo = (number: string) => {
    const cleanNumber = number.replace(/\D/g, '');
    if (cleanNumber.startsWith('4')) return { id: 'visa', name: 'Visa' };
    if (cleanNumber.startsWith('5') || cleanNumber.startsWith('2')) return { id: 'mastercard', name: 'Mastercard' };
    return { id: 'unknown', name: 'Cartão' };
  };

  const brandInfo = getCardBrandInfo(cardData.number);

  return (
    <div className="w-full bg-white rounded-[32px] shadow-[0_8px_40px_rgba(0,0,0,0.04)] overflow-hidden border border-gray-100 flex flex-col md:flex-row min-h-[700px]">
      
      {/* Coluna Esquerda - Configuração & Pagamento */}
      <div className="flex-1 p-8 md:p-12 flex flex-col relative z-10">
        <h2 className="text-[24px] font-bold text-[#1e293b] mb-8">Configurar assinatura</h2>
        
        <div className="space-y-8 flex-1">
          
          {/* 1. Configuração de Usuários */}
          <div className="flex gap-6 items-end">
             <div className="space-y-2 flex-1">
                <label className="block text-[13px] font-bold text-[#1e293b]">Número de usuários</label>
                <div className="relative group">
                <input 
                    type="number" 
                    min="1"
                    step="1"
                    value={userCount}
                    onKeyDown={handleKeyDown}
                    onChange={handleUserCountChange}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-700 font-bold outline-none focus:border-[#5850EC] focus:ring-2 focus:ring-[#5850EC]/10 transition-all"
                />
                <div className="absolute right-2 inset-y-1.5 flex flex-col justify-center border-l border-gray-100 pl-1.5">
                    <button onClick={() => setUserCount(c => c + 1)} className="text-gray-400 hover:text-[#5850EC] p-0.5"><ChevronUp size={14} /></button>
                    <button onClick={() => setUserCount(c => Math.max(1, c - 1))} className="text-gray-400 hover:text-[#5850EC] p-0.5"><ChevronDown size={14} /></button>
                </div>
                </div>
             </div>
             <div className="bg-[#F8FAFC] px-5 py-3 rounded-xl border border-gray-50 flex-1 h-[50px] flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-400 uppercase">Unitário</span>
                <span className="text-[15px] font-bold text-[#5850EC]">R$ {pricePerUser},00</span>
             </div>
          </div>

          {/* 2. Seleção de Método de Pagamento (Estilo Radio Button / Accordion) */}
          <div className="space-y-4">
             <label className="block text-[13px] font-bold text-[#1e293b]">Forma de pagamento</label>
             
             <div className="space-y-3">
               {PAYMENT_METHODS.map((method) => (
                 <div 
                    key={method.id} 
                    className={`border rounded-2xl transition-all duration-300 overflow-hidden ${paymentMethod.id === method.id ? 'border-[#5850EC] shadow-sm bg-white' : 'border-gray-200 hover:border-gray-300 bg-white'}`}
                 >
                    {/* Header Selecionável */}
                    <button
                       onClick={() => { setPaymentMethod(method); setIsCardSaved(false); }}
                       className="w-full flex items-center gap-4 p-4 text-left focus:outline-none group"
                    >
                       {/* Radio Circle */}
                       <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${paymentMethod.id === method.id ? 'border-[#5850EC]' : 'border-gray-300 group-hover:border-gray-400'}`}>
                          {paymentMethod.id === method.id && <div className="w-2.5 h-2.5 rounded-full bg-[#5850EC]" />}
                       </div>
                       
                       <div className="flex items-center gap-3 flex-1">
                          <method.icon size={20} className={paymentMethod.id === method.id ? 'text-[#5850EC]' : 'text-gray-400'} />
                          <span className={`text-[14px] ${paymentMethod.id === method.id ? 'font-bold text-[#1e293b]' : 'font-medium text-gray-600'}`}>
                            {method.label}
                          </span>
                       </div>
                       
                       {/* Brand Icons (Visual only for Credit) */}
                       {method.id === 'credit' && (
                          <div className="flex gap-2 mr-2">
                             <img src="https://logosmarcas.net/wp-content/uploads/2020/05/Visa-Logo.png" className="h-6 w-auto object-contain" alt="Visa" />
                             <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" className="h-6 w-auto object-contain" alt="Mastercard" />
                             <img src="https://upload.wikimedia.org/wikipedia/commons/f/fa/American_Express_logo_%282018%29.svg" className="h-6 w-auto object-contain" alt="Amex" />
                          </div>
                       )}
                    </button>

                    {/* Conteúdo Expandido */}
                    {paymentMethod.id === method.id && (
                       <div className="px-4 pb-6 pt-0 border-t border-transparent animate-in slide-in-from-top-2 fade-in duration-200">
                          <div className="mt-4 pl-9"> {/* Padding left para alinhar com o texto do header */}
                             
                             {/* Formulário Cartão de Crédito */}
                             {method.id === 'credit' && (
                               <>
                                 {isCardSaved ? (
                                   // Visualização do Cartão Salvo
                                   <div className="flex items-center justify-between bg-[#F8FAFC] p-4 rounded-xl border border-gray-200 shadow-sm animate-in fade-in duration-300">
                                      <div className="flex items-center gap-4">
                                         {/* Bandeira do Cartão Visual */}
                                         <div className="w-12 h-9 rounded bg-white flex items-center justify-center border border-gray-200 shadow-sm overflow-hidden relative">
                                            {brandInfo.id === 'visa' && (
                                                <img src="https://logosmarcas.net/wp-content/uploads/2020/05/Visa-Logo.png" className="h-3 w-auto object-contain" alt="Visa" />
                                            )}
                                            {brandInfo.id === 'mastercard' && (
                                                <svg className="w-8 h-6" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="7" cy="8" r="7" fill="#EB001B"/>
                                                    <circle cx="17" cy="8" r="7" fill="#F79E1B" fillOpacity="0.8"/>
                                                </svg>
                                            )}
                                            {brandInfo.id === 'unknown' && (
                                                <CreditCard size={18} className="text-gray-400" />
                                            )}
                                         </div>
                                         
                                         <div>
                                            <p className="text-[13px] font-bold text-gray-800 flex items-center gap-2">
                                               {brandInfo.name} <span className="text-[10px] text-gray-400 font-normal">terminado em {cardData.number.slice(-4)}</span>
                                            </p>
                                            <p className="text-[11px] text-gray-500">Expira em {cardData.expiry}</p>
                                         </div>
                                      </div>
                                      <button onClick={handleEditCard} className="p-2 text-gray-400 hover:text-[#5850EC] transition-colors rounded-lg hover:bg-white">
                                         <Pencil size={16} />
                                      </button>
                                   </div>
                                 ) : (
                                   // Formulário de Cartão (Estilo Adobe)
                                   <div className="space-y-4">
                                      {/* Linha 1: Número */}
                                      <div className="space-y-1.5">
                                         <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Número do cartão</label>
                                         <div className="relative">
                                            <input 
                                                name="number"
                                                value={cardData.number}
                                                onChange={handleCardChange}
                                                type="text" 
                                                placeholder="0000 0000 0000 0000"
                                                className={`w-full px-4 py-3 bg-white border ${errors.cardNumber ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:border-[#5850EC] outline-none text-[13px] text-gray-700 transition-colors shadow-sm`}
                                            />
                                            {errors.cardNumber && <span className="absolute right-3 top-3.5 text-red-500"><Lock size={14} /></span>}
                                         </div>
                                      </div>

                                      {/* Linha 2: MM/AA e CVV */}
                                      <div className="grid grid-cols-2 gap-4">
                                         <div className="space-y-1.5">
                                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Validade (MM/AA)</label>
                                            <input 
                                                name="expiry"
                                                value={cardData.expiry}
                                                onChange={handleCardChange}
                                                type="text" 
                                                placeholder="MM/YY"
                                                className={`w-full px-4 py-3 bg-white border ${errors.expiry ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:border-[#5850EC] outline-none text-[13px] text-gray-700 transition-colors shadow-sm`}
                                            />
                                         </div>
                                         <div className="space-y-1.5">
                                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">CVV</label>
                                            <input 
                                                name="cvc"
                                                value={cardData.cvc}
                                                onChange={handleCardChange}
                                                type="text" 
                                                placeholder="123"
                                                className={`w-full px-4 py-3 bg-white border ${errors.cvc ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:border-[#5850EC] outline-none text-[13px] text-gray-700 transition-colors shadow-sm`}
                                            />
                                         </div>
                                      </div>

                                      {/* Linha 3: Nome e Sobrenome */}
                                      <div className="grid grid-cols-2 gap-4">
                                         <div className="space-y-1.5">
                                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Nome</label>
                                            <input 
                                                name="firstName"
                                                value={cardData.firstName}
                                                onChange={handleCardChange}
                                                type="text" 
                                                placeholder="Nome"
                                                className={`w-full px-4 py-3 bg-white border ${errors.firstName ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:border-[#5850EC] outline-none text-[13px] text-gray-700 transition-colors shadow-sm`}
                                            />
                                         </div>
                                         <div className="space-y-1.5">
                                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Sobrenome</label>
                                            <input 
                                                name="lastName"
                                                value={cardData.lastName}
                                                onChange={handleCardChange}
                                                type="text" 
                                                placeholder="Sobrenome"
                                                className={`w-full px-4 py-3 bg-white border ${errors.lastName ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:border-[#5850EC] outline-none text-[13px] text-gray-700 transition-colors shadow-sm`}
                                            />
                                         </div>
                                      </div>

                                      <button 
                                        onClick={handleSaveCard}
                                        className="w-full py-3 mt-2 bg-gray-900 text-white text-[13px] font-bold rounded-lg hover:bg-gray-800 transition-colors shadow-lg shadow-gray-900/10"
                                      >
                                        Salvar Cartão
                                      </button>
                                   </div>
                                 )}
                               </>
                             )}

                             {/* Info Pix */}
                             {method.id === 'pix' && (
                                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                    <div className="flex flex-col items-center justify-center text-center gap-2 mb-4">
                                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-[#10B981]">
                                            <QrCode size={24} />
                                        </div>
                                        <div>
                                            <p className="text-[13px] font-bold text-gray-800">Pagamento Instantâneo</p>
                                            <p className="text-[11px] text-gray-500">Seu acesso será liberado imediatamente.</p>
                                        </div>
                                    </div>
                                    <div className="text-[12px] text-gray-600 bg-white p-3 rounded-lg border border-gray-100">
                                        Ao clicar em "Confirmar e Assinar", será gerado um QR Code Pix para o pagamento no valor de <strong>R$ {(pricePerUser * userCount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>.
                                    </div>
                                </div>
                             )}

                          </div>
                       </div>
                    )}
                 </div>
               ))}
             </div>
          </div>

          {/* 3. Cupom e Resumo */}
          <div className="space-y-4 pt-2">
             <div className="flex gap-2 items-end">
                <div className="flex-1 space-y-1.5">
                   <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Cupom de desconto</label>
                   <div className="relative">
                      <input 
                          type="text" 
                          value={voucher}
                          onChange={(e) => setVoucher(e.target.value)}
                          placeholder="Adicionar código"
                          className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:border-[#5850EC] outline-none text-[13px] text-gray-700"
                      />
                      <Tag size={14} className="absolute left-3 top-3 text-gray-400" />
                   </div>
                </div>
                <button className="px-5 py-2.5 bg-gray-100 text-gray-600 text-[12px] font-bold rounded-lg hover:bg-gray-200 transition-colors">
                    Aplicar
                </button>
             </div>

             <div className="border-t border-gray-100 pt-4 mt-4">
                <div className="flex justify-between items-center mb-2">
                   <span className="text-[13px] text-gray-500">Subtotal ({userCount} usuários)</span>
                   <span className="text-[13px] font-bold text-gray-800">R$ {(pricePerUser * userCount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center mb-4">
                   <span className="text-[16px] font-bold text-[#1e293b]">Total Mensal</span>
                   <span className="text-[20px] font-bold text-[#5850EC]">R$ {(pricePerUser * userCount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
                
                <button
                  onClick={handleFinish}
                  className="w-full py-4 bg-[#5850EC] text-white text-[15px] font-bold rounded-full hover:bg-[#4E46E5] transition-all shadow-lg shadow-[#5850EC]/20 active:scale-[0.99]"
                >
                  Confirmar e Assinar
                </button>
                <p className="text-[11px] text-gray-400 text-center mt-3">
                   Ao clicar em confirmar, você aceita nossos termos de serviço.
                </p>
             </div>
          </div>

        </div>
      </div>

      {/* Coluna Direita - Resumo Estilo Carrinho (Visual Novo) */}
      <div className="hidden md:flex w-[380px] bg-[#F9FAFB] border-l border-gray-100 flex-col p-8">
        
        {/* Logo da Marca no Topo */}
        <div className="flex justify-center mb-8">
             <div className="flex items-center gap-2">
                <img src="https://i.ibb.co/ccjKF1mj/logo-SOlo.png" alt="Logo" className="h-8 w-auto" />
                <span className="text-xl font-bold text-[#2e365c] tracking-tight">PROSPECT<span className="text-[#a5b4fc] text-xs font-semibold ml-0.5" style={{verticalAlign: 'super'}}>B2B</span></span>
             </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Seu carrinho</h3>
        </div>

        {/* Produto Resumo */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-8 flex gap-4 items-start">
             <div className="w-14 h-14 bg-gray-900 rounded-lg flex items-center justify-center shrink-0">
                 {/* Icone/Logo Placeholder */}
                 <span className="text-white font-bold text-xl">P</span>
             </div>
             <div>
                 <h4 className="font-bold text-sm text-gray-900 leading-tight mb-0.5">Prospect B2B</h4>
                 <p className="text-[11px] text-gray-500 mb-2">Plano Empresarial</p>
                 <p className="text-sm font-bold text-[#5850EC]">R$ {(pricePerUser * userCount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}<span className="text-xs font-normal text-gray-400">/mês</span></p>
             </div>
        </div>

        {/* Termos / Benefícios */}
        <div className="mb-auto">
            <h4 className="text-[13px] font-bold text-gray-900 mb-4">O que está incluído:</h4>
            <ul className="space-y-3">
                {highlights.map((text, i) => (
                    <li key={i} className="flex gap-3 text-[12px] text-gray-600 leading-snug">
                         <div className="mt-0.5 shrink-0">
                            <div className="w-4 h-4 rounded-full border border-[#10B981] flex items-center justify-center">
                                <Check size={10} className="text-[#10B981]" strokeWidth={3} />
                            </div>
                        </div>
                        {text}
                    </li>
                ))}
            </ul>
        </div>

        {/* Total Footer */}
        <div className="border-t border-gray-200 pt-6 mt-6">
            <div className="flex justify-between items-center mb-4">
                 <span className="text-[14px] font-bold text-gray-600">Total a pagar hoje</span>
                 <span className="text-[24px] font-extrabold text-gray-900">R$ {(pricePerUser * userCount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>

            {/* Secure Payment & Flags */}
            <div className="mt-4 space-y-5">
                 <div className="flex items-center justify-center gap-3">
                    <img src="https://logosmarcas.net/wp-content/uploads/2020/05/Visa-Logo.png" className="h-4 w-auto object-contain" alt="Visa" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" className="h-6 w-auto object-contain" alt="Mastercard" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/f/fa/American_Express_logo_%282018%29.svg" className="h-6 w-auto object-contain" alt="Amex" />
                    <div className="h-6 px-2 bg-gray-100 rounded flex items-center justify-center text-[9px] font-bold text-gray-600 border border-gray-200">ELO</div>
                    <div className="h-6 px-2 bg-gray-100 rounded flex items-center justify-center text-[9px] font-bold text-gray-600 border border-gray-200">Hiper</div>
                 </div>

                 <div className="flex items-center justify-center gap-2 text-[12px] text-[#059669] bg-[#DCFCE7] py-3.5 rounded-xl font-bold">
                    <ShieldCheck size={16} className="text-[#059669]" />
                    <span>Pagamento 100% seguro e criptografado</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionConfigCard;
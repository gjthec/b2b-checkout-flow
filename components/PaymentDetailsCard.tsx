import React, { useState, useRef, useEffect } from 'react';
import { User, CreditCard, Calendar, Lock, Pencil, ChevronDown, ReceiptText, Check, Download, Tag } from 'lucide-react';

interface PaymentDetailsCardProps {
  onSave: () => void;
  onBack: () => void;
  initialPaymentMethod: 'credit' | 'boleto';
}

const PaymentDetailsCard: React.FC<PaymentDetailsCardProps> = ({ onSave, onBack, initialPaymentMethod }) => {
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'boleto'>(initialPaymentMethod);
  const [showBoleto, setShowBoleto] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Estados dos formulários
  const [financeData, setFinanceData] = useState({
    name: '',
    email: '',
  });

  const [cardData, setCardData] = useState({
    firstName: '',
    lastName: '',
    number: '',
    expiry: '',
    cvc: ''
  });

  const [boletoData, setBoletoData] = useState({
    companyName: '',
    cnpj: ''
  });

  const [voucher, setVoucher] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Helpers de formatação
  const formatCardNumber = (val: string) => {
    return val.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);
  };
  const formatExpiry = (val: string) => {
    return val.replace(/\D/g, '').replace(/^(\d{2})(\d)/, '$1/$2').slice(0, 5);
  };
  const formatCVC = (val: string) => {
    return val.replace(/\D/g, '').slice(0, 4);
  };
  const formatCNPJ = (val: string) => {
    return val.replace(/\D/g, '')
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const handleFinanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFinanceData({ ...financeData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let finalVal = value;
    if (name === 'number') finalVal = formatCardNumber(value);
    if (name === 'expiry') finalVal = formatExpiry(value);
    if (name === 'cvc') finalVal = formatCVC(value);

    setCardData({ ...cardData, [name]: finalVal });
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleBoletoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let finalVal = value;
    if (name === 'cnpj') finalVal = formatCNPJ(value);
    
    setBoletoData({ ...boletoData, [name]: finalVal });
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    let isValid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Validação Financeiro Geral
    if (!financeData.name.trim()) { newErrors.financeName = 'Nome obrigatório'; isValid = false; }
    if (!financeData.email.trim() || !emailRegex.test(financeData.email)) { newErrors.financeEmail = 'E-mail inválido'; isValid = false; }

    if (paymentMethod === 'credit') {
        if (!cardData.firstName.trim()) { newErrors.firstName = 'Nome obrigatório'; isValid = false; }
        if (!cardData.lastName.trim()) { newErrors.lastName = 'Sobrenome obrigatório'; isValid = false; }
        if (cardData.number.length < 19) { newErrors.cardNumber = 'Número incompleto'; isValid = false; }
        if (cardData.expiry.length < 5) { newErrors.expiry = 'Inválido'; isValid = false; }
        if (cardData.cvc.length < 3) { newErrors.cvc = 'Inválido'; isValid = false; }
    } else {
        if (!boletoData.companyName.trim()) { newErrors.boletoCompany = 'Empresa obrigatória'; isValid = false; }
        if (boletoData.cnpj.length < 18) { newErrors.boletoCnpj = 'CNPJ incompleto'; isValid = false; }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = () => {
    if (validate()) {
      if (paymentMethod === 'boleto') {
        setShowBoleto(true);
      } else {
        onSave();
      }
    }
  };

  // Visualização do Boleto Gerado
  if (showBoleto) {
    return (
      <div className="w-full bg-white rounded-[32px] shadow-[0_8px_40px_rgba(0,0,0,0.04)] p-6 md:p-14 border border-gray-100 animate-in zoom-in-95 duration-500 relative max-w-2xl mx-auto">
        {/* Header com Botão de Download */}
        <div className="flex flex-col mb-8 relative">
          <div className="mb-6">
            <div className="h-8 w-8 bg-[#5850EC] rounded-full flex items-center justify-center text-white font-bold">P</div>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h1 className="text-[22px] font-bold text-[#1e293b] tracking-tight">Detalhes do pagamento</h1>
            <button className="flex items-center gap-2 px-6 py-2.5 bg-[#5850EC] text-white text-[13px] font-bold rounded-full hover:bg-[#4E46E5] transition-all shadow-lg shadow-[#5850EC]/20 active:scale-95 w-full md:w-auto justify-center">
              Baixar Boleto
              <Download size={16} />
            </button>
          </div>
        </div>

        <div className="space-y-8">
          {/* Sua contratação */}
          <div className="space-y-3">
            <h2 className="text-[14px] font-bold text-[#1e293b]">Sua contratação</h2>
            <div className="w-full p-5 bg-white border border-[#5850EC] rounded-xl flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-1">
                 <span className="text-[15px] font-bold text-gray-800">Prospect</span>
                 <span className="text-[10px] font-bold text-gray-400 align-super">B2B</span>
              </div>
              <span className="text-[13px] font-bold text-[#5850EC]">R$ 249,00/mês</span>
            </div>
          </div>

          {/* Detalhes do Boleto */}
          <div className="space-y-3">
            <h2 className="text-[15px] font-extrabold text-[#1e293b]">Detalhes do Pagamento via Boleto</h2>
            
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm overflow-hidden">
              {/* Linha Superior */}
              <div className="flex flex-col md:flex-row justify-between border-b border-gray-100 pb-5 mb-5 gap-6">
                <div className="flex-1 space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Nome do Pagador / Endereço</p>
                  <p className="text-[13px] font-bold text-gray-800">{financeData.name}</p>
                  <p className="text-[12px] text-gray-500">Empresa: {boletoData.companyName}</p>
                  <p className="text-[12px] text-gray-500">CEP: 87807-87 Cascavel-Pr</p>
                </div>
                <div className="text-left md:text-right space-y-1 min-w-[140px]">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">CNPJ</p>
                  <p className="text-[12px] font-bold text-gray-800">{boletoData.cnpj}</p>
                </div>
                <div className="bg-gray-100 rounded-lg p-3 min-w-[120px] text-center flex flex-col justify-center">
                  <p className="text-[10px] font-bold text-gray-500 uppercase mb-1">Vencimento</p>
                  <p className="text-[16px] font-extrabold text-[#1e293b]">20/08/2024</p>
                </div>
              </div>

              {/* Linha do Meio */}
              <div className="flex flex-col md:flex-row justify-between border-b border-gray-100 pb-5 mb-5 gap-6">
                <div className="flex-1 space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Nome do Beneficiário</p>
                  <p className="text-[13px] font-bold text-gray-800">Prospect B2B Ltda</p>
                  <p className="text-[12px] text-gray-500">Rua João de Abreu</p>
                  <p className="text-[12px] text-gray-500">CEP: 87807-87 Cascavel-Pr</p>
                </div>
                <div className="text-left md:text-right space-y-1 min-w-[140px]">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">CNPJ</p>
                  <p className="text-[12px] font-bold text-gray-800">67.887.887/0001-87</p>
                </div>
                <div className="min-w-[140px] text-left md:text-right space-y-3">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Nosso Número</p>
                    <p className="text-[12px] font-bold text-gray-800">01002000300002</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Valor do Documento</p>
                    <p className="text-[13px] font-bold text-[#1e293b]">R$ 249,00</p>
                  </div>
                </div>
              </div>

              {/* Informações Adicionais */}
              <div className="space-y-1 mb-8">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Informações de Responsabilidade do Beneficiário</p>
                <p className="text-[13px] font-bold text-gray-800">{financeData.name}</p>
                <p className="text-[12px] text-gray-500">E-mail: {financeData.email}</p>
              </div>

              {/* Código de Barras Simulado */}
              <div className="pt-2">
                <div className="h-14 w-full bg-[repeating-linear-gradient(90deg,black,black_2px,transparent_2px,transparent_4px)] opacity-90 mb-2 rounded-sm"></div>
                <p className="text-[10px] font-mono text-gray-500 tracking-widest text-justify break-all">
                  01002000300002 01002000300002 01002000300002 01002000300002
                </p>
              </div>
            </div>
          </div>

          {/* Endereço de pagamento */}
          <div className="space-y-2 pt-2">
            <h2 className="text-[15px] font-extrabold text-[#1e293b]">Endereço de pagamento</h2>
            <div className="flex items-center justify-between group">
              <p className="text-[12px] text-gray-400 font-medium leading-relaxed">
                João de Abreu, Cascavel-PR , 87807-87Brasil
              </p>
              <button className="p-2 text-gray-400 hover:text-[#5850EC] transition-colors">
                <Pencil size={16} />
              </button>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-8 flex items-center justify-between border-t border-gray-50">
            <button 
              onClick={() => setShowBoleto(false)}
              className="text-[13px] font-bold text-gray-500 hover:text-gray-800 transition-colors flex items-center gap-1"
            >
              ‹ Voltar
            </button>
            <button
              onClick={onSave}
              className="px-10 py-3 bg-[#5850EC] text-white text-[14px] font-bold rounded-full hover:bg-[#4E46E5] transition-all shadow-lg shadow-[#5850EC]/20 active:scale-95"
            >
              Seguir
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Visualização Padrão (Formulário)
  return (
    <div className="w-full bg-white rounded-[32px] shadow-[0_8px_40px_rgba(0,0,0,0.04)] p-6 md:p-14 border border-gray-100 animate-in zoom-in-95 duration-500 relative max-w-2xl mx-auto">
      {/* Icone Superior */}
      <div className="flex flex-col mb-8">
        <div className="mb-6">
          <div className="h-8 w-8 bg-[#5850EC] rounded-full flex items-center justify-center text-white font-bold">P</div>
        </div>
        <h1 className="text-[22px] font-bold text-[#1e293b] tracking-tight">Detalhes do pagamento</h1>
      </div>

      <div className="space-y-8">
        {/* Sua contratação */}
        <div className="space-y-3">
          <h2 className="text-[14px] font-bold text-[#1e293b]">Sua contratação</h2>
          <div className="w-full p-5 bg-white border border-[#DCE1FF] rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-1">
               <span className="text-[15px] font-bold text-gray-800">Prospect</span>
               <span className="text-[10px] font-bold text-gray-400 align-super">B2B</span>
            </div>
            <span className="text-[13px] font-bold text-[#5850EC]">R$ 249,00/mês</span>
          </div>
        </div>

        {/* Cupom de desconto */}
        <div className="space-y-3">
             <h2 className="text-[15px] font-extrabold text-[#1e293b]">Cupom de desconto</h2>
             <div className="flex gap-3">
                <div className="relative flex-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300">
                        <Tag size={18} />
                    </span>
                    <input 
                        type="text" 
                        value={voucher}
                        onChange={(e) => setVoucher(e.target.value)}
                        placeholder="Adicionar código promocional"
                        className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:border-[#5850EC] outline-none text-[13px] text-gray-700 transition-colors"
                    />
                </div>
                <button className="px-6 bg-gray-900 text-white text-[13px] font-bold rounded-xl hover:bg-gray-800 transition-colors">
                    Aplicar
                </button>
             </div>
        </div>

        {/* Informações do financeiro */}
        <div className="space-y-4">
          <h2 className="text-[15px] font-extrabold text-[#1e293b]">Informações do financeiro</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Nome do responsável do financeiro*</label>
              <input 
                name="name"
                value={financeData.name}
                onChange={handleFinanceChange}
                type="text" 
                className={`w-full px-4 py-3 bg-white border ${errors.financeName ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:border-[#5850EC] outline-none text-[13px] text-gray-700 transition-colors`}
              />
              {errors.financeName && <span className="text-[10px] text-red-500">{errors.financeName}</span>}
            </div>
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">E-mail*</label>
              <input 
                name="email"
                value={financeData.email}
                onChange={handleFinanceChange}
                type="email" 
                className={`w-full px-4 py-3 bg-white border ${errors.financeEmail ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:border-[#5850EC] outline-none text-[13px] text-gray-700 transition-colors`}
              />
              {errors.financeEmail && <span className="text-[10px] text-red-500">{errors.financeEmail}</span>}
            </div>
          </div>
        </div>

        {/* Forma de pagamento */}
        <div className="space-y-3 relative" ref={dropdownRef}>
          <h2 className="text-[15px] font-extrabold text-[#1e293b]">Forma de pagamento</h2>
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl flex items-center justify-between text-[13px] font-medium text-gray-600 shadow-sm border-gray-200 hover:border-[#5850EC] transition-colors"
          >
            <div className="flex items-center gap-2">
                {paymentMethod === 'credit' ? (
                  <>
                    <CreditCard size={18} className="text-gray-400" />
                    <span>Cartão de Crédito</span>
                  </>
                ) : (
                  <>
                    <ReceiptText size={18} className="text-gray-400" />
                    <span>Boleto</span>
                  </>
                )}
            </div>
            <ChevronDown size={18} className={`text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {isDropdownOpen && (
            <div className="absolute top-full left-0 mt-2 w-full bg-white border border-gray-100 rounded-xl shadow-xl z-10 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <button 
                    onClick={() => { setPaymentMethod('credit'); setIsDropdownOpen(false); }}
                    className={`w-full px-4 py-3 text-left text-[13px] font-medium flex items-center gap-2 transition-colors ${paymentMethod === 'credit' ? 'bg-[#F5F5FF] text-[#5850EC]' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                    <CreditCard size={18} className={paymentMethod === 'credit' ? 'text-[#5850EC]' : 'text-gray-400'} />
                    Cartão de Crédito
                    {paymentMethod === 'credit' && <Check size={14} className="ml-auto text-[#5850EC]" />}
                </button>
                <button 
                    onClick={() => { setPaymentMethod('boleto'); setIsDropdownOpen(false); }}
                    className={`w-full px-4 py-3 text-left text-[13px] font-medium flex items-center gap-2 transition-colors ${paymentMethod === 'boleto' ? 'bg-[#F5F5FF] text-[#5850EC]' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                    <ReceiptText size={18} className={paymentMethod === 'boleto' ? 'text-[#5850EC]' : 'text-gray-400'} />
                    Boleto
                    {paymentMethod === 'boleto' && <Check size={14} className="ml-auto text-[#5850EC]" />}
                </button>
            </div>
          )}
        </div>

        {/* Detalhes Dinâmicos */}
        {paymentMethod === 'credit' ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <h2 className="text-[15px] font-extrabold text-[#1e293b]">Detalhes do cartão</h2>
                
                {/* Linha 1: Número do Cartão */}
                <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Número do cartão</label>
                    <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300">
                            <CreditCard size={18} />
                        </span>
                        <input 
                            name="number"
                            value={cardData.number}
                            onChange={handleCardChange}
                            type="text" 
                            placeholder="0000 0000 0000 0000"
                            className={`w-full pl-12 pr-4 py-3.5 bg-white border ${errors.cardNumber ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:border-[#5850EC] outline-none text-[13px] text-gray-700 shadow-sm transition-colors`}
                        />
                    </div>
                    {errors.cardNumber && <span className="text-[10px] text-red-500">{errors.cardNumber}</span>}
                </div>

                {/* Linha 2: MM/AA e CVV */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">MM/AA</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300">
                                <Calendar size={18} />
                            </span>
                            <input 
                                name="expiry"
                                value={cardData.expiry}
                                onChange={handleCardChange}
                                type="text" 
                                placeholder="MM/YY"
                                className={`w-full pl-12 pr-4 py-3.5 bg-white border ${errors.expiry ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:border-[#5850EC] outline-none text-[13px] text-gray-700 shadow-sm transition-colors`}
                            />
                        </div>
                        {errors.expiry && <span className="text-[10px] text-red-500">{errors.expiry}</span>}
                    </div>
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">CVV</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300">
                                <Lock size={16} />
                            </span>
                            <input 
                                name="cvc"
                                value={cardData.cvc}
                                onChange={handleCardChange}
                                type="text" 
                                placeholder="123"
                                className={`w-full pl-12 pr-4 py-3.5 bg-white border ${errors.cvc ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:border-[#5850EC] outline-none text-[13px] text-gray-700 shadow-sm transition-colors`}
                            />
                        </div>
                        {errors.cvc && <span className="text-[10px] text-red-500">{errors.cvc}</span>}
                    </div>
                </div>

                {/* Linha 3: Nome e Sobrenome */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Nome</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300">
                                <User size={18} />
                            </span>
                            <input 
                                name="firstName"
                                value={cardData.firstName}
                                onChange={handleCardChange}
                                type="text" 
                                placeholder="Nome"
                                className={`w-full pl-12 pr-4 py-3.5 bg-white border ${errors.firstName ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:border-[#5850EC] outline-none text-[13px] text-gray-700 shadow-sm transition-colors`}
                            />
                        </div>
                        {errors.firstName && <span className="text-[10px] text-red-500">{errors.firstName}</span>}
                    </div>
                    <div className="space-y-1.5">
                         <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Sobrenome</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300">
                                <User size={18} />
                            </span>
                            <input 
                                name="lastName"
                                value={cardData.lastName}
                                onChange={handleCardChange}
                                type="text" 
                                placeholder="Sobrenome"
                                className={`w-full pl-12 pr-4 py-3.5 bg-white border ${errors.lastName ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:border-[#5850EC] outline-none text-[13px] text-gray-700 shadow-sm transition-colors`}
                            />
                        </div>
                        {errors.lastName && <span className="text-[10px] text-red-500">{errors.lastName}</span>}
                    </div>
                </div>
            </div>
        ) : (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                 <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-extrabold text-[#1e293b]">Detalhes do Boleto</h2>
                    <button className="text-gray-400 hover:text-[#5850EC] transition-colors">
                        <Pencil size={18} />
                    </button>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Nome da Empresa</label>
                        <input 
                            name="companyName"
                            value={boletoData.companyName}
                            onChange={handleBoletoChange}
                            type="text" 
                            placeholder="MapperIdea"
                            className={`w-full px-4 py-3.5 bg-white border ${errors.boletoCompany ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:border-[#5850EC] outline-none text-[13px] text-gray-700 shadow-sm transition-colors`}
                        />
                        {errors.boletoCompany && <span className="text-[10px] text-red-500">{errors.boletoCompany}</span>}
                    </div>
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">CNPJ</label>
                        <input 
                            name="cnpj"
                            value={boletoData.cnpj}
                            onChange={handleBoletoChange}
                            type="text" 
                            placeholder="00.000.000/0000-00"
                            className={`w-full px-4 py-3.5 bg-white border ${errors.boletoCnpj ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:border-[#5850EC] outline-none text-[13px] text-gray-700 shadow-sm transition-colors`}
                        />
                        {errors.boletoCnpj && <span className="text-[10px] text-red-500">{errors.boletoCnpj}</span>}
                    </div>
                 </div>
            </div>
        )}

        {/* Endereço de pagamento */}
        <div className="space-y-2 pt-2">
          <h2 className="text-[15px] font-extrabold text-[#1e293b]">Endereço de pagamento</h2>
          <div className="flex items-center justify-between group">
            <p className="text-[12px] text-gray-400 font-medium leading-relaxed">
              Avenida Titto Muffato, Foz do Iguaçu, 00000-00 Brasil
            </p>
            <button className="p-2 text-gray-400 hover:text-[#5850EC] transition-colors">
              <Pencil size={16} />
            </button>
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-8 flex items-center justify-between border-t border-gray-50">
          <button 
            onClick={onBack}
            className="text-[13px] font-bold text-gray-500 hover:text-gray-800 transition-colors flex items-center gap-1"
          >
            ‹ Voltar
          </button>
          <button
            onClick={handleSubmit}
            className="px-10 py-3 bg-[#5850EC] text-white text-[14px] font-bold rounded-full hover:bg-[#4E46E5] transition-all shadow-lg shadow-[#5850EC]/20 active:scale-95"
          >
            {paymentMethod === 'credit' ? 'Salvar' : 'Gerar boleto'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentDetailsCard;
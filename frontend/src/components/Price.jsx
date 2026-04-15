import { useCurrency } from '../hooks/useCurrency';

export default function Price({ amount, originalPrice, className = '' }) {
  const symbol = useCurrency();
  
  if (originalPrice) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span className="text-gray-400 line-through text-sm">{symbol}{originalPrice}</span>
        <span className="text-[#8B5A2B] font-bold">{symbol}{amount}</span>
      </div>
    );
  }
  
  return (
    <span className={`text-[#8B5A2B] font-bold ${className}`}>
      {symbol}{amount}
    </span>
  );
}
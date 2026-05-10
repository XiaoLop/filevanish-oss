import { TRUST_CARDS } from '../lib/constants';
import * as Icons from 'lucide-react';

export default function TrustCards() {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
      {TRUST_CARDS.map((card, index) => {
        const IconComponent = (Icons as any)[card.icon];
        return (
          <div key={index} className="bg-zinc-900/50 rounded-2xl p-8 border border-zinc-700 shadow-sm hover:shadow-md hover:border-zinc-600 transition-all duration-300 group text-left">
            <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 mb-6 shadow-inner group-hover:bg-indigo-500/20 group-hover:text-indigo-300 transition-all">
              {IconComponent && <IconComponent className="w-6 h-6" />}
            </div>
            <h3 className="text-lg font-black tracking-tight text-white mb-2 uppercase leading-none">{card.title}</h3>
            <p className="text-zinc-400 font-medium text-sm leading-relaxed">{card.description}</p>
          </div>
        );
      })}
    </div>
  );
}

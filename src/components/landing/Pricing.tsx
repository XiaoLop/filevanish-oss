import { Link } from 'react-router-dom';
import { Check, Terminal } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'For personal use and getting started.',
    features: [
      'End-to-end encryption',
      'Up to 100 MB per file',
      '7-day link expiry',
      '5 views per link',
      '10 uploads per day',
    ],
    cta: 'Get Started Free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$5',
    priceAnnual: '$48',
    period: '/month',
    periodAnnual: '/year',
    description: 'For professionals who need full control.',
    features: [
      'Everything in Free',
      'Up to 2 GB per file',
      'Custom expiry (1 hour to 30 days)',
      'Unlimited views per link',
      'Self-destruct after viewing',
      'Password & passphrase protection',
      'File requests from others',
      'Cross-device vault',
    ],
    cta: 'Upgrade to Pro',
    highlighted: true,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 sm:py-32 border-t border-primary/8">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="retro-badge mb-4 mx-auto">
            <Terminal className="w-3 h-3" />
            <span>Pricing</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-mono font-bold tracking-tight text-white/90 mb-6">
            Simple pricing. No surprises.
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-base leading-relaxed">
            Every plan includes zero-knowledge encryption. Upgrade only when you need more.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`crt-panel flex flex-col p-8 rounded-md transition-all duration-300 ${
                plan.highlighted
                  ? 'border-green-500/15'
                  : 'hover:border-primary/20'
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-6 px-3 py-1 retro-badge-green text-[9px] font-mono font-medium uppercase tracking-[0.12em] rounded-sm z-10">
                  Recommended
                </div>
              )}
              <div className="relative z-10">
                <div className="mb-6">
                  <h3 className="text-lg font-mono font-semibold phosphor-text mb-2 tracking-wide">{plan.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-mono font-bold phosphor-text-bright">{plan.price}</span>
                    <span className="text-[13px] text-muted-foreground font-mono">{plan.period}</span>
                  </div>
                  {plan.priceAnnual && (
                    <p className="text-[12px] phosphor-text-green mt-1 font-mono">{plan.priceAnnual}{plan.periodAnnual} — save 20%</p>
                  )}
                  <p className="text-[13px] text-muted-foreground/70 mt-2">{plan.description}</p>
                </div>

                <div className="h-px bg-primary/8 mb-6" />

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.highlighted ? 'phosphor-icon-green' : 'phosphor-icon'}`} />
                      <span className="text-[13px] text-muted-foreground/80">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to="/app"
                  className={`block w-full text-center py-3 px-6 rounded-md text-[11px] font-mono font-medium tracking-wider transition-colors ${
                    plan.highlighted
                      ? 'retro-btn-primary text-primary-foreground'
                      : 'bg-transparent border border-primary/10 text-muted-foreground hover:bg-primary/3 hover:border-primary/20 phosphor-text'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

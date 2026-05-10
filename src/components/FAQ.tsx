import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { FAQ_DATA } from '../lib/constants';
import { HelpCircle } from 'lucide-react';

export default function FAQ() {
  return (
    <Accordion type="single" collapsible className="space-y-4 w-full text-left">
      {FAQ_DATA.map((item, index) => (
        <AccordionItem key={index} value={`item-${index}`} className="glass-panel border border-border/50 rounded-sm overflow-hidden transition-all duration-700 hover:border-primary/20 shadow-2xl backdrop-blur-xl">
          <AccordionTrigger className="px-8 py-6 min-h-[72px] text-[11px] font-medium text-foreground/80 hover:text-primary transition-all uppercase tracking-[0.3em] hover:no-underline text-left">
            <div className="flex items-center gap-5">
              <div className="p-2.5 bg-secondary/30 border border-border/50 rounded-sm text-primary/60 shadow-inner">
                <HelpCircle className="w-4 h-4 shrink-0" />
              </div>
              <span className="leading-relaxed">{item.question}</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-12 pb-10 text-muted-foreground/60 font-medium tracking-wide text-[13px] leading-loose text-left border-t border-border/30 pt-10 bg-background/10">
            <div className="max-w-3xl">
              {item.answer}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

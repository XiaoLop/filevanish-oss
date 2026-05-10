import { useState } from 'react';
import { ChevronDown, Terminal } from 'lucide-react';

const faqItems = [
  {
    question: 'How does zero-knowledge encryption work?',
    answer: 'Your files are encrypted in your browser using AES-256-GCM before they ever leave your device. The encryption keys are generated locally and never sent to our servers. This means we literally cannot read your files, even if compelled to.',
  },
  {
    question: 'Can FileVanish access my files?',
    answer: 'No. Your files are encrypted client-side, and only the passphrase holder can decrypt them. We never see your unencrypted data, your keys, or your passphrases. This is verified by our architecture.',
  },
  {
    question: 'What happens when a link expires?',
    answer: 'Once a link reaches its expiry or download limit, the encrypted file is permanently deleted from our servers. No backups, no recovery. This is by design for your privacy.',
  },
  {
    question: 'What is "burn after reading"?',
    answer: 'When you enable burn after reading, your file link self-destructs after the first download. The recipient gets exactly one chance to decrypt and save the file, then it\'s gone forever.',
  },
  {
    question: 'Is there a file size limit?',
    answer: 'Free accounts can share files up to 100MB. Pro accounts can share files up to 2GB. All files are encrypted with the same AES-256-GCM standard regardless of size.',
  },
  {
    question: 'Do I need to create an account?',
    answer: 'No account is required to share files. You can start encrypting and sharing immediately. Pro features are available after upgrading.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-24 sm:py-32 border-t border-primary/8">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="retro-badge mb-4 mx-auto">
            <Terminal className="w-3 h-3" />
            <span>FAQ</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-mono font-bold tracking-tight text-white/90">
            Questions & Answers
          </h2>
        </div>

        <div className="space-y-2">
          {faqItems.map((item, i) => (
            <div
              key={i}
              className="crt-panel rounded-md overflow-hidden transition-all duration-200 hover:border-primary/20"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left group relative z-10"
              >
                <span className="text-[13px] font-mono font-medium phosphor-text pr-4">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 phosphor-icon shrink-0 transition-transform duration-200 ${openIndex === i ? 'rotate-180' : ''}`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-200 relative z-10 ${
                  openIndex === i ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="px-6 pb-6 text-[13px] text-muted-foreground/70 leading-relaxed border-t border-primary/6 pt-5">
                  {item.answer}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

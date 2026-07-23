import { useState } from 'react';

interface AccordionItem {
  id: string;
  title: string;
  content: string;
}

interface AccordionProps {
  items: AccordionItem[];
}

const Accordion = ({ items }: AccordionProps) => {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  if (!items.length) {
    return (
      <p className="py-12 text-center text-sm text-muted font-body">
        No questions available yet.
      </p>
    );
  }

  return (
    <div className="divide-y divide-gold-soft/30">
      {items.map((item) => (
        <div key={item.id}>
          <button
            onClick={() => toggle(item.id)}
            className="flex w-full items-center justify-between py-5 text-left font-body text-base font-medium text-cream transition-colors hover:text-gold"
          >
            <span>{item.title}</span>
            <span
              className={`ml-4 text-gold text-lg transition-transform duration-200 ${
                openId === item.id ? 'rotate-45' : ''
              }`}
            >
              +
            </span>
          </button>
          <div
            className={`overflow-hidden transition-all duration-200 ${
              openId === item.id ? 'pb-5' : 'max-h-0'
            }`}
          >
            <p className="text-sm text-muted font-body leading-relaxed">
              {item.content}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Accordion;

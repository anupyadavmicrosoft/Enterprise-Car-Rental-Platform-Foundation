import React, { useState } from 'react';
import { ChevronDown, Search, ThumbsUp, ThumbsDown, HelpCircle } from 'lucide-react';
import { PLATFORM_FAQS } from '../../data/mockVehicles';

export interface FAQAccordionProps {
  faqs?: typeof PLATFORM_FAQS;
  className?: string;
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({
  faqs = PLATFORM_FAQS,
  className = '',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedIndices, setExpandedIndices] = useState<number[]>([0]); // First item open by default
  const [feedback, setFeedback] = useState<Record<number, boolean | null>>({});

  const categories = ['All', ...Array.from(new Set(faqs.map((f) => f.category)))];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCat = selectedCategory === 'All' || faq.category === selectedCategory;
    const matchesQuery =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const toggleIndex = (index: number) => {
    if (expandedIndices.includes(index)) {
      setExpandedIndices(expandedIndices.filter((i) => i !== index));
    } else {
      setExpandedIndices([...expandedIndices, index]);
    }
  };

  const handleFeedback = (e: React.MouseEvent, index: number, isHelpful: boolean) => {
    e.stopPropagation();
    setFeedback({ ...feedback, [index]: isHelpful });
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Search & Category Filter Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search questions or policies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        {/* Categories Pills */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
            <HelpCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No matching questions found</p>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search query or select another category tab above.
            </p>
          </div>
        ) : (
          filteredFaqs.map((faq, idx) => {
            const isOpen = expandedIndices.includes(idx);
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-200"
              >
                <button
                  type="button"
                  onClick={() => toggleIndex(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 text-xs font-black flex items-center justify-center shrink-0">
                      Q
                    </span>
                    <span>{faq.question}</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50 space-y-3">
                    <p className="pl-9">{faq.answer}</p>

                    {/* Feedback row */}
                    <div className="pl-9 flex items-center gap-4 text-[11px] text-slate-400 pt-2">
                      <span>Was this helpful?</span>
                      {feedback[idx] === true ? (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          ✓ Thank you for your feedback!
                        </span>
                      ) : feedback[idx] === false ? (
                        <span className="text-rose-600 font-bold flex items-center gap-1">
                          Thanks, our team will refine this answer.
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => handleFeedback(e, idx, true)}
                            className="p-1 rounded hover:bg-slate-200 text-slate-600 hover:text-emerald-600 transition-colors flex items-center gap-1"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" /> Yes
                          </button>
                          <button
                            onClick={(e) => handleFeedback(e, idx, false)}
                            className="p-1 rounded hover:bg-slate-200 text-slate-600 hover:text-rose-600 transition-colors flex items-center gap-1"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" /> No
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

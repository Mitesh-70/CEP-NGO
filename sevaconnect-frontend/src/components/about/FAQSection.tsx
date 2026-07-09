"use client";

import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What is SevaSaarthi?",
    answer:
      "SevaSaarthi is a platform that connects NGOs and colleges to collaborate on social impact projects and address real-world problems together.",
  },
  {
    question: "Who can join SevaSaarthi?",
    answer:
      "Both registered and verified Non-Governmental Organizations (NGOs) and recognized Educational Institutions (Colleges/Universities) are welcome to register and collaborate on the platform.",
  },
  {
    question: "How can NGOs and colleges collaborate on the platform?",
    answer:
      "NGOs publish community challenges as Problem Statements. College representatives can browse, filter, and request allocation for these projects. Once accepted, students and faculty work directly with the NGO.",
  },
  {
    question: "Is SevaSaarthi free to use?",
    answer:
      "Yes, SevaSaarthi is a community-driven, non-commercial ecosystem designed to promote social impact and experiential learning, and is entirely free for authorized organizations.",
  },
  {
    question: "How are NGOs and colleges verified?",
    answer:
      "Our team manually reviews registration documents, affiliation records, and NGO credentials before awarding a Verification Badge, ensuring a trusted collaboration environment.",
  },
  {
    question: "How can I get support if I face any issues?",
    answer:
      "You can reach out to us directly through the Contact Us form, email us at support@sevasaarthi.org, or call our support line during working hours (Mon - Sat: 9:00 AM - 6:00 PM).",
  },
];

export default function FAQSection() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-slate-900 mb-12">
          Frequently Asked Questions
        </h2>

        <div className="max-w-4xl mx-auto space-y-4">
          {faqs.map((faq, idx) => (
            <details
              key={idx}
              className="border border-slate-100 rounded-2xl overflow-hidden shadow-sm bg-white group transition-all duration-300"
              open={idx === 0}
            >
              <summary className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50/50 transition-colors cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <div className="flex items-center gap-4">
                  {/* Q Circle Icon */}
                  <div className="w-8 h-8 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center font-bold text-sm flex-shrink-0">
                    Q
                  </div>
                  <span className="font-semibold text-slate-800 text-sm md:text-base">
                    {faq.question}
                  </span>
                </div>
                <ChevronDown className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform duration-200" />
              </summary>
              <div className="px-5 pb-5 pt-1 pl-17 text-slate-600 text-sm md:text-base border-t border-slate-50/50 leading-relaxed bg-slate-50/30">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
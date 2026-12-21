export function foundationDocuments(hi: boolean) {
  const tax = hi ? "आयकर विभाग" : "Income Tax Department";
  const period = hi ? "निर्धारण वर्ष 2026–27 से 2028–29" : "Assessment years 2026–27 to 2028–29";
  return [
    {
      id: "identity",
      title: hi ? "संस्था का पंजीकरण" : "Foundation registration",
      documents: [
        {
          slug: "incorporation",
          title: hi ? "निगमन प्रमाणपत्र" : "Certificate of Incorporation",
          description: hi
            ? "कंपनी अधिनियम की धारा 8 के अंतर्गत फाउंडेशन का पंजीकरण।"
            : "The foundation’s registration as a Section 8 company.",
          reference: "CIN U85300BR2022NPL055854",
          authority: hi ? "कॉर्पोरेट कार्य मंत्रालय" : "Ministry of Corporate Affairs",
          date: hi ? "5 जनवरी 2022" : "5 Jan 2022",
          pages: 1,
        },
        {
          slug: "ngo-darpan",
          title: hi ? "एनजीओ दर्पण पंजीकरण" : "NGO Darpan registration",
          description: hi
            ? "नीति आयोग के दर्पण पोर्टल पर फाउंडेशन का विवरण और पदाधिकारियों की सूची।"
            : "The foundation’s profile and office bearers on the NGO Darpan portal.",
          reference: "BR/2022/055854",
          authority: hi ? "नीति आयोग" : "NITI Aayog",
          date: hi ? "7 सितंबर 2022" : "7 Sep 2022",
          pages: 2,
        },
      ],
    },
    {
      id: "tax",
      title: hi ? "कर संबंधी दस्तावेज़" : "Tax registrations",
      documents: [
        {
          slug: "pan",
          title: hi ? "फाउंडेशन का ई-पैन" : "Foundation e-PAN",
          description: hi
            ? "श्रीमती अनीता देवी फाउंडेशन को जारी स्थायी खाता संख्या।"
            : "Permanent Account Number issued to Shrimati Anita Devi Foundation.",
          reference: "ABHCS6171P",
          authority: tax,
          date: null,
          pages: 1,
        },
        {
          slug: "section-12a",
          title: hi ? "धारा 12A का अनंतिम पंजीकरण" : "Section 12A provisional registration",
          description: hi ? `फॉर्म 10AC · ${period}` : `Form 10AC · ${period}`,
          reference: "ABHCS6171PE20251",
          authority: tax,
          date: hi ? "11 अक्टूबर 2025" : "11 Oct 2025",
          pages: 2,
        },
        {
          slug: "section-80g",
          title: hi ? "धारा 80G का अनंतिम अनुमोदन" : "Section 80G provisional approval",
          description: hi ? `फॉर्म 10AC · ${period}` : `Form 10AC · ${period}`,
          reference: "ABHCS6171PF20251",
          authority: tax,
          date: hi ? "11 अक्टूबर 2025" : "11 Oct 2025",
          pages: 2,
        },
      ],
    },
  ];
}
export type FoundationDocument = ReturnType<
  typeof foundationDocuments
>[number]["documents"][number];

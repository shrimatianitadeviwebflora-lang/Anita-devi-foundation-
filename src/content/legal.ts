import type { Locale } from "@/lib/i18n";

// Based on the previous website's policy pages.
export type LegalBlock = { t: "h" | "p"; v: string } | { t: "ul"; v: string[] };
export type LegalSlug =
  "privacy-policy-2" | "terms-and-conditions" | "refund-cancellation" | "disclaimers";

export const legalPages: Record<LegalSlug, { title: string; blocks: LegalBlock[] }> = {
  "privacy-policy-2": {
    title: "Privacy Policy",
    blocks: [
      {
        t: "p",
        v: "At Shrimati Anita Devi Foundation (https://shrimatianitadevifoundation.org/), protecting the privacy of our donors, volunteers, and visitors matters deeply to us. This page explains in simple words what information our website collects and how we use it.",
      },
      {
        t: "p",
        v: "If you have any questions about how your details are handled, please email us at shrimatianitadevi.foundation16@gmail.com or call +91 95607 72533.",
      },
      {
        t: "h",
        v: "What Information We Collect",
      },
      {
        t: "p",
        v: "When you fill out our donation or contact form, we only collect the details you choose to share — such as your name, email address, phone number, and (if you ask for an 80G tax receipt) your PAN and postal address. We use this information to process and verify donations, send your receipt, reply to your message, or coordinate seva drives.",
      },
      {
        t: "h",
        v: "Website Logs & Technical Info",
      },
      {
        t: "p",
        v: "Like most websites, our hosting servers automatically record basic technical visit logs such as browser type, date and time, pages visited, and general network address (IP). These logs do not identify you personally and are used only to keep the website running smoothly and safely.",
      },
      {
        t: "h",
        v: "Cookies",
      },
      {
        t: "p",
        v: "Our website uses small browser cookies to remember simple preferences — such as whether you chose English or Hindi — so the site works smoothly for you. You can turn off cookies anytime in your browser settings.",
      },
      {
        t: "p",
        v: "Ad measurement starts automatically when you visit /donate unless you have turned it off. Meta Pixel and our server share donation-page visits, checkout starts and verified donation events, including amount and currency, with Meta to measure our ads. Matching may include existing Meta browser and click cookies, browser information and the real visitor IP from a configured trusted hosting platform. Donor email and phone numbers, including hashes, PAN, postal address, dedication, donation-purpose fields and sensitive payment details are not sent. Other website pages do not start ad measurement. You can turn measurement off or back on under Ad measurement settings on this Privacy Policy page; a previous decline remains in effect. Turning it off stops future sharing and cancels pending server events when the request reaches our server; it cannot recall events already sent to Meta.",
      },
      {
        t: "h",
        v: "Payments & External Services",
      },
      {
        t: "p",
        v: "Razorpay processes online donations. We share your name, email, mobile number, amount and order reference for checkout. We store your donation details, including optional tax receipt information, in our records. A reference in your browser tab lets you check payment status after returning from a UPI app. You may also transfer directly through your bank. We never see or store your card number, CVV, UPI PIN, or bank password. External websites linked from our site, such as YouTube, Instagram, or Facebook, follow their own privacy rules.",
      },
      {
        t: "h",
        v: "Children's Privacy",
      },
      {
        t: "p",
        v: "We do not knowingly collect personal details from children under the age of 13. If you believe a child has shared personal information on our site, please contact us right away and we will remove it promptly.",
      },
      {
        t: "h",
        v: "Website Scope & Your Consent",
      },
      {
        t: "p",
        v: "This Privacy Policy applies to information shared on https://shrimatianitadevifoundation.org/. By using our website, you agree to this Privacy Policy and our Terms and Conditions.",
      },
    ],
  },
  "terms-and-conditions": {
    title: "Terms and Conditions",
    blocks: [
      {
        t: "h",
        v: "Welcome to Shrimati Anita Devi Foundation",
      },
      {
        t: "p",
        v: "These Terms and Conditions set out simple rules for using the official website of Shrimati Anita Devi Foundation at https://shrimatianitadevifoundation.org/.",
      },
      {
        t: "p",
        v: "By visiting or using this website, you agree to follow these terms under applicable Indian law. If you do not agree with these terms, please do not use this website.",
      },
      {
        t: "h",
        v: "Cookies",
      },
      {
        t: "p",
        v: "This website uses basic cookies (for example, to remember your chosen language) in line with our Privacy Policy. By using the site, you agree to this cookie usage.",
      },
      {
        t: "h",
        v: "Use of Website Content",
      },
      {
        t: "p",
        v: "Unless stated otherwise, Shrimati Anita Devi Foundation owns the text, photos, and materials published on https://shrimatianitadevifoundation.org/. You are welcome to read and share links for personal, non-commercial awareness.",
      },
      {
        t: "p",
        v: "Without our written permission, please do not:",
      },
      {
        t: "ul",
        v: [
          "Republish or copy our website content as your own",
          "Sell, rent, or use our content or photos for commercial gain",
          "Misuse our name, registration number (BR/2022/055854), PAN (ABHCS6171P), or bank/UPI details",
        ],
      },
      {
        t: "h",
        v: "Links to Our Website",
      },
      {
        t: "p",
        v: "News outlets, community groups, search engines, and government bodies may link to our home page as long as the link is honest, does not mislead anyone, and does not falsely claim an official partnership or endorsement.",
      },
      {
        t: "p",
        v: "If you represent an organisation and would like to link to our site or use our logo for a CSR or community partnership, please email shrimatianitadevi.foundation16@gmail.com first.",
      },
      {
        t: "h",
        v: "No Unauthorised Framing & Link Removal",
      },
      {
        t: "p",
        v: "You may not place frames around our webpages that alter how our website looks. We may ask any site to remove a link to our website if it is misleading or inappropriate. If you notice any broken or concerning link on our website, please tell us and we will review it promptly.",
      },
      {
        t: "h",
        v: "Accuracy & Availability",
      },
      {
        t: "p",
        v: "We try to keep all information on this website accurate and up to date, though we cannot promise the site will be error-free or available without interruption at all times.",
      },
      {
        t: "h",
        v: "Liability",
      },
      {
        t: "p",
        v: "To the fullest extent allowed under Indian law, Shrimati Anita Devi Foundation is not liable for indirect losses or damages arising from free use of this informational website. Nothing in these terms limits any responsibility that cannot be excluded under Indian law.",
      },
    ],
  },
  "refund-cancellation": {
    title: "Refund and Cancellation Policy",
    blocks: [
      {
        t: "p",
        v: "Shrimati Anita Devi Foundation follows a strict no-refund and no-cancellation policy for all donations. Because donated funds are put to work quickly for meal drives, women support, Gau Seva, and nature care, every donation is treated as final once completed.",
      },
      {
        t: "p",
        v: "We understand that typing mistakes can happen or someone may wish to change a payment later. However, to keep our accounts clear, fair, and steady for our ground programmes, we cannot issue refunds or cancel donations once processed — including donations made by mistake or for a higher amount than intended.",
      },
      {
        t: "p",
        v: "Please double-check your chosen cause, donation amount, PAN, and address before confirming your payment. If you need help with your donation receipt or 80G details, please contact us at shrimatianitadevi.foundation16@gmail.com or +91 95607 72533.",
      },
    ],
  },
  disclaimers: {
    title: "Disclaimer",
    blocks: [
      {
        t: "p",
        v: "All information on https://shrimatianitadevifoundation.org/ is shared in good faith for general awareness about our NGO and seva programmes. While we try to keep everything accurate and current, we make no legal guarantee about completeness, and any action you take based on website content is at your own discretion.",
      },
      {
        t: "p",
        v: "Sample images used for causes where real drive photos are still being added are clearly marked so donors always know what is real field photography and what is a sample.",
      },
      {
        t: "p",
        v: "Our website includes links to external platforms such as YouTube, Instagram, Facebook, and payment services. We do not control those third-party sites, and their privacy policies and terms apply once you leave our website.",
      },
      {
        t: "h",
        v: "Consent",
      },
      {
        t: "p",
        v: "By using our website, you agree to this Disclaimer and its terms.",
      },
      {
        t: "h",
        v: "Updates",
      },
      {
        t: "p",
        v: "Whenever we update this Disclaimer, the updated version will be posted clearly on this page.",
      },
    ],
  },
};

export const legalPagesHi: Record<LegalSlug, { title: string; blocks: LegalBlock[] }> = {
  "privacy-policy-2": {
    title: "गोपनीयता नीति",
    blocks: [
      {
        t: "p",
        v: "shrimatianitadevifoundation.org (https://shrimatianitadevifoundation.org/) पर हमारे आगंतुकों की गोपनीयता हमारी प्रमुख प्राथमिकताओं में से एक है। इस गोपनीयता नीति दस्तावेज़ में यह विवरण दिया गया है कि shrimatianitadevifoundation.org द्वारा किस प्रकार की जानकारी एकत्र और दर्ज की जाती है तथा हम उसका उपयोग कैसे करते हैं।",
      },
      {
        t: "p",
        v: "यदि हमारी गोपनीयता नीति के संबंध में आपके कोई अतिरिक्त प्रश्न हैं या अधिक जानकारी की आवश्यकता है, तो कृपया हमसे निःसंकोच संपर्क करें।",
      },
      { t: "h", v: "लॉग फ़ाइलें (Log Files)" },
      {
        t: "p",
        v: "shrimatianitadevifoundation.org लॉग फ़ाइलों के उपयोग की मानक प्रक्रिया का पालन करता है। ये फ़ाइलें वेबसाइट पर आने वाले आगंतुकों का रिकॉर्ड दर्ज करती हैं। सभी होस्टिंग कंपनियाँ होस्टिंग सेवाओं के विश्लेषण के अंतर्गत यह कार्य करती हैं। लॉग फ़ाइलों द्वारा एकत्र की जाने वाली जानकारी में इंटरनेट प्रोटोकॉल (IP) पते, ब्राउज़र का प्रकार, इंटरनेट सेवा प्रदाता (ISP), दिनांक और समय, रेफ़रिंग/एग्ज़िट पेज तथा क्लिक की संख्या शामिल हो सकती है। यह किसी भी व्यक्तिगत रूप से पहचान योग्य जानकारी से जुड़ी नहीं होती है। इस जानकारी का उद्देश्य रुझानों का विश्लेषण करना, साइट का संचालन करना, वेबसाइट पर उपयोगकर्ताओं की गतिविधि को समझना और जनसांख्यिकीय जानकारी एकत्र करना है।",
      },
      { t: "h", v: "ऑनलाइन दान" },
      {
        t: "p",
        v: "यदि आपने विज्ञापन मापन बंद नहीं किया है, तो /donate पर आते ही यह अपने आप शुरू होता है। Meta Pixel और हमारा सर्वर विज्ञापन मापने के लिए दान पेज की विज़िट, चेकआउट और पुष्टि किए गए दान की राशि व मुद्रा Meta से साझा करते हैं। मिलान में मौजूदा Meta कुकी, ब्राउज़र जानकारी और विश्वसनीय होस्टिंग से प्राप्त वास्तविक IP शामिल हो सकते हैं। दानकर्ता का ईमेल या मोबाइल नंबर, उनके हैश सहित, PAN, डाक पता, समर्पण, दान का उद्देश्य और संवेदनशील भुगतान विवरण नहीं भेजे जाते। वेबसाइट के अन्य पेज विज्ञापन मापन शुरू नहीं करते। इस गोपनीयता नीति पेज की विज्ञापन मापन सेटिंग्स से इसे बंद या दोबारा चालू करें; आपकी पिछली अस्वीकृति लागू रहती है। बंद करने का अनुरोध सर्वर तक पहुँचने पर आगे का साझाकरण और लंबित इवेंट रुकते हैं; पहले भेजे इवेंट वापस नहीं लिए जा सकते।",
      },
      {
        t: "p",
        v: "ऑनलाइन दान के लिए हम Razorpay के साथ आपका नाम, ईमेल, मोबाइल नंबर, राशि और ऑर्डर संदर्भ साझा करते हैं। हम दान का विवरण और अनुरोध करने पर कर रसीद की जानकारी रखते हैं। आपके ब्राउज़र टैब में एक संदर्भ सहेजा जाता है ताकि UPI ऐप से लौटने पर भुगतान की स्थिति जाँची जा सके। आप सीधे बैंक ट्रांसफर भी कर सकते हैं।",
      },
      { t: "h", v: "कुकीज़ और वेब बीकन" },
      {
        t: "p",
        v: "अन्य वेबसाइटों की तरह shrimatianitadevifoundation.org भी “कुकीज़” का उपयोग करता है। इन कुकीज़ का उपयोग आगंतुकों की प्राथमिकताओं और वेबसाइट के उन पेजों से संबंधित जानकारी सहेजने के लिए किया जाता है, जिन्हें आगंतुक ने देखा है। इस जानकारी का उपयोग उपयोगकर्ता के ब्राउज़र प्रकार और अन्य विवरण के आधार पर वेब पेज सामग्री को अनुकूलित करके उपयोगकर्ता अनुभव को बेहतर बनाने के लिए किया जाता है।",
      },
      { t: "h", v: "हमारे विज्ञापन सहयोगी" },
      {
        t: "p",
        v: "हमारी साइट पर कुछ विज्ञापनदाता कुकीज़ और वेब बीकन का उपयोग कर सकते हैं। उपयोगकर्ता डेटा से संबंधित नीतियों के लिए हमारे प्रत्येक विज्ञापन सहयोगी की अपनी अलग गोपनीयता नीति होती है।",
      },
      { t: "h", v: "गोपनीयता नीतियाँ" },
      {
        t: "p",
        v: "आप shrimatianitadevifoundation.org के प्रत्येक विज्ञापन सहयोगी की गोपनीयता नीति देखने के लिए इस सूची का संदर्भ ले सकते हैं।",
      },
      {
        t: "p",
        v: "तृतीय-पक्ष विज्ञापन सर्वर या नेटवर्क अपने विज्ञापनों और लिंक में कुकीज़, जावास्क्रिप्ट या वेब बीकन जैसी तकनीकों का उपयोग करते हैं, जो सीधे उपयोगकर्ताओं के ब्राउज़र पर भेजे जाते हैं। ऐसा होने पर उन्हें स्वतः आपका IP पता प्राप्त होता है। इन तकनीकों का उपयोग उनके विज्ञापन अभियानों की प्रभावशीलता मापने और आपके द्वारा देखी जाने वाली वेबसाइटों पर दिखाई देने वाली विज्ञापन सामग्री को व्यक्तिगत बनाने के लिए किया जाता है।",
      },
      {
        t: "p",
        v: "कृपया ध्यान दें कि तृतीय-पक्ष विज्ञापनदाताओं द्वारा उपयोग की जाने वाली इन कुकीज़ पर shrimatianitadevifoundation.org की कोई पहुँच या नियंत्रण नहीं है।",
      },
      { t: "h", v: "तृतीय-पक्ष गोपनीयता नीति" },
      {
        t: "p",
        v: "shrimatianitadevifoundation.org की गोपनीयता नीति अन्य विज्ञापनदाताओं या वेबसाइटों पर लागू नहीं होती है। अतः अधिक विस्तृत जानकारी के लिए हम आपको इन तृतीय-पक्ष विज्ञापन सर्वरों की संबंधित गोपनीयता नीतियों को देखने की सलाह देते हैं, जिनमें कुछ विकल्पों से बाहर निकलने (opt-out) के निर्देश शामिल हो सकते हैं।",
      },
      {
        t: "p",
        v: "आप अपने ब्राउज़र विकल्पों के माध्यम से कुकीज़ को अक्षम कर सकते हैं। विशिष्ट वेब ब्राउज़र के साथ कुकी प्रबंधन की विस्तृत जानकारी संबंधित ब्राउज़र की वेबसाइटों पर उपलब्ध है।",
      },
      { t: "h", v: "बच्चों की जानकारी" },
      {
        t: "p",
        v: "इंटरनेट का उपयोग करते समय बच्चों की सुरक्षा सुनिश्चित करना भी हमारी प्राथमिकता का हिस्सा है। हम माता-पिता और अभिभावकों को प्रोत्साहित करते हैं कि वे बच्चों की ऑनलाइन गतिविधियों का अवलोकन करें, उसमें भाग लें और मार्गदर्शन करें।",
      },
      {
        t: "p",
        v: "shrimatianitadevifoundation.org जानबूझकर 13 वर्ष से कम आयु के बच्चों से कोई भी व्यक्तिगत पहचान योग्य जानकारी एकत्र नहीं करता है। यदि आपको लगता है कि आपके बच्चे ने हमारी वेबसाइट पर ऐसी जानकारी प्रदान की है, तो कृपया तुरंत हमसे संपर्क करें; हम अपने रिकॉर्ड से ऐसी जानकारी को शीघ्र हटाने का पूरा प्रयास करेंगे।",
      },
      { t: "h", v: "केवल ऑनलाइन गोपनीयता नीति" },
      {
        t: "p",
        v: "यह गोपनीयता नीति केवल हमारी ऑनलाइन गतिविधियों पर लागू होती है और हमारी वेबसाइट के आगंतुकों द्वारा shrimatianitadevifoundation.org पर साझा की गई या एकत्र की गई जानकारी के लिए मान्य है। यह नीति ऑफ़लाइन या इस वेबसाइट के अलावा अन्य माध्यमों से एकत्र की गई किसी भी जानकारी पर लागू नहीं होती है।",
      },
      { t: "h", v: "सहमति" },
      {
        t: "p",
        v: "हमारी वेबसाइट का उपयोग करके, आप हमारी गोपनीयता नीति के प्रति अपनी सहमति देते हैं और इसकी शर्तों व नियमों से सहमत होते हैं।",
      },
    ],
  },
  "terms-and-conditions": {
    title: "नियम एवं शर्तें",
    blocks: [
      { t: "h", v: "shrimatianitadevifoundation.org में आपका स्वागत है!" },
      {
        t: "p",
        v: "ये नियम एवं शर्तें https://shrimatianitadevifoundation.org/ पर स्थित श्रीमती अनीता देवी फाउंडेशन की वेबसाइट के उपयोग से संबंधित नियम और विनियम निर्धारित करते हैं।",
      },
      {
        t: "p",
        v: "इस वेबसाइट को एक्सेस करने पर हम यह मानते हैं कि आप इन नियमों और शर्तों को स्वीकार करते हैं। यदि आप इस पृष्ठ पर उल्लिखित सभी नियमों और शर्तों से सहमत नहीं हैं, तो कृपया shrimatianitadevifoundation.org का उपयोग जारी न रखें।",
      },
      {
        t: "p",
        v: "इन नियमों एवं शर्तों, गोपनीयता कथन, अस्वीकरण सूचना तथा सभी अनुबंधों में निम्नलिखित शब्दावली लागू होती है: “ग्राहक/आगंतुक”, “आप” और “आपका” से तात्पर्य उस व्यक्ति से है जो इस वेबसाइट पर लॉग ऑन करता है और संस्था के नियमों व शर्तों का पालन करता है। “संस्था”, “हम”, “हमारा” और “हमें” से तात्पर्य हमारे फाउंडेशन से है। “पक्ष”, “पक्षकार” से तात्पर्य उपयोगकर्ता और हम दोनों से है। सभी शब्द प्रचलित भारतीय कानून के अधीन हमारी निर्दिष्ट सेवाओं के प्रावधान हेतु आवश्यक प्रस्ताव, स्वीकृति और भुगतान व्यवस्था को संदर्भित करते हैं।",
      },
      { t: "h", v: "कुकीज़" },
      {
        t: "p",
        v: "हम कुकीज़ का उपयोग करते हैं। shrimatianitadevifoundation.org तक पहुँचकर आप फाउंडेशन की गोपनीयता नीति के अनुरूप कुकीज़ के उपयोग से सहमत होते हैं।",
      },
      {
        t: "p",
        v: "अधिकांश इंटरैक्टिव वेबसाइटें प्रत्येक विज़िट पर उपयोगकर्ता का विवरण सहेजने के लिए कुकीज़ का उपयोग करती हैं। हमारी वेबसाइट के कुछ हिस्सों की कार्यक्षमता को सुगम बनाने के लिए कुकीज़ का उपयोग किया जाता है।",
      },
      { t: "h", v: "लाइसेंस एवं बौद्धिक संपदा" },
      {
        t: "p",
        v: "जब तक अन्यथा उल्लेख न हो, shrimatianitadevifoundation और/या इसके लाइसेंसधारक shrimatianitadevifoundation.org पर उपलब्ध सभी सामग्री के बौद्धिक संपदा अधिकारों के स्वामी हैं। सभी अधिकार सुरक्षित हैं। इन नियमों और शर्तों में निर्धारित प्रतिबंधों के अधीन आप इसे केवल अपने व्यक्तिगत उपयोग के लिए देख सकते हैं।",
      },
      { t: "p", v: "आपको निम्नलिखित कार्य नहीं करने चाहिए:" },
      {
        t: "ul",
        v: [
          "shrimatianitadevifoundation.org से किसी सामग्री को पुनः प्रकाशित करना",
          "shrimatianitadevifoundation.org की सामग्री को बेचना, किराए पर देना या उप-लाइसेंस देना",
          "shrimatianitadevifoundation.org की सामग्री की नकल, प्रतिकृति या कॉपी बनाना",
          "shrimatianitadevifoundation.org की सामग्री को पुनः वितरित करना",
        ],
      },
      {
        t: "p",
        v: "इस वेबसाइट के कुछ हिस्से उपयोगकर्ताओं को राय और जानकारी साझा करने का अवसर दे सकते हैं। श्रीमती अनीता देवी फाउंडेशन वेबसाइट पर प्रकाशित होने से पहले टिप्पणियों की समीक्षा या संपादन नहीं करता है। टिप्पणियाँ केवल उन्हें पोस्ट करने वाले व्यक्ति के विचारों को दर्शाती हैं। लागू कानूनों द्वारा अनुमत सीमा तक, फाउंडेशन किसी टिप्पणी से उत्पन्न किसी भी दायित्व या क्षति के लिए उत्तरदायी नहीं होगा।",
      },
      {
        t: "p",
        v: "फाउंडेशन के पास सभी टिप्पणियों की निगरानी करने तथा अनुचित, आपत्तिजनक या इन नियमों व शर्तों का उल्लंघन करने वाली किसी भी टिप्पणी को हटाने का अधिकार सुरक्षित है।",
      },
      { t: "p", v: "आप यह सुनिश्चित और प्रमाणित करते हैं कि:" },
      {
        t: "ul",
        v: [
          "आप हमारी वेबसाइट पर टिप्पणियाँ पोस्ट करने के अधिकारी हैं और इसके लिए आवश्यक सभी अनुमतियाँ रखते हैं;",
          "टिप्पणियाँ किसी तृतीय पक्ष के कॉपीराइट, पेटेंट या ट्रेडमार्क सहित किसी बौद्धिक संपदा अधिकार का उल्लंघन नहीं करतीं;",
          "टिप्पणियों में कोई मानहानिकारक, अपमानजनक, अश्लील या गैर-कानूनी सामग्री शामिल नहीं है;",
          "टिप्पणियों का उपयोग व्यावसायिक प्रचार या किसी गैर-कानूनी गतिविधि को बढ़ावा देने के लिए नहीं किया जाएगा।",
        ],
      },
      {
        t: "p",
        v: "आप एतद्द्वारा श्रीमती अनीता देवी फाउंडेशन को किसी भी रूप या माध्यम में आपकी टिप्पणियों का उपयोग, पुनरुत्पादन और संपादन करने का गैर-विशिष्ट लाइसेंस प्रदान करते हैं।",
      },
      { t: "h", v: "हमारी सामग्री से हाइपरलिंक करना" },
      {
        t: "p",
        v: "निम्नलिखित संगठन पूर्व लिखित अनुमति के बिना हमारी वेबसाइट से लिंक कर सकते हैं:",
      },
      {
        t: "ul",
        v: [
          "सरकारी एजेंसियाँ;",
          "सर्च इंजन;",
          "समाचार संगठन;",
          "ऑनलाइन निर्देशिका वितरक, जो अन्य सूचीबद्ध संस्थाओं की वेबसाइटों की तरह हमारी वेबसाइट से लिंक कर सकते हैं; तथा",
          "व्यापक रूप से मान्यता प्राप्त संस्थाएँ (गैर-लाभकारी धनसंग्रह करने वाले भ्रामक समूहों को छोड़कर)।",
        ],
      },
      {
        t: "p",
        v: "ये संगठन हमारे होम पेज, प्रकाशनों या अन्य वेबसाइट जानकारी से इस शर्त पर लिंक कर सकते हैं कि लिंक: (क) किसी भी प्रकार से भ्रामक न हो; (ख) जोड़ने वाले पक्ष या उसकी सेवाओं के प्रायोजन या अनुमोदन का झूठा संकेत न दे; और (ग) जोड़ने वाले पक्ष की साइट के संदर्भ के अनुरूप हो।",
      },
      {
        t: "p",
        v: "हम निम्नलिखित प्रकार के संगठनों के लिंक अनुरोधों पर विचार कर उन्हें स्वीकृति दे सकते हैं:",
      },
      {
        t: "ul",
        v: [
          "सामान्य उपभोक्ता और व्यावसायिक सूचना स्रोत;",
          "सामुदायिक पोर्टल वेबसाइटें;",
          "परोपकारी संस्थाओं का प्रतिनिधित्व करने वाले संघ या समूह;",
          "ऑनलाइन निर्देशिका वितरक;",
          "इंटरनेट पोर्टल;",
          "लेखा, विधिक और परामर्श फर्म; तथा",
          "शैक्षणिक संस्थान और व्यापार संघ।",
        ],
      },
      {
        t: "p",
        v: "हम ऐसे संगठनों के लिंक अनुरोध तब स्वीकृत करेंगे जब हमें लगे कि: (क) लिंक हमारी संस्था की छवि को प्रतिकूल रूप से प्रभावित नहीं करता; (ख) संगठन का हमारे साथ कोई नकारात्मक रिकॉर्ड नहीं है; (ग) लिंक की दृश्यता से फाउंडेशन को सकारात्मक लाभ मिलता है; और (घ) लिंक सामान्य संसाधन जानकारी के संदर्भ में है।",
      },
      {
        t: "p",
        v: "ये संगठन हमारे होम पेज से तभी लिंक कर सकते हैं जब लिंक किसी भी तरह से भ्रामक न हो, झूठा अनुमोदन न दर्शाए और उनकी साइट के संदर्भ में उपयुक्त हो।",
      },
      {
        t: "p",
        v: "यदि आप ऊपर सूचीबद्ध संगठनों में से एक हैं और हमारी वेबसाइट से लिंक करना चाहते हैं, तो कृपया हमें ईमेल द्वारा सूचित करें। इसमें अपना नाम, संगठन का नाम, संपर्क विवरण, अपनी साइट का URL तथा वे URL शामिल करें जिनसे आप हमारी साइट को जोड़ना चाहते हैं। उत्तर के लिए 2–3 सप्ताह प्रतीक्षा करें।",
      },
      {
        t: "p",
        v: "स्वीकृत संगठन निम्न प्रकार से हमारी वेबसाइट से हाइपरलिंक कर सकते हैं:",
      },
      {
        t: "ul",
        v: [
          "हमारे आधिकारिक संस्थागत नाम के उपयोग द्वारा; या",
          "लिंक किए जा रहे यूनिफ़ॉर्म रिसोर्स लोकेटर (URL) के उपयोग द्वारा; या",
          "लिंक करने वाले पक्ष की साइट के संदर्भ और प्रारूप के अनुरूप हमारी वेबसाइट के किसी उपयुक्त विवरण द्वारा।",
        ],
      },
      {
        t: "p",
        v: "ट्रेडमार्क लाइसेंस समझौते के बिना लिंकिंग के लिए श्रीमती अनीता देवी फाउंडेशन के लोगो या अन्य कलाकृतियों के उपयोग की अनुमति नहीं है।",
      },
      { t: "h", v: "वेबपृष्ठ फ़्रेम (iFrames)" },
      {
        t: "p",
        v: "पूर्व अनुमोदन और लिखित अनुमति के बिना, आप हमारे वेबपृष्ठों के चारों ओर ऐसे फ़्रेम नहीं बना सकते जो किसी भी तरह से हमारी वेबसाइट की दृश्य प्रस्तुति या स्वरूप को बदल दें।",
      },
      { t: "h", v: "सामग्री उत्तरदायित्व" },
      {
        t: "p",
        v: "आपकी वेबसाइट पर दिखाई देने वाली किसी भी सामग्री के लिए हम उत्तरदायी नहीं होंगे। आप अपनी वेबसाइट पर उठने वाले सभी दावों से हमें सुरक्षित रखने और बचाव करने के लिए सहमत होते हैं। किसी भी वेबसाइट पर ऐसा कोई लिंक नहीं होना चाहिए जिसे मानहानिकारक, अश्लील, आपराधिक या किसी तृतीय-पक्ष के अधिकारों का उल्लंघन करने वाला माना जा सके।",
      },
      { t: "h", v: "अधिकारों का आरक्षण" },
      {
        t: "p",
        v: "हम यह अधिकार सुरक्षित रखते हैं कि आपसे हमारी वेबसाइट के सभी लिंक या किसी विशेष लिंक को हटाने का अनुरोध करें। अनुरोध करने पर आप तुरंत लिंक हटाने के लिए सहमत होते हैं। हम किसी भी समय इन नियमों, शर्तों और लिंकिंग नीति में संशोधन करने का अधिकार भी सुरक्षित रखते हैं।",
      },
      { t: "h", v: "हमारी वेबसाइट से लिंक हटाना" },
      {
        t: "p",
        v: "यदि आपको हमारी वेबसाइट पर कोई भी लिंक किसी कारण से आपत्तिजनक लगता है, तो आप किसी भी समय हमसे संपर्क कर सूचित कर सकते हैं। हम लिंक हटाने के अनुरोधों पर विचार करेंगे, किंतु ऐसा करने या सीधे उत्तर देने के लिए बाध्य नहीं हैं।",
      },
      {
        t: "p",
        v: "हम यह सुनिश्चित नहीं करते कि इस वेबसाइट पर दी गई जानकारी पूर्णतः त्रुटिहीन है; हम इसकी पूर्णता या सटीकता की वारंटी नहीं देते और न ही यह वचन देते हैं कि वेबसाइट सदैव उपलब्ध रहेगी या सामग्री हर समय अद्यतन रहेगी।",
      },
      { t: "h", v: "अस्वीकरण एवं दायित्व सीमा" },
      {
        t: "p",
        v: "लागू कानून द्वारा अनुमत अधिकतम सीमा तक, हम अपनी वेबसाइट और इसके उपयोग से संबंधित सभी आश्वासनों, वारंटी और शर्तों को अस्वीकृत करते हैं। इस अस्वीकरण में कुछ भी:",
      },
      {
        t: "ul",
        v: [
          "लापरवाही से मृत्यु या व्यक्तिगत चोट के लिए हमारे या आपके दायित्व को सीमित या समाप्त नहीं करेगा;",
          "धोखाधड़ी या कपटपूर्ण गलत बयानी के लिए हमारे या आपके दायित्व को सीमित या समाप्त नहीं करेगा;",
          "हमारे या आपके किसी भी ऐसे दायित्व को सीमित नहीं करेगा जो लागू कानून के अंतर्गत अनुमत नहीं है; या",
          "किसी ऐसे दायित्व को समाप्त नहीं करेगा जिसे लागू कानून के तहत समाप्त नहीं किया जा सकता।",
        ],
      },
      {
        t: "p",
        v: "इस खंड और इस अस्वीकरण में निर्धारित दायित्व सीमाएँ अनुबंध, अपकृत्य या वैधानिक कर्तव्य के उल्लंघन से उत्पन्न होने वाले सभी दायित्वों पर लागू होती हैं।",
      },
      {
        t: "p",
        v: "जब तक वेबसाइट और उस पर उपलब्ध जानकारी व सेवाएँ निःशुल्क प्रदान की जाती हैं, तब तक हम किसी भी प्रकार की हानि या क्षति के लिए उत्तरदायी नहीं होंगे।",
      },
    ],
  },
  "refund-cancellation": {
    title: "धनवापसी एवं रद्दीकरण नीति",
    blocks: [
      {
        t: "p",
        v: "श्रीमती अनीता देवी फाउंडेशन सभी दान (डोनेशन) के लिए सख्त गैर-धनवापसी (No-Refund) नीति का पालन करता है। यह नीति हमारे संचालन में पारदर्शिता और निष्पक्षता सुनिश्चित करती है। दाताओं से अपेक्षा की जाती है कि योगदान करते समय सावधानी और सतर्कता बरतें, क्योंकि एक बार दान हो जाने के बाद उसे अंतिम और गैर-वापसी योग्य माना जाता है।",
      },
      {
        t: "p",
        v: "हम समझते हैं कि कभी-कभी त्रुटियाँ हो सकती हैं या दाता का विचार बदल सकता है। हालांकि, हमारे सेवा कार्यों की प्रकृति और वित्तीय स्थिरता बनाए रखने के महत्व के कारण हम किसी भी परिस्थिति में धनवापसी (रिफ़ंड) जारी करने में असमर्थ हैं। यह नीति त्रुटिवश या अधिक राशि के रूप में किए गए दान सहित सभी योगदानों पर लागू होती है।",
      },
      {
        t: "p",
        v: "हम दाताओं को सलाह देते हैं कि पुष्टि करने से पहले अपने दान का विवरण अच्छी तरह जाँच लें, क्योंकि एक बार दान प्रक्रिया पूरी हो जाने के बाद उसे उलटा नहीं किया जा सकता। हमारे मिशन के प्रति आपकी समझ और निरंतर सहयोग के लिए हम हृदय से आभारी हैं।",
      },
    ],
  },
  disclaimers: {
    title: "अस्वीकरण (Disclaimer)",
    blocks: [
      {
        t: "p",
        v: "इस वेबसाइट (https://shrimatianitadevifoundation.org/) पर उपलब्ध सभी जानकारी सद्भावना के साथ और केवल सामान्य सूचना के उद्देश्य से प्रकाशित की गई है। shrimatianitadevifoundation.org इस जानकारी की पूर्णता, विश्वसनीयता और सटीकता के बारे में कोई वारंटी नहीं देता है। इस वेबसाइट पर उपलब्ध जानकारी के आधार पर आप जो भी कार्रवाई करते हैं, वह पूरी तरह आपके अपने जोखिम पर होती है। हमारी वेबसाइट के उपयोग से होने वाले किसी भी नुकसान या क्षति के लिए shrimatianitadevifoundation.org उत्तरदायी नहीं होगा।",
      },
      {
        t: "p",
        v: "हमारी वेबसाइट से आप बाहरी वेबसाइटों के हाइपरलिंक पर क्लिक करके अन्य साइटों पर जा सकते हैं। यद्यपि हम केवल उपयोगी और नैतिक वेबसाइटों के गुणवत्तापूर्ण लिंक प्रदान करने का प्रयास करते हैं, किंतु उन साइटों की सामग्री और प्रकृति पर हमारा कोई नियंत्रण नहीं है। अन्य वेबसाइटों के ये लिंक उन पर उपलब्ध सभी सामग्री की अनुशंसा का संकेत नहीं देते। साइट के स्वामी और सामग्री बिना किसी सूचना के बदल सकते हैं।",
      },
      {
        t: "p",
        v: "कृपया यह भी ध्यान रखें कि जब आप हमारी वेबसाइट छोड़ते हैं, तो अन्य साइटों की गोपनीयता नीतियाँ और शर्तें भिन्न हो सकती हैं जो हमारे नियंत्रण से बाहर हैं। कोई भी लेनदेन करने या जानकारी साझा करने से पहले उन साइटों की गोपनीयता नीति और “सेवा की शर्तें” अवश्य जांचें।",
      },
      { t: "h", v: "सहमति" },
      {
        t: "p",
        v: "हमारी वेबसाइट का उपयोग करके, आप हमारे अस्वीकरण के प्रति अपनी सहमति देते हैं और इसकी शर्तों से सहमत होते हैं।",
      },
      { t: "h", v: "अद्यतन" },
      {
        t: "p",
        v: "यदि हम इस दस्तावेज़ में कोई अद्यतन, संशोधन या परिवर्तन करते हैं, तो उन परिवर्तनों को यहाँ प्रमुखता से प्रकाशित किया जाएगा।",
      },
    ],
  },
};

export function getLegalPage(slug: LegalSlug, locale: Locale) {
  return locale === "hi" ? legalPagesHi[slug] : legalPages[slug];
}

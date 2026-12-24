export const uiEn = {
  brand: {
    line1: "Shrimati Anita Devi",
    line2: "Foundation",
    fullName: "Shrimati Anita Devi Foundation",
    homeAria: "Shrimati Anita Devi Foundation — home",
  },
  nav: {
    home: "Home",
    about: "About Us",
    ourWork: "Our Work",
    allProgrammes: "All programmes",
    foodCampaign: "Food Donation Campaign",
    cowCampaign: "Gau Seva Campaign",
    womenCampaign: "Women Empowerment",
    natureCampaign: "Nature Care",
    certificate80g: "80G Tax Certificate",
    blog: "Field Stories",
    gallery: "Gallery",
    transparency: "Transparency",
    contact: "Contact Us",
    donate: "Donate",
    donateNow: "Donate Now",
    openMenuAria: "Open navigation menu",
    menuTitle: "Navigation menu",
    menuDesc: "Main website links and quick donation links",
    languageHeading: "Language / भाषा",
    languageGroupAria: "Choose language",
    regPrefix: "Reg.",
  },
  hero: {
    carouselAria: "Our causes",
    chooseSlideAria: "Choose slide",
    prevSlideAria: "Previous slide",
    nextSlideAria: "Next slide",
    playAria: "Play slideshow",
    pauseAria: "Pause slideshow",
    learnMore: "Learn more",
    illustrative: "Sample photo",
    slideOf: (n: number, total: number, label: string) => `Slide ${n} of ${total}: ${label}`,
  },
  marquee: {
    ariaLabel: "Our promise",
    items: ["Kindness in action", "Hope for every home", "No one left hungry", "Together we care"],
  },
  sections: {
    illustrative: "Sample photo",
    learnAbout: (title: string) => `Learn about ${title}`,
    trust: {
      eyebrow: "Registered & Honest",
      title: "Your kindness, handled with care.",
      intro:
        "We are a registered Indian NGO. Your donation is safe and goes directly to the cause you choose.",
      cta: "View transparency details",
      cards: [
        { label: "Registration number", note: "Registered Indian non-profit" },
        { label: "PAN number", note: "Foundation PAN" },
        {
          label: "80G tax receipts",
          value: "Available for donors",
          note: "Request your 80G receipt on the donation form",
        },
        {
          label: "Reports & papers",
          value: "On request",
          note: "Write to us for certificates, CSR papers, and reports",
        },
      ],
    },
    authority: {
      title: "100% Registered NGO. Safe and Honest.",
      subtitle: "We follow all Indian NGO rules. Your donation is safe and used properly.",
      items: [
        {
          id: "registered",
          tag: "BR/2022/055854",
          title: "Govt. Registered",
          to: "/transparency" as const,
        },
        {
          id: "80g",
          tag: "",
          title: "80G Tax Benefit",
          to: "/80g-certificate" as const,
        },
        {
          id: "csr",
          tag: "CSR Ready",
          title: "CSR Verified",
          to: "/transparency" as const,
        },
        {
          id: "reports",
          tag: "Open Records",
          title: "Annual Reports",
          to: "/transparency" as const,
        },
      ],
    },
    intro: {
      eyebrow: "Who we are",
      title: "A small act of care. A big change in someone’s life.",
      p1: "Every day, many people go to sleep hungry while good food is thrown away. We collect clean extra food and serve hot meals with respect — and we also care for women, stray cows, and nature.",
      p2: "Honesty, openness, and kindness guide everything we do.",
      cta: "About Us",
    },
    quickDonate: {
      title: "Support Today’s Seva",
      subtitle: "Offer your seva with Shrimati Anita Devi Foundation",
      helper:
        "Pick an amount below or type your own — watch the bar fill up toward a full community drive.",
      mobileHelper: "Choose an amount or enter your own.",
      mobileFootnote: "Request an 80G receipt in the next step.",
      customTitle: "Custom",
      customHint: "Enter amount",
      inputLabel: "Donation amount in rupees",
      meterAria: "Donation progress level",
      meterFull: "100% Full Drive",
      cta: (amt: string) => `Donate ${amt} Now`,
      ctaEmpty: "Donate Now",
      footnote:
        "100% of your gift supports food drives, women empowerment, Gau Seva & nature care. Ask for your 80G receipt on the next step.",
    },
    bento: {
      eyebrow: "What we do",
      title: "Four causes. One promise of care.",
      cta: "All programmes",
    },
    impact: {
      eyebrow: "Our work",
      title: "Every warm meal says: someone cares.",
      body: "With kind donors and volunteers, we run daily meal drives, community kitchens, and urgent food help — and share real photos so you can see your help in action.",
      items: [
        {
          title: "Daily meal drives",
          text: "Fresh, clean meals served in bastis and low-income areas.",
        },
        {
          title: "Extra food rescue",
          text: "Clean leftover food picked up from homes, hotels, and events.",
        },
        { title: "Gau Seva", text: "Green fodder, safe sheds, and treatment for stray cows." },
        {
          title: "Greener streets",
          text: "Tree planting and clean-up drives with local volunteers.",
        },
      ],
    },
    women: {
      eyebrow: "Women empowerment",
      title: "Respect, skills, and a chance to earn.",
      intro:
        "Many women work hard every day yet struggle to find schooling or steady work. With a little support, they learn skills, earn with pride, and lift their whole family.",
      badge: "1 woman empowered = a whole family transformed",
      pillars: [
        { t: "Education", d: "Learning that opens new doors" },
        { t: "Skills", d: "Hands-on training to earn" },
        { t: "Confidence", d: "Strength to speak up" },
        { t: "Livelihood", d: "Steady work and income" },
      ],
      cta: "Support Women",
    },
    nature: {
      eyebrow: "Nature care",
      title: "Care for nature. Protect tomorrow.",
      body: "Clean air, shady trees, and tidy streets keep our families healthy. Every small step helps make our neighbourhood greener.",
      acts: ["Tree plantation drives", "Cleanliness drives", "Saving water & cutting plastic"],
      cta: "Care for Nature",
    },
    cow: {
      eyebrowHi: "गौ सेवा",
      title: "Kindness for every living being.",
      intro:
        "We give stray and abandoned cows a safe shed, fresh fodder, clean water, and medicines. You can also sponsor cow feeding on your birthday or any special day.",
      ctaPrimary: "Support Gau Seva",
      ctaSecondary: "Plan a special-day seva",
      note: "Sample photo shown.",
    },
    food: {
      eyebrow: "Food seva",
      title: "No one should sleep hungry.",
      intro:
        "We collect clean extra food and cook fresh meals every day so children, daily-wage workers, and elders eat with respect.",
      highlights: [
        { t: "Freshly cooked meals", d: "Hot, clean rice, dal, and rotis made with care" },
        { t: "Extra food rescue", d: "Safe pickup from homes, events, and restaurants" },
        {
          t: "Served with respect",
          d: "Warm meals for children, daily-wage workers, and elders",
        },
      ],
      ctaPrimary: "Donate a Meal",
      ctaSecondary: "Donate extra food",
    },
    testimonials: {
      eyebrow: "Community voices",
      title: "Words from people who walk with us.",
      prevAria: "Previous testimonial",
      nextAria: "Next testimonial",
      chooseAria: "Choose testimonial",
      itemAria: (n: number, name: string) => `Testimonial ${n}: ${name}`,
    },
    faq: {
      eyebrow: "Questions & answers",
      title: "Clear answers to your questions.",
      intro:
        "Simple answers about meal drives, extra food pickup, safe payments, and 80G receipts.",
      cta: "Ask us directly",
    },
    finalCta: {
      title: "Together, we can make tomorrow kinder.",
      body: "Even one small act of care can bring warmth to someone’s day.",
      primary: "Donate Now",
      secondary: "Get Involved",
    },
  },
  footer: {
    blurb:
      "Registered Indian NGO working for hunger relief, women support, Gau Seva, and nature care with openness and respect.",
    regLabel: "Registration",
    panLabel: "PAN",
    exploreTitle: "Explore",
    causesTitle: "Our Causes",
    contactTitle: "Contact",
    branchLabel: "Branch Office",
    socialLabel: "Follow us",
    instagram: "Instagram",
    legal: {
      privacy: "Privacy Policy",
      terms: "Terms & Conditions",
      refund: "Refund & Cancellation",
      disclaimer: "Disclaimer",
    },
    copyright: (year: number) => `© ${year} Shrimati Anita Devi Foundation. All rights reserved.`,
  },
  donate: {
    pageTitle: "Donate — Shrimati Anita Devi Foundation",
    pageDesc: "Support food seva, women empowerment, Gau Seva and nature care.",
    step1: "Cause & Amount",
    step2: "Your Details",
    step3: "Pay & Receipt",
    stepOf: (n: number) => `Step ${n} of 3`,
    step1Continue: (amt: string) => `Continue with ${amt}`,
    backBtn: "Back",
    changeBtn: "Change",
    directBadge: "Direct Foundation Account",
    appeals: {
      food: {
        lead: "Support Our",
        accent: "Mission",
        body: "Help us serve warm meals to children and families in need.",
      },
      women: {
        lead: "Help a woman earn",
        accent: "her own income.",
        body: "Support practical training, from sewing to computer skills, so women can earn a living and support their families.",
      },
      cow: {
        lead: "Give an abandoned cow",
        accent: "a safe home.",
        body: "Help our Gau Seva team provide fodder, clean water, shelter and veterinary care.",
      },
      nature: {
        lead: "Plant a tree.",
        accent: "Grow shade.",
        body: "Help volunteers plant saplings and care for them in neighbourhoods that need more green space.",
      },
      general: {
        lead: "Give where it’s",
        accent: "needed most.",
        body: "Let the foundation direct your gift to current needs across meal drives, women’s programmes, cow care and tree planting.",
      },
    },
    paymentMethods: "UPI via Razorpay or bank transfer",
    helpTitle: "Need help donating?",
    causeQuestion: "I want to support",
    generalCauseTitle: "Where Most Needed",
    amountHeading: "Choose your donation",
    amountSubnote: "Every rupee goes to real work on the ground",
    customLabel: "Donation amount (₹)",
    customPlaceholder: "Other",
    otherAmount: "Other",
    presets: {
      251: { label: "Meal support" },
      501: { tag: "Popular", label: "Family meal support" },
      1101: { label: "Care & outreach" },
      2501: { label: "Meal drive" },
      5001: { label: "Drive sponsor" },
      11000: { label: "Community meals" },
      21000: { label: "Full community seva" },
    } as Record<number, { tag?: string; label: string }>,
    detailsHeading: "Your details for receipt & updates",
    privacyNote: "We’ll use your email for your donation receipt.",
    firstName: "First name",
    firstNamePlaceholder: "Asha",
    lastName: "Last name",
    lastNamePlaceholder: "Sharma",
    optional: "(optional)",
    email: "Email for receipt",
    phone: "Mobile / WhatsApp number",
    dedicationToggle: "Donate on a birthday, anniversary, or special day (optional)",
    occasionLabel: "Occasion",
    occasions: ["Birthday", "Anniversary", "In memory of a loved one", "Festival / Gratitude"],
    honoreeLabel: "In honour / memory of (optional)",
    honoreePlaceholder: "Family member's name",
    taxToggleTitle: "Request an 80G receipt",
    taxToggleDesc:
      "Our team checks eligibility before issuing an 80G receipt. A PAN and full postal address are required.",
    panLabel: "PAN number",
    addressLabel: "Full postal address",
    addressPlaceholder: "House/Flat No., Street, City, State, PIN",
    submitBtn: (amt: string) => `Continue to Donate ${amt}`,
    submitNote: "Copy the foundation’s account details on the next screen.",
    step2Eyebrow: "Ready to complete your gift",
    step2Title: (amt: string, causeTitle: string) => `${amt} for ${causeTitle}`,
    donorLine: "Donor:",
    dedicatedPrefix: "Dedicated for:",
    editBtn: "Edit",
    bankLabels: {
      name: "Account name",
      acc: "Account number",
      ifsc: "IFSC code",
      branch: "Branch",
    },
    copy: "Copy",
    copied: "Copied",
    copyAria: (label: string) => `Copy ${label}`,
    utrLabel: "UTR / Transaction Ref. (optional)",
    utrPlaceholder: "UTR / Ref. No. (optional)",
    emailConfirmBtn: "Confirm Receipt",
    needHelpBtn: (phone: string) => `Need help? ${phone}`,
    policyPrefix: "By donating, you agree to our",
    policyAnd: "and",
    leftFallbackEyebrow: "Where it helps most",
    leftDefaultTitle: "Give with a warm heart",
    leftSupportTitle: (title: string) => `Support ${title}`,
    leftFallbackBody:
      "Your donation helps run daily meal drives, women support camps, Gau Seva sheds, and tree plantation drives.",
    viewGallery: "View gallery",
    trustTitle: "About the foundation",
    trustLine1Prefix: "Registered non-profit",
    trustLine1Pan: "Foundation PAN",
    trustLine2Bold: "80G tax-exemption receipts",
    trustLine2Rest: "emailed once you share your PAN, postal address, and UTR number.",
    trustLine3:
      "Full openness: we share real photos and updates from our drives so you see your kindness at work.",
    fullBankLink: "Full bank & registration details",
    helplinePrefix: "Helpline:",
    mailSubject: (amt: string, causeTitle: string) =>
      `Donation Confirmation — ${amt} (${causeTitle})`,
    mailLines: (d: {
      orgName: string;
      causeTitle: string;
      amt: string;
      fullName: string;
      email: string;
      phone: string;
      dedication?: string;
      wants80g: boolean;
      pan?: string;
      address?: string;
      utr?: string;
    }) =>
      [
        `Namaste ${d.orgName} team,`,
        "",
        `I have completed / started a donation:`,
        `- Cause: ${d.causeTitle}`,
        `- Amount: ${d.amt}`,
        `- Donor Name: ${d.fullName}`,
        `- Email: ${d.email}`,
        `- Phone: ${d.phone}`,
        ...(d.dedication ? [`- Special Occasion: ${d.dedication}`] : []),
        `- 80G Receipt Requested: ${d.wants80g ? "Yes" : "No"}`,
        ...(d.wants80g ? [`- PAN: ${d.pan ?? ""}`, `- Address: ${d.address ?? ""}`] : []),
        `- UTR / Transaction Reference: ${d.utr || "[Please enter your UPI / NEFT reference]"}`,
      ].join("\n"),
  },
  gallery: {
    pageTitle: "Gallery — Shrimati Anita Devi Foundation",
    pageDesc: "Photos from our food drives and community work.",
    eyebrow: "Our work in pictures",
    title: "Gallery",
    intro: "Real moments from our daily meal drives, women camps, and community work.",
    filterAria: "Filter gallery by cause",
    openPhotoAria: (caption: string) => `Open photo: ${caption}`,
    docEyebrow: "Short film",
    docTitle: "Watch our food drives in action.",
    docIntro: "See how volunteers rescue extra food and serve hot meals across neighbourhoods.",
    docImgAlt: "Foundation volunteers serving community meals — click to play video",
    docBtn: "Watch Video",
    docBtnAria: "Play foundation video",
    docNote: "Click to play YouTube video (starts muted).",
    docIframeTitle: "Shrimati Anita Devi Foundation video",
    photoCount: (idx: number, total: number) => `Photo ${idx} of ${total}`,
    prev: "Previous",
    next: "Next",
  },
  transparency: {
    pageTitle: "Transparency — Shrimati Anita Devi Foundation",
    pageDesc: "Registration, PAN, 80G and bank details.",
    title: "Bank transfer details",
    introBeforeEmail:
      "Every rupee goes straight to our official foundation bank account below. After donating, please email your transaction number to",
    introAfterEmail: "to get your receipt.",
    fields: {
      accountName: "Account name",
      accountNumber: "Account number",
      ifsc: "IFSC",
      branch: "Branch",
      customerId: "Customer ID",
    },
    donateCta: "Make a donation",
    docsCta: "Ask for papers",
    qrEyebrow: "Official UPI QR",
  },
  contact: {
    pageTitle: "Contact Us — Shrimati Anita Devi Foundation",
    pageDesc: "Call, email or visit the foundation in Delhi.",
    eyebrow: "Reach out",
    title: "Let's get in touch.",
    intro:
      "Call us to arrange a food pickup, sponsor a birthday or anniversary seva, volunteer with us, or ask for our NGO papers.",
    phoneLabel: "Phone",
    emailLabel: "Email",
    officeLabel: "Head Office",
    updatesLabel: "Community updates",
    formTitle: "Send us a message",
    formSubtitle:
      "Fill in your details below — submitting opens WhatsApp directly with your message.",
    nameLabel: "Your name",
    namePlaceholder: "Rahul Sharma",
    phoneInputLabel: "Phone number",
    phoneInputPlaceholder: "+91 98765 43210",
    emailInputLabel: "Email address",
    optionalLabel: "(Optional)",
    emailPlaceholder: "rahul@example.com",
    topicLabel: "How can we help?",
    topics: [
      "Extra food pickup",
      "Volunteer with us",
      "Sponsor a special-day seva",
      "80G receipt / CSR query",
      "General question",
    ],
    messageLabel: "Message",
    messagePlaceholder: "Share your pickup area, event date, or how you would like to help...",
    submitBtn: "Send on WhatsApp",
    readyTitle: "Opening WhatsApp…",
    readyBodyBeforeName: "Thank you,",
    readyBodyMiddle:
      "If WhatsApp didn’t open automatically, click below to send your message directly, or call us at",
    readyBodyAfterPhone: "for urgent food pickup.",
    sendWhatsappBtn: "Open WhatsApp",
    sendEmailBtn: "Send via Email",
    anotherBtn: "Write another message",
    validation: {
      nameMin: "Enter your name (at least 2 letters)",
      phoneInvalid: "Enter a valid 10-digit Indian phone number, like +91 98765 43210",
      emailInvalid: "Enter a valid email address, like rahul@example.com",
      messageMin: "Enter your message (at least 10 characters) so we know how to help",
    },
    mailSubject: (topic: string, name: string) => `[Website] ${topic} — ${name}`,
    mailBody: (d: { name: string; phone: string; email: string; topic: string; message: string }) =>
      [
        `From: ${d.name}`,
        `Phone: ${d.phone}`,
        d.email ? `Email: ${d.email}` : null,
        `Topic: ${d.topic}`,
        "",
        d.message,
      ]
        .filter((line) => line !== null)
        .join("\n"),
  },
  legalPage: {
    eyebrow: "Policies & Rules",
    publishedBy: (orgName: string, siteUrl: string) => `Published by ${orgName} (${siteUrl}).`,
    questionsPrefix: "Questions about this policy?",
    contactLink: "Contact us",
    orEmail: "or email",
  },
  routeMeta: {
    home: {
      title: "Shrimati Anita Devi Foundation — No one should sleep hungry",
      desc: "Food donation, women empowerment, Gau Seva and nature care. Donate to bring warmth and hope.",
    },
    about: {
      title: "About Us — Shrimati Anita Devi Foundation",
      desc: "Serving humanity with love: food donation, Gau Seva, women empowerment and nature care.",
    },
    whatWeDo: {
      title: "Our Work — Shrimati Anita Devi Foundation",
      desc: "Feed the Hungry, Women Empowerment, Cow Care and Nature Care.",
    },
    foodDonation: {
      title: "Food Donation — Shrimati Anita Devi Foundation",
      desc: "Help feed needy children, daily-wage workers, and homeless families. Share extra food and donate hot meals with respect.",
    },
    cowDonation: {
      title: "Cow Care & Gau Seva — Shrimati Anita Devi Foundation",
      desc: "Support Gau Seva: green fodder, safe gaushala shelter, and medical care for stray and rescued cows.",
    },
    womenEmpowerment: {
      title: "Women Empowerment — Shrimati Anita Devi Foundation",
      desc: "Helping women through schooling, job skills, ration kits, and steady ways to earn.",
    },
    natureCare: {
      title: "Nature Care & Environment — Shrimati Anita Devi Foundation",
      desc: "Tree plantation drives, clean street campaigns, and green habits for a healthier tomorrow.",
    },
    certificate80g: {
      title: "80G Tax Exemption Certificate — Shrimati Anita Devi Foundation",
      desc: "Learn how to request and check your 80G tax receipt for donations to Shrimati Anita Devi Foundation.",
    },
    donationDir: {
      title: "Donation Campaigns — Shrimati Anita Devi Foundation",
      desc: "Pick a cause to support: Feed the Hungry, Women Empowerment, Gau Seva, or Nature Care.",
    },
    donationConfirmation: {
      title: "Donation Confirmation & Receipt Guide — Shrimati Anita Devi Foundation",
      desc: "Simple next steps after your UPI or bank transfer, including sharing your UTR and getting your 80G receipt.",
    },
    donorDashboard: {
      title: "Donor Help & Support — Shrimati Anita Devi Foundation",
      desc: "Ask for donation receipts, check 80G details, copy official bank & UPI details, or reach us for CSR and volunteering.",
    },
    blog: {
      title: "Field Stories & Notes — Shrimati Anita Devi Foundation",
      desc: "Real stories from our food drives, women camps, Gau Seva, and tree plantation work.",
    },
    privacy: {
      title: "Privacy Policy — Shrimati Anita Devi Foundation",
      desc: "Privacy policy for Shrimati Anita Devi Foundation.",
    },
    terms: {
      title: "Terms & Conditions — Shrimati Anita Devi Foundation",
      desc: "Terms and conditions for Shrimati Anita Devi Foundation.",
    },
    refund: {
      title: "Refund & Cancellation Policy — Shrimati Anita Devi Foundation",
      desc: "Donation refund and cancellation policy for Shrimati Anita Devi Foundation.",
    },
    disclaimer: {
      title: "Disclaimer — Shrimati Anita Devi Foundation",
      desc: "Website disclaimer for Shrimati Anita Devi Foundation.",
    },
  },
  system: {
    notFoundTitle: "Page not found",
    notFoundDesc: "We couldn't find this page. It may have moved or the link may be wrong.",
    goHome: "Go home",
    errorTitle: "This page didn't load",
    errorDesc: "Something went wrong on our side. Please try refreshing or go back home.",
    tryAgain: "Try again",
  },
  aboutAdditions: {
    mission: {
      title: "Our Mission",
      body: "To make sure no one around us sleeps hungry. We serve fresh, home-style meals with love and respect, bringing relief and hope to families in need.",
    },
    vision: {
      title: "Our Vision",
      body: "A society where nobody goes to bed hungry, shivers in the cold without shelter, or suffers alone — a caring world where neighbours look out for one another.",
    },
    history: {
      title: "Our Story",
      body: "Shrimati Anita Devi Foundation was started to serve society with a clean heart. Today, we help people through food donation, Gau Seva, women support, and caring for nature.",
    },
  },
  whatWeDoAdditions: {
    focusAreasTitle: "Where We Focus",
    focusAreas: [
      {
        title: "Feeding the Hungry",
        body: "Serving hot, fresh meals to needy children, daily-wage workers, and homeless families.",
      },
      {
        title: "Stopping Food Waste",
        body: "Picking up clean extra food from homes, restaurants, and events before it goes to waste.",
      },
      {
        title: "Clean Meals with Respect",
        body: "Making sure every plate is hygienic, filling, and served warmly without rush.",
      },
    ],
    womenCommitment:
      "We want every woman to have the chance to learn, earn, and stand tall — building a safer, prouder life for herself and her family.",
    foodCampaignCta: "Explore Food Donation Campaign",
    cowCampaignCta: "Explore Gau Seva Campaign",
    womenCampaignCta: "Explore Women Empowerment",
    natureCampaignCta: "Explore Nature Care",
  },
  foodDonation: {
    eyebrow: "Food seva",
    title: "No one should sleep hungry.",
    intro:
      "Shrimati Anita Devi Foundation works every day so that nobody around us goes to sleep hungry. Clean, nourishing food is a basic human right — and we serve every plate with care.",
    ctaPrimary: "Donate Now",
    ctaSecondary: "Donate Extra Food",
    pillars: [
      {
        title: "Reduce Food Waste",
        body: "We pick up clean extra food from functions and kitchens and take it straight to hungry families.",
      },
      {
        title: "Spread Awareness",
        body: "We encourage families and hosts to avoid wasting food and share extra meals instead.",
      },
      {
        title: "Work Together",
        body: "We bring volunteers, donors, and neighbours together to fight hunger hand in hand.",
      },
      {
        title: "Feed the Hungry",
        body: "Our main goal is simple: serve fresh, clean, filling meals to everyone who needs one.",
      },
    ],
    stepsTitle: "How Food Seva Works",
    steps: [
      {
        step: "01",
        title: "Collect Support",
        body: "Kind people donate money or clean extra food to help families in need.",
      },
      {
        step: "02",
        title: "Plan the Drive",
        body: "Our volunteers plan the route, vessels, and serving spot.",
      },
      {
        step: "03",
        title: "Cook & Pack Meals",
        body: "Fresh, clean meals are cooked or picked up from trusted partner kitchens.",
      },
      {
        step: "04",
        title: "Serve with Care",
        body: "Hot meals are served straight to needy children, daily-wage workers, and families.",
      },
    ],
    impactQuote:
      "When you share a meal, you share a smile and a ray of hope. Every plate served brings us closer to a hunger-free neighbourhood. Feed Today. Hope Forever.",
    mealNote:
      "₹30 ≈ 1 meal · ₹125 for 5 children · ₹250 for 10 children · ₹500 for 20 children · ₹750 for 30 children · ₹1250 for 50 children",
    testimonialsTitle: "Donor Voices",
    testimonials: [
      {
        name: "Atul Gautam",
        quote:
          "Knowing that my small donation puts a warm meal in a child's hand makes me deeply happy. Shrimati Anita Devi Foundation does honest, grounded work.",
      },
      {
        name: "Raghav Kumar",
        quote:
          "Seeing how open and dedicated the team is inspired me to chip in. Every meal served brings real relief to someone.",
      },
      {
        name: "Yogesh Sharma",
        quote:
          "Helping through Shrimati Anita Devi Foundation has been truly fulfilling. Together, we can make sure no one sleeps hungry.",
      },
      {
        name: "Jyoti Sharma",
        quote:
          "Even a small gift here brings respect, comfort, and a smile to someone who had a hard day.",
      },
    ],
    faqsTitle: "Food Donation FAQs",
    faqs: [
      {
        q: "How much does it cost to feed one child?",
        a: "Even ₹30 helps give one filling, wholesome meal to a hungry child. Every rupee counts.",
      },
      {
        q: "Can I volunteer with Shrimati Anita Devi Foundation?",
        a: "Yes, of course! Anyone who wants to help cook, pack, or serve food is warmly welcome.",
      },
      {
        q: "Can I feed the needy on my birthday or anniversary?",
        a: "Yes! Many families celebrate birthdays, anniversaries, or remembrance days by sponsoring a food drive with us.",
      },
      {
        q: "Is my donation eligible for 80G tax savings?",
        a: "Yes, we are a registered NGO. Money donations qualify for 80G tax benefits when you share your PAN and full address.",
      },
    ],
    hygieneProtocolsTitle: "How We Keep Food Clean and Safe",
    hygieneProtocols: [
      {
        step: "01",
        title: "Fresh Cooking & Quality Check",
        body: "Meals are cooked with clean water and fresh ingredients, and any rescued food is checked for freshness and warmth before packing.",
      },
      {
        step: "02",
        title: "Clean Covered Steel Vessels",
        body: "Hot rice, dal, and rotis travel in washed, covered stainless-steel containers so dust and dirt stay out.",
      },
      {
        step: "03",
        title: "Calm, Respectful Serving",
        body: "Volunteers serve children, elders, and workers patiently with clean plates and spoons, treating everyone with respect.",
      },
      {
        step: "04",
        title: "Clean Spot After Every Drive",
        body: "After serving, our team picks up all used plates and leaves the street tidy for local residents.",
      },
    ],
  },
  cowDonation: {
    eyebrow: "गौ सेवा · Gau Seva",
    title: "Together, we can protect & care for every Gau Mata.",
    intro:
      "Your help gives stray and abandoned cows green fodder, clean water, safe shelter, and timely treatment. Join us in keeping every Gau Mata healthy and safe.",
    ctaPrimary: "Support Gau Seva",
    pillarsTitle: "Aapki Seva, Gau Mata Ki Suraksha",
    pillars: [
      {
        title: "Food & Daily Care",
        body: "Your gift provides fresh green fodder, dry straw, clean water, and daily care for cows in need.",
      },
      {
        title: "Gaushala Protection & Shelter",
        body: "Help us keep sheds clean, airy, and safe for rescued and old cows.",
      },
      {
        title: "Cow Medical & Emergency Care",
        body: "Your support pays for medicines, wound care, and urgent vet help for sick or hurt cows.",
      },
    ],
    initiativesTitle: "Gaushala Seva Initiatives",
    initiativesCta: "Support Seva",
    initiatives: [
      "First Roti for Cow",
      "Adopt Cow for 1 Month",
      "Nandi Seva",
      "Cow Treatment Seva",
      "Cow Shed Seva",
      "Feed 20 Cows",
      "Adopt Calf for 1 Month",
      "Medicines Kit for Cows",
      "Green Fodder Seva",
    ],
    helpsTitle: "How Your Donation Helps",
    helps: [
      "Provides green fodder and clean water for cows in need.",
      "Keeps stray and abandoned cows safe in clean sheds.",
      "Qualifies for 80G tax savings when you share your PAN and address.",
      "Official digital receipt sent after your donation is verified.",
    ],
    testimonialsTitle: "Supporter Voices",
    testimonials: [
      {
        name: "Rahul Verma",
        quote:
          "Gau Seva gives us a simple way to care for helpless animals and build a kinder neighbourhood.",
      },
      {
        name: "Neha Sharma",
        quote:
          "I feel proud to support this work. The care the team gives to injured and stray cows is truly heartwarming.",
      },
      {
        name: "Amit Kumar",
        quote:
          "Every small rupee helps buy fodder and medicines. I am happy to stand with this honest effort.",
      },
      {
        name: "Pooja Singh",
        quote:
          "Their patience and love for cows shows in how well the gaushala is run. It is a cause close to my heart.",
      },
    ],
    faqsTitle: "Gau Seva FAQs",
    faqs: [
      {
        q: "Where will my cow donation be used?",
        a: "Your donation goes toward green fodder, dry straw, clean water, shed upkeep, and vet medicines in our gaushala.",
      },
      {
        q: "How does my gift help cows?",
        a: "It keeps food troughs full, water clean, and helps treat sick or injured cows quickly.",
      },
      {
        q: "Can I sponsor cow feeding for one day?",
        a: "Yes! You can feed cows for one day, or on your birthday, anniversary, or any special family day.",
      },
      {
        q: "Are gaushala visits possible?",
        a: "Yes, visits are welcome by prior appointment so the cows stay undisturbed. Please call us before planning your visit.",
      },
    ],
    gaushalaRoutineTitle: "Daily Routine at the Gaushala",
    gaushalaRoutine: [
      {
        step: "01",
        title: "Morning Green Fodder & Water",
        body: "Cows receive fresh green fodder, dry straw, and clean drinking water troughs refilled all day.",
      },
      {
        step: "02",
        title: "Clean Sheds & Dry Bedding",
        body: "Sheds are cleaned daily so cows have a dry, comfortable place to rest in summer heat, monsoon rain, and winter cold.",
      },
      {
        step: "03",
        title: "Vet Checkups & First Aid",
        body: "Hurt, rescued, and older cows are checked right away for wound dressing, medicines, and nutrition.",
      },
      {
        step: "04",
        title: "Evening Feed & Special-Day Seva",
        body: "In the evening, cows are served fresh fodder and gur-roti, including birthday and memorial seva sponsored by families.",
      },
    ],
  },
  womenEmpowerment: {
    eyebrow: "Women empowerment",
    title: "Respect, skills, and independence for every woman.",
    intro:
      "When a woman gets education, job skills, and steady support, her whole family becomes stronger. We stand beside women in needy areas so they can earn and live with pride.",
    ctaPrimary: "Support Women",
    ctaSecondary: "See All Our Work",
    marqueeItems: [
      "1 woman empowered = a whole family transformed",
      "Learning & job skills",
      "Respect & steady income",
      "Community support camps",
    ],
    pillarsTitle: "How We Support Women",
    pillars: [
      {
        title: "Education & Learning",
        body: "Basic reading, writing, and practical guidance so women and girls can step forward with confidence.",
      },
      {
        title: "Hands-On Skill Training",
        body: "Training in stitching and local crafts so women can earn a steady, honest income from home or nearby.",
      },
      {
        title: "Monthly Ration Help",
        body: "Dry-ration kits and household essentials during tough times so mothers never have to worry about the next meal.",
      },
      {
        title: "Confidence & Community",
        body: "Warm neighbourhood meetings where women support each other, speak up, and build self-belief.",
      },
    ],
    storiesTitle: "How Our Camps Help",
    stories: [
      {
        eyebrow: "Ration Support",
        title: "Monthly Ration Kits for Homes",
        body: "Regular dry-ration kits for women-led households, easing daily stress and keeping children fed and in school.",
      },
      {
        eyebrow: "Community Camps",
        title: "Listening & Quick Help",
        body: "Local camps where volunteers sit with women, hear their real family needs, and give timely support.",
      },
      {
        eyebrow: "Skill Building",
        title: "Learning to Earn",
        body: "Helping women learn practical income skills so they can stand on their own feet for the long run.",
      },
      {
        eyebrow: "Elder Care",
        title: "Respect for Elderly Women",
        body: "Standing by older women who live alone with hot meals, ration kits, and caring check-ins.",
      },
    ],
    carouselTitle: "Moments from Women Support Camps",
    carouselCaptions: [
      "Women receiving community support at a foundation camp",
      "Standing with elderly women and families in needy neighbourhoods",
      "Dry-ration kits handed directly to women at a foundation camp",
      "Foundation members offering guidance and direct household help",
    ],
    faqsTitle: "Women Empowerment FAQs",
    faqs: [
      {
        q: "How does my donation support women?",
        a: "Your gift buys dry-ration kits for struggling households and funds community camps, learning, and skill training for women.",
      },
      {
        q: "Can I sponsor a women's support or ration camp?",
        a: "Yes. You can sponsor a camp on a family milestone or through CSR. Call or email our team to plan it.",
      },
      {
        q: "Are women empowerment donations eligible for 80G?",
        a: "Yes. Money donations to Shrimati Anita Devi Foundation qualify for 80G tax benefits when you share your PAN and postal address.",
      },
    ],
    skillModulesTitle: "Practical Ways We Stand With Women",
    skillModules: [
      {
        eyebrow: "Livelihoods",
        title: "Stitching & Craft Skills",
        body: "Guiding women interested in stitching, mending clothes, and home crafts so they can earn from home.",
      },
      {
        eyebrow: "Home Stability",
        title: "Monthly Dry-Ration Relief",
        body: "Sharing rice, atta, dal, and cooking oil so widows and single mothers can focus on their children's schooling.",
      },
      {
        eyebrow: "Money Basics",
        title: "Banking & Savings Help",
        body: "Explaining simple household budgeting, bank accounts, and safe UPI payments in plain language.",
      },
      {
        eyebrow: "Peer Support",
        title: "Neighbourhood Support Circles",
        body: "Connecting women in the same area so nobody faces health, nutrition, or family troubles alone.",
      },
    ],
  },
  natureCare: {
    eyebrow: "Nature care",
    title: "Care for nature today for a greener tomorrow.",
    intro:
      "Clean air, shady trees, and tidy streets start with simple daily habits. Our volunteers plant local trees, clean shared spaces, and spread awareness in neighbourhoods.",
    ctaPrimary: "Care for Nature",
    ctaSecondary: "Join a Plantation Drive",
    marqueeItems: [
      "Plant trees, nurture life",
      "Clean streets & shared parks",
      "Simple green habits",
      "A greener tomorrow starts today",
    ],
    pillarsTitle: "How We Care for Nature",
    pillars: [
      {
        title: "Tree Plantation Drives",
        body: "Planting local saplings along village roads, parks, and school walls, and caring for them as they grow.",
      },
      {
        title: "Cleanliness Drives",
        body: "Bringing neighbours and youth together to clear litter and keep shared community spaces clean.",
      },
      {
        title: "Stopping Food Waste",
        body: "Rescuing clean extra food from events and kitchens feeds hungry people and stops rotting waste.",
      },
      {
        title: "Green Habits",
        body: "Encouraging children and families to save water, cut down single-use plastic, and protect young trees.",
      },
    ],
    storiesTitle: "Green Work on the Ground",
    stories: [
      {
        eyebrow: "Sapling Drives",
        title: "Local Trees for Shade & Fresh Air",
        body: "Picking hardy Indian trees suited to Delhi and Bihar weather so planted saplings thrive well after the monsoon.",
      },
      {
        eyebrow: "Youth Volunteers",
        title: "Cared For by Local Youth",
        body: "Students and neighbours adopt newly planted saplings near their homes, watering and protecting them as they take root.",
      },
      {
        eyebrow: "Clean Streets",
        title: "Clean Neighbourhoods Together",
        body: "Weekend clean-up drives bring families together to take pride in tidier, healthier streets.",
      },
      {
        eyebrow: "Zero Waste",
        title: "Food Seva Meets Nature Care",
        body: "Every meal saved from the dustbin helps a hungry neighbour and keeps our environment cleaner.",
      },
    ],
    carouselTitle: "Nature Care & Awareness",
    carouselCaptions: [
      "Sample photo: volunteers planting saplings along a village road",
      "Sample photo: saving extra food also cuts down organic waste",
      "Sample photo: volunteers cleaning up a neighbourhood together",
    ],
    faqsTitle: "Nature Care FAQs",
    faqs: [
      {
        q: "How can I join a tree plantation drive?",
        a: "Write to us on the Contact page or call us to join upcoming weekend plantation and clean-up drives in your area.",
      },
      {
        q: "What kind of trees does the foundation plant?",
        a: "We plant hardy, shade-giving Indian trees like neem, peepal, and jamun that suit local soil and need little water once grown.",
      },
      {
        q: "Can I sponsor saplings on a birthday or memorial day?",
        a: "Yes! Many supporters sponsor sapling drives or meals to mark birthdays, anniversaries, or in memory of loved ones.",
      },
    ],
    ecoBlueprintTitle: "Our 4-Step Plan for Greener Streets",
    ecoBlueprint: [
      {
        eyebrow: "Right Trees",
        title: "Hardy Indian Species",
        body: "Choosing neem, peepal, jamun, and local shade trees suited to Delhi and Bihar soil and summer heat.",
      },
      {
        eyebrow: "Safety",
        title: "Tree Guards & Proper Spacing",
        body: "Planting saplings with proper spacing and protective guards along roadsides so stray animals do not damage young plants.",
      },
      {
        eyebrow: "Follow-Up",
        title: "Neighbour Watering Roster",
        body: "Teaming up with nearby families and young volunteers to water saplings during hot summer months.",
      },
      {
        eyebrow: "Less Plastic",
        title: "Plastic-Free Drives",
        body: "Using washable steel vessels instead of single-use plastic at community events and sorting waste properly.",
      },
    ],
  },
  certificate80g: {
    eyebrow: "Tax savings & openness",
    title: "80G Tax Receipt Guide.",
    intro:
      "To request an 80G receipt, select the option on the donation form and enter your PAN and full postal address. The foundation reviews each request after payment.",
    ctaPrimary: "Donate & Request 80G",
    ctaSecondary: "View Bank & PAN Details",
    marqueeItems: [
      "Registered NGO: BR/2022/055854",
      "Foundation PAN: ABHCS6171P",
      "Official 80G receipts on request",
      "Razorpay or direct bank transfer",
    ],
    benefitsTitle: "Key Points to Know",
    benefits: [
      {
        title: "Official NGO Account Only",
        body: "All donations go straight into SHRIMATI ANITA DEVI FOUNDATION's official bank account — never to any personal account.",
      },
      {
        title: "PAN & Address Required",
        body: "Enter your PAN and full postal address in the 80G section of the donation form.",
      },
      {
        title: "Which reference do I need?",
        body: "Keep the payment ID shown after Razorpay confirms your donation. Only direct transfers need a UTR or bank reference.",
      },
      {
        title: "Your 80G request",
        body: "The payment acknowledgement confirms your donation. The foundation reviews 80G eligibility separately and emails the certificate if approved.",
      },
    ],
    stepsTitle: "How to Get Your 80G Receipt",
    steps: [
      {
        step: "01",
        title: "Tick 80G on the Donation Form",
        body: "On the Donate page, turn on 'Request an 80G receipt' and enter your PAN and full postal address.",
      },
      {
        step: "02",
        title: "Pay through Razorpay",
        body: "Select Donate and complete payment through Razorpay. For a direct transfer, choose “Use bank transfer instead” and follow the bank instructions.",
      },
      {
        step: "03",
        title: "Save your confirmation",
        body: "After Razorpay payment, download your receipt. No UTR email is needed. For a direct bank or QR transfer, enter the reference and select “Email transfer details” to send it to our team.",
      },
    ],
    highlightsTitle: "Open & Verified Records",
    highlights: [
      {
        eyebrow: "Registration",
        title: "BR/2022/055854",
        body: "Publicly listed NGO registration number that anyone can verify on our Transparency and Legal pages.",
      },
      {
        eyebrow: "Foundation PAN",
        title: "ABHCS6171P",
        body: "Official Permanent Account Number of Shrimati Anita Devi Foundation.",
      },
      {
        eyebrow: "CSR & Companies",
        title: "Papers on Request",
        body: "Companies seeking CSR partnerships can email us for registration copies, 80G records, and annual reports.",
      },
      {
        eyebrow: "Donor Privacy",
        title: "Protect your details",
        body: "Use the 80G form for PAN and address details. Please keep these details out of payment references and support emails.",
      },
    ],
    faqsTitle: "80G & Receipt FAQs",
    faqs: [
      {
        q: "How long does it take to get my 80G certificate?",
        a: "Our team reviews the payment and your request before sending an eligible certificate by email. For an update, share your Razorpay payment ID or direct transfer reference with us.",
      },
      {
        q: "Can I get an 80G receipt for donating food or clothes?",
        a: "Under Indian income-tax rules, 80G tax savings apply only to money donations sent through UPI or bank transfer — not food or clothes.",
      },
      {
        q: "What if I forgot to ask for 80G while donating?",
        a: "Email shrimatianitadevi.foundation16@gmail.com with the date, amount and Razorpay payment ID or bank reference. We’ll explain how to provide the details for your request.",
      },
    ],
    csrChecklistTitle: "Simple Checklist for CSR & Company Donors",
    csrChecklist: [
      {
        eyebrow: "Step 01",
        title: "Check Reg. No. & PAN",
        body: "Verify our NGO registration (BR/2022/055854) and PAN (ABHCS6171P) directly on our Transparency page.",
      },
      {
        eyebrow: "Step 02",
        title: "Ask for NGO Papers",
        body: "Email shrimatianitadevi.foundation16@gmail.com for copies of our registration, 80G records, and annual reports.",
      },
      {
        eyebrow: "Step 03",
        title: "Pick a Cause",
        body: "Support food drives, women empowerment, Gau Seva, or tree plantation drives.",
      },
      {
        eyebrow: "Step 04",
        title: "Send via Bank Transfer",
        body: "Transfer via NEFT/RTGS/IMPS to SHRIMATI ANITA DEVI FOUNDATION and receive your official receipt and ground photos.",
      },
    ],
  },
  donationDir: {
    eyebrow: "Choose a cause",
    title: "Every rupee reaches real work on the ground.",
    intro:
      "Pick a foundation campaign below to donate directly or learn more. Every rupee goes straight into Shrimati Anita Devi Foundation's official account.",
    ctaPrimary: "Donate Now",
    ctaSecondary: "View Transparency Details",
    marqueeItems: ["Feed the Hungry", "Women Empowerment", "Gau Seva", "Nature Care"],
    causesTitle: "Active Foundation Campaigns",
    causes: [
      {
        id: "food",
        number: "01",
        title: "Feed the Hungry",
        badge: "Food seva",
        body: "Serve fresh, clean meals to needy children, daily-wage workers, and homeless families, and rescue extra food before it goes to waste.",
        cta: "Donate for Food Seva",
        campaignLabel: "Read Food Campaign",
      },
      {
        id: "women",
        number: "02",
        title: "Women Empowerment",
        badge: "Self-reliance",
        body: "Support schooling, job skills, and monthly dry-ration kits so women can earn and live with confidence.",
        cta: "Support Women",
        campaignLabel: "Read Women Programme",
      },
      {
        id: "cow",
        number: "03",
        title: "Cow Care & Gau Seva",
        badge: "गौ सेवा",
        body: "Provide green fodder, clean water, safe gaushala shelter, and vet care for stray, hurt, and rescued cows.",
        cta: "Support Gau Seva",
        campaignLabel: "Read Gau Seva Campaign",
      },
      {
        id: "nature",
        number: "04",
        title: "Nature Care",
        badge: "Environment",
        body: "Support neighbourhood tree plantation drives, clean-up campaigns, and simple green awareness.",
        cta: "Care for Nature",
        campaignLabel: "Read Nature Programme",
      },
    ],
    trustTitle: "Official Bank Account & 80G Assurance",
    trustBody:
      "Donations go directly to our verified Foundation UPI QR and AU Small Finance Bank account (A/C 2221258042647284, IFSC AUBL0002580). Request your 80G receipt on the donation form.",
    waysToGiveTitle: "Simple Ways You Can Help",
    waysToGive: [
      {
        eyebrow: "Daily Support",
        title: "Sponsor Hot Meals",
        body: "Give any amount toward freshly cooked rice, dal, and rotis served in needy areas.",
      },
      {
        eyebrow: "Special Days",
        title: "Celebrate with Seva",
        body: "Mark a birthday, anniversary, or family remembrance by sponsoring a meal drive or Gau Seva feeding.",
      },
      {
        eyebrow: "Extra Food",
        title: "Donate Leftover Food",
        body: "Have fresh, clean leftover food from a function or kitchen? Call +91 95607 72533 to arrange pickup.",
      },
      {
        eyebrow: "Office & CSR",
        title: "CSR & Group Drives",
        body: "Join hands with us for workplace giving, ration camps, or weekend tree plantation drives.",
      },
    ],
  },
  donationConfirmation: {
    eyebrow: "After you donate",
    title: "Verify a UPI or bank transfer",
    intro:
      "If you have completed a UPI scan or bank transfer to Shrimati Anita Devi Foundation, follow these simple steps so our team can verify your payment and email your official receipt.",
    ctaPrimary: "Open Donation Form",
    ctaSecondary: "Go to Donor Support",
    marqueeItems: [
      "Thank you for caring",
      "Email UTR for your receipt",
      "80G tax receipt available",
      "Honest ground updates",
    ],
    stepsTitle: "What Happens Next",
    steps: [
      {
        step: "01",
        title: "Save Your 12-Digit UTR Number",
        body: "Note down the UTR or transaction ID shown in your UPI app (Google Pay, PhonePe, Paytm, BHIM) or net-banking receipt.",
      },
      {
        step: "02",
        title: "Send Confirmation Email",
        body: "Email your name, amount, cause, and UTR number to shrimatianitadevi.foundation16@gmail.com (or use Step 3 on the Donate page).",
      },
      {
        step: "03",
        title: "Add PAN for 80G Receipt",
        body: "If you want an 80G tax-exemption receipt, include your PAN number and full postal address in your email.",
      },
      {
        step: "04",
        title: "Receive Your Receipt & Updates",
        body: "Our team matches the payment in our bank account and emails your receipt along with updates from our drives.",
      },
    ],
    verifyCardTitle: "Official Verification & Helpline",
    verifyCardBody:
      "Only trust messages from our official email and helpline listed below. We never ask for your UPI PIN, OTP, or card CVV.",
    emailLabel: "Official Email",
    phoneLabel: "Official Helpline",
    accountLabel: "Official Account",
    regLabel: "Registration & PAN",
    receiptChecklistTitle: "Before You Email Your Confirmation",
    receiptChecklist: [
      {
        eyebrow: "Detail 01",
        title: "12-Digit UTR / NEFT Reference",
        body: "Copy the exact transaction ID from your UPI app or bank receipt so our accounts team can match it.",
      },
      {
        eyebrow: "Detail 02",
        title: "Donor Name & Contact",
        body: "Include your full name, email address, and mobile number so we can send your receipt quickly.",
      },
      {
        eyebrow: "Detail 03",
        title: "PAN & Address (for 80G)",
        body: "Add your 10-character PAN and full postal address if you want an 80G tax receipt.",
      },
      {
        eyebrow: "Detail 04",
        title: "Special Occasion Note",
        body: "If your gift honours a birthday, anniversary, or loved one, mention their name so we can include it.",
      },
    ],
  },
  donorDashboard: {
    eyebrow: "Donor support",
    title: "Donor Help & Support Desk.",
    intro:
      "Everything donors, volunteers, and CSR partners need in one place — ask for a receipt, check 80G rules, copy official bank details, or reach our team.",
    ctaPrimary: "Make a New Donation",
    ctaSecondary: "Contact Foundation Team",
    marqueeItems: [
      "Receipt & 80G help",
      "Verified bank & UPI details",
      "Special-day seva planning",
      "CSR & volunteer coordination",
    ],
    cardsTitle: "How Can We Help You Today?",
    cards: [
      {
        eyebrow: "Receipts",
        title: "Request Donation Receipt",
        body: "Already paid by UPI or bank transfer? Send us your UTR number and payment date to get your official receipt by email.",
        cta: "View Confirmation Steps",
      },
      {
        eyebrow: "Tax Exemption",
        title: "80G Verification & PAN",
        body: "See what details are needed for an 80G tax receipt (PAN, postal address, and bank or UPI reference number).",
        cta: "80G Certificate Guide",
      },
      {
        eyebrow: "Official Accounts",
        title: "Bank & UPI Details",
        body: "Check our verified AU Small Finance Bank account details, IFSC code, and official UPI QR code on the Transparency page.",
        cta: "View Bank & UPI Details",
      },
      {
        eyebrow: "Community & CSR",
        title: "Volunteer or Sponsor a Drive",
        body: "Plan a birthday meal drive, sponsor Gau Seva for a day, arrange an extra food pickup, or ask for CSR papers.",
        cta: "Talk to Our Team",
      },
    ],
    faqsTitle: "Donor Support FAQs",
    faqs: [
      {
        q: "Where do I send my UTR number after scanning the UPI QR?",
        a: "You can enter your UTR in Step 3 of the Donate page to open a pre-filled email, or write directly to shrimatianitadevi.foundation16@gmail.com.",
      },
      {
        q: "Can I update my email or postal address for an 80G receipt?",
        a: "Yes. Write to our official email with your transaction number and updated address or PAN before the receipt is sent.",
      },
      {
        q: "How can I check that a bank account or QR belongs to the foundation?",
        a: "Always match against our Transparency page: Account Name SHRIMATI ANITA DEVI FOUNDATION, A/C 2221258042647284, IFSC AUBL0002580.",
      },
    ],
    waysToGiveTitle: "Quick Donor Actions",
    waysToGive: [
      {
        eyebrow: "Step 1",
        title: "Donate via Verified UPI or Bank",
        body: "Use the official QR or AU Small Finance Bank details shown on our Donate and Transparency pages.",
      },
      {
        eyebrow: "Step 2",
        title: "Send UTR for Receipt",
        body: "Email your 12-digit UTR number so our team can send your official receipt quickly.",
      },
      {
        eyebrow: "Step 3",
        title: "Read Policies Anytime",
        body: "Check our Privacy Policy, Terms, Refund Policy, and Disclaimer anytime from the footer.",
      },
      {
        eyebrow: "Step 4",
        title: "Stay Connected",
        body: "Follow our ground drives on Instagram, Facebook, and YouTube, or call +91 95607 72533.",
      },
    ],
  },
  blog: {
    eyebrow: "Field stories & notes",
    title: "Stories of care from the ground.",
    intro:
      "Real notes from our daily meal drives, women camps, Gau Seva sheds, and tree plantation drives across Delhi and Bihar.",
    ctaPrimary: "Support Our Work",
    ctaSecondary: "View Photo Gallery",
    marqueeItems: [
      "Stories from the ground",
      "Respect in every meal",
      "Helping women & families",
      "Care for cows & nature",
    ],
    stories: [
      {
        id: "food-drives",
        category: "Food Distribution",
        readTime: "3 min read",
        title: "Inside a Morning Meal Drive: From Kitchen to Community",
        summary:
          "How volunteers cook fresh meals and rescue extra food so children and daily-wage workers eat warm, clean food with respect.",
        body: [
          "Every meal drive begins hours before the van reaches a neighbourhood. Volunteers check kitchen cleanliness, pack hot rice, dal, and rotis in covered steel vessels, and check any extra food picked up from local kitchens.",
          "When serving starts, our priority is respect. Children, elders, and daily-wage workers are served calmly without rush or awkwardness — turning a simple plate of food into a moment of warmth and care.",
        ],
        cta: "Explore Food Donation",
      },
      {
        id: "women-camps",
        category: "Women Empowerment",
        readTime: "3 min read",
        title: "Standing Beside Women: Ration Support & Ways to Earn",
        summary:
          "Helping women-led homes with monthly dry-ration kits while encouraging skill learning and community support.",
        body: [
          "For many women managing home care alongside uncertain daily work, even one sudden hardship can shake the whole family. Our camps combine quick dry-ration relief with open talks on schooling and practical job skills.",
          "By listening directly to women in needy areas, our volunteers connect families with practical help that builds confidence and steady self-reliance.",
        ],
        cta: "Explore Women Empowerment",
      },
      {
        id: "gau-seva",
        category: "Gau Seva",
        readTime: "3 min read",
        title: "Daily Care for Stray Cows: Fodder, Shelter & Vet Aid",
        summary:
          "Why regular daily food, clean water, and timely vet checkups matter so much for rescued and stray cows.",
        body: [
          "Stray cows on busy roads often face hunger, thirst, and untreated wounds. Through Gau Seva, we focus on the daily essentials that save lives: fresh green fodder, clean water, safe sheds, and prompt medical care.",
          "Many supporters choose to sponsor cow feeding on birthdays, anniversaries, or family remembrance days — turning happy or sacred family dates into quiet acts of kindness.",
        ],
        cta: "Explore Gau Seva",
      },
      {
        id: "nature-drives",
        category: "Environment",
        readTime: "2 min read",
        title: "Planting Local Saplings & Keeping Streets Clean",
        summary:
          "Small, regular drives — planting hardy local trees and cutting down food and plastic waste — make a lasting difference.",
        body: [
          "Caring for nature does not need grand speeches; it grows through steady local habits. Our volunteers plant saplings along village roads and shared parks, and team up with nearby residents to water them.",
          "Combined with weekend street clean-ups and our zero-waste food rescue work, these steps help build cleaner, greener neighbourhoods for our children.",
        ],
        cta: "Explore Nature Care",
      },
    ],
    fieldNotesTitle: "Quick Notes from Our Volunteers",
    fieldNotes: [
      {
        eyebrow: "Delhi HO",
        title: "Budh Pur Bija Pur Coordination",
        body: "Our North West Delhi office plans volunteer teams, donor receipts, and city food-rescue pickups.",
      },
      {
        eyebrow: "Bihar Branch",
        title: "Vaishali Community Outreach",
        body: "From Mahua Singh Rae, Tola Vaishali, our branch team supports local families, women camps, and village drives.",
      },
      {
        eyebrow: "Extra Food Rescue",
        title: "Timely Event Pickups",
        body: "When families or hosts call ahead after functions, fresh leftover food reaches hungry neighbours the very same evening.",
      },
      {
        eyebrow: "Openness",
        title: "Real Photos & Updates",
        body: "We share real photographs from our drives in the Gallery so donors can see their kindness in action.",
      },
    ],
  },
  legalShowcase: {
    marqueeItems: [
      "Registered NGO: BR/2022/055854",
      "Foundation PAN: ABHCS6171P",
      "Direct Bank & Verified UPI",
      "100% Honest & Open",
    ],
    title: "Donor Trust & Openness",
    cards: [
      {
        eyebrow: "Transparency",
        title: "Official Bank & UPI Check",
        body: "Check our AU Small Finance Bank account, IFSC code, and official UPI QR before sending any donation.",
        to: "/transparency",
        ctaLabel: "View Transparency",
      },
      {
        eyebrow: "80G Tax Benefits",
        title: "Receipt & PAN Guide",
        body: "See how to ask for your 80G tax-exemption receipt with your PAN, postal address, and UTR number.",
        to: "/80g-certificate",
        ctaLabel: "80G Certificate Guide",
      },
      {
        eyebrow: "Donor Support",
        title: "Helpline & Receipt Desk",
        body: "Questions about a donation, receipt, or policy? Reach us at shrimatianitadevi.foundation16@gmail.com or +91 95607 72533.",
        to: "/donor-dashboard",
        ctaLabel: "Open Donor Support",
      },
    ],
  },
  deepShowcase: {
    governanceBentoTitle: "Where We Work & Official Details",
    governanceBento: [
      {
        eyebrow: "Head Office · Delhi",
        title: "North West Delhi Office",
        body: "H.O. Khasra No. 85, 1st Floor, Village Budh Pur Bija Pur, North West Delhi – 110036 — handling daily meal drives and donor support.",
      },
      {
        eyebrow: "Branch Office · Bihar",
        title: "Vaishali Community Hub",
        body: "B.O. Mahua Singh Rae, Tola Vaishali, Buddha Vihar, Vaishali, Bihar – 844122 — serving local families, women, and village drives.",
      },
      {
        eyebrow: "Official Records",
        title: "Reg. BR/2022/055854 · PAN ABHCS6171P",
        body: "Registered Indian non-profit. Official 80G tax receipts are emailed once we check your PAN, address, and UTR.",
      },
      {
        eyebrow: "Direct Use of Funds",
        title: "Straight to Ground Seva",
        body: "Every rupee goes straight into SHRIMATI ANITA DEVI FOUNDATION's official account to run our ground programmes honestly.",
      },
    ],
    volunteerJourneysTitle: "How Volunteers Serve on the Ground",
    volunteerJourneys: [
      {
        step: "01",
        title: "Morning Food Rescue",
        body: "Picking up clean extra food from homes, restaurants, and events before good food gets wasted.",
      },
      {
        step: "02",
        title: "Community Serving",
        body: "Serving freshly cooked rice, dal, and rotis in bastis and low-income areas with warmth and respect.",
      },
      {
        step: "03",
        title: "Women Skill Camps",
        body: "Helping women through basic learning, practical craft skills, and ration camps that support whole families.",
      },
      {
        step: "04",
        title: "Gaushala & Sapling Care",
        body: "Giving daily fodder and vet help to stray cows while planting and watering local trees along roadsides.",
      },
    ],
    celebrationDrivesTitle: "Celebrate Special Days with Seva",
    celebrationDrives: [
      {
        eyebrow: "Birthdays",
        title: "Birthday Meal Drives",
        body: "Celebrate your birthday by sponsoring hot meals for children or green fodder for cows in our gaushala.",
      },
      {
        eyebrow: "Remembrance",
        title: "In Memory of Loved Ones",
        body: "Honour a family member's memory through respectful Annadaan or a tree plantation drive.",
      },
      {
        eyebrow: "Festivals",
        title: "Festival Annadaan",
        body: "Share festive joy with needy families through community meals and dry-ration kits.",
      },
      {
        eyebrow: "CSR & Teams",
        title: "Office & CSR Drives",
        body: "Involve your workplace team in food, women support, or tree plantation drives with proper receipts and photos.",
      },
    ],
    fieldDispatchesTitle: "Updates Across All Four Causes",
    fieldDispatches: [
      {
        eyebrow: "Food Seva",
        title: "Warm Plates Served Without Rush",
        body: "At every stop, volunteers set up clean serving tables so children, elders, and workers eat comfortably and with respect.",
        to: "/food-donation",
        ctaLabel: "Food Donation Campaign",
      },
      {
        eyebrow: "Women Empowerment",
        title: "Ration Kits & Ways to Earn",
        body: "Pairing quick dry-ration relief with practical skill guidance helps women-led homes move toward steady independence.",
        to: "/women-empowerment",
        ctaLabel: "Women Empowerment",
      },
      {
        eyebrow: "Gau Seva",
        title: "Daily Fodder, Water & Vet Care",
        body: "Regular feeding, clean sheds, and prompt medical care keep stray and hurt cows safe every single day.",
        to: "/cow-donation",
        ctaLabel: "Gau Seva Campaign",
      },
      {
        eyebrow: "Nature Care",
        title: "Local Saplings & Zero-Waste Habits",
        body: "Planting hardy local trees and rescuing extra food together cut waste and make our neighbourhoods greener.",
        to: "/nature-care",
        ctaLabel: "Nature Care",
      },
    ],
    transparencyFaqsEyebrow: "Transparency FAQs",
    transparencyFaqsTitle: "Shrimati Anita Devi Foundation",
    transparencyFaqs: [
      {
        q: "How do I check that my donation went to the official NGO account?",
        a: "Only use the AU Small Finance Bank details (A/C 2221258042647284, IFSC AUBL0002580) or official UPI QR shown on our Transparency and Donate pages, then email your UTR to shrimatianitadevi.foundation16@gmail.com.",
      },
      {
        q: "Does the foundation work in both Delhi and Bihar?",
        a: "Yes. Our Head Office is in Budh Pur Bija Pur, North West Delhi (110036) and our Branch Office is in Mahua Singh Rae, Tola Vaishali, Bihar (844122).",
      },
      {
        q: "What papers are available for CSR or company checks?",
        a: "We share our NGO registration details (BR/2022/055854), PAN (ABHCS6171P), 80G information, and reports when you email us.",
      },
      {
        q: "How can I reach the foundation helpline quickly?",
        a: "Call +91 95607 72533 or email shrimatianitadevi.foundation16@gmail.com for food pickup, special-day seva, or receipt help.",
      },
    ],
  },
} as const;

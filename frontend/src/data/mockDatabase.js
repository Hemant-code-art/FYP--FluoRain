// Mock Database for FluoRain (Nepal Mental Health Platform)
// Pure professional typography and Lucide iconography (No emojis, no AI-generated images)

export const HELPLINES_NEPAL = [
  {
    name: "National Suicide Prevention Helpline (Govt of Nepal)",
    number: "1166",
    tollFree: true,
    available: "24/7 Toll-Free Support",
    operator: "Patan Hospital & Ministry of Health"
  },
  {
    name: "TPO Nepal (Transcultural Psychosocial Org)",
    number: "16600102005",
    tollFree: true,
    available: "Sun - Fri: 8 AM - 6 PM",
    operator: "TPO Psychosocial Support"
  },
  {
    name: "Tribhuvan University Teaching Hospital (TUTH)",
    number: "9840021600",
    tollFree: false,
    available: "Crisis Psychiatry Dept",
    operator: "Maharajgunj, Kathmandu"
  },
  {
    name: "Patan Mental Hospital Helpline",
    number: "01-5521333",
    tollFree: false,
    available: "Lagankhel, Lalitpur",
    operator: "Clinical Psychiatric OPD"
  }
];

export const FIXED_ADMIN = {
  id: "admin_master_01",
  fullName: "FluoRain System Administrator",
  email: "admin@fluorain.com",
  password: "fluor@in567",
  role: "admin",
  department: "Platform Operations & Ethics Committee",
  avatarInitials: "AD",
  avatarColor: "bg-sky-600 text-white"
};

export const INITIAL_COMMUNITY_POSTS = [

  {
    id: "post_01",
    authorAlias: "SilentPahad88",
    isAnonymous: true,
    initials: "SP",
    timeAgo: "2 hours ago",
    category: "Academic Stress",
    title: "Exam season is approaching and I feel paralyzed with panic every time I open my books",
    content: "I am in my final year of engineering at IOE Pulchowk. My parents expect top grades and my relatives keep asking about future jobs. Every night my chest feels tight and my hands shake. I cannot talk to my parents because they dismiss it as 'just study harder, you are lazy'. Has anyone else felt this way? How do you cope?",
    reactions: { care: 34, hugs: 19, insightful: 7 },
    userReacted: null,
    commentsCount: 2,
    comments: [
      {
        id: "c_1",
        authorAlias: "BagmatiRiverWalker",
        isAnonymous: true,
        initials: "BR",
        timeAgo: "1 hour ago",
        text: "I went through the exact same thing during my 7th semester. What helped me was breaking study time into tiny 20-minute chunks and talking to a counselor who did not judge me. You are not lazy, your nervous system is overwhelmed. Sending you strength."
      },
      {
        id: "c_2",
        authorAlias: "HimalayanFern",
        isAnonymous: true,
        initials: "HF",
        timeAgo: "35 mins ago",
        text: "Try the 4-7-8 breathing on the Fluo bot right now. It physically reduces the rapid heartbeat within 3 minutes. Please know you are worthy regardless of exam marks."
      }
    ]
  },
  {
    id: "post_02",
    authorAlias: "KtmValleyDreamer",
    isAnonymous: true,
    initials: "KV",
    timeAgo: "5 hours ago",
    category: "Career & Life Decisions",
    title: "All my friends are flying abroad (US/Aus), and the pressure is making me question my entire worth",
    content: "My social feed is full of airport farewell photos. I chose to stay in Nepal and pursue tech here, but family gatherings have become unbearable. Relatives compare salaries and say I made a huge mistake. The self-doubt is heavy.",
    reactions: { care: 48, hugs: 26, insightful: 15 },
    userReacted: "care",
    commentsCount: 1,
    comments: [
      {
        id: "c_3",
        authorAlias: "SunkoshiMind",
        isAnonymous: true,
        initials: "SM",
        timeAgo: "3 hours ago",
        text: "Staying here to build something takes incredible courage. Social comparison in Nepal is toxic because people only show the highlight reel of airport departures, never the hardships abroad. Walk your own path."
      }
    ]
  },
  {
    id: "post_03",
    authorAlias: "Sunita Karki",
    isAnonymous: false,
    initials: "SK",
    timeAgo: "1 day ago",
    category: "Overcoming Stigma",
    title: "Finally had my first therapy session through FluoRain — here is what actually happened",
    content: "For 3 years I hesitated because I thought seeing a psychologist carried a social label. Yesterday I booked an anonymous video consultation with Ms. Prasanna. There was zero judgment, just someone who patiently listened. If you are hesitating, please take that first step.",
    reactions: { care: 72, hugs: 41, insightful: 29 },
    userReacted: null,
    commentsCount: 1,
    comments: [
      {
        id: "c_4",
        authorAlias: "DharanSoul",
        isAnonymous: true,
        initials: "DS",
        timeAgo: "18 hours ago",
        text: "Thank you for sharing your experience. Seeing this gives me courage to book a slot this weekend."
      }
    ]
  },
  {
    id: "post_04",
    authorAlias: "QuietEcho",
    isAnonymous: true,
    initials: "QE",
    timeAgo: "2 days ago",
    category: "Family & Expectations",
    title: "How do you explain mental burnout to traditional Nepali parents?",
    content: "Every time I say I am mentally exhausted, family members say 'you have a roof and food, why are you tired?' I love them dearly, but the emotional gap feels wide.",
    reactions: { care: 55, hugs: 33, insightful: 18 },
    userReacted: null,
    commentsCount: 0,
    comments: []
  }
];

export const INITIAL_APPOINTMENTS = [];

export const INITIAL_REPORTS = [
  {
    id: "rep_01",
    postId: "post_04",
    postTitle: "How do you explain mental burnout to traditional Nepali parents?",
    reportedBy: "User_Community",
    reason: "Contains potentially triggering sensitive content",
    timestamp: "3 hours ago",
    status: "Pending Review"
  }
];

export const INITIAL_CRISIS_LOGS = [
  {
    id: "crisis_01",
    sessionId: "SES-8821",
    userAlias: "Anonymous User #402",
    detectedKeyword: "suicide helpline referral",
    actionTaken: "1166 National Helpline Prompted (Toll-Free Patan Hospital)",
    timestamp: "Today, 07:15 AM",
    status: "Prompted & Safe Handoff"
  },
  {
    id: "crisis_02",
    sessionId: "SES-7190",
    userAlias: "Anonymous User #391",
    detectedKeyword: "acute panic distress",
    actionTaken: "4-7-8 Breathing & TPO Nepal Hotline Displayed",
    timestamp: "Yesterday, 11:42 PM",
    status: "Completed Grounding"
  }
];

export const INITIAL_CLINICAL_NOTES = [];

export const DEFAULT_CONSULTANT = {
  id: "",
  name: "Professional account",
  title: "Mental health professional",
  license: "Not provided",
  experience: "",
  initials: "",
  location: "Not provided",
  feeNpr: 0,
  esewaNumber: "",
  specialties: [],
  isAvailableToday: false
};

export const DEFAULT_ADMIN = {
  id: "adm_01",
  name: "FluoOps Administration",
  role: "Platform Operations & Moderation",
  city: "Kathmandu Central",
  initials: "FO"
};

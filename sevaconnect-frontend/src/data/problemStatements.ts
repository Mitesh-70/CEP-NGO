export interface ProblemStatement {
  id: string;
  displayId?: string;
  title: string;
  category: string;
  ngo: string;
  location: string;
  duration: string;
  image: string;
  description: string;
  studentsRequired: string;
  studentsRequiredCount: number;
  status: string;
  statusColor: string;

  // Right status card fields
  postedOn: string;
  applicationDeadline: string;
  expectedStartDate: string;
  budget: string;
  projectReach: string;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  pendingUpdate?: any;

  // Bottom info card fields
  facultyRequired: string;
  skillsRequired: string | string[];
  locationAndMode: string;
  registered: string;

  // Overview
  objective: string;

  // Tabs
  requirements: string[];
  deliverables: string[];
  documentsCount: number;
  commentsCount: number;
}

export const problemStatements: ProblemStatement[] = [
  {
    id: "water-conservation",
    title: "Water Conservation Awareness Campaign",
    category: "Environment",
    ngo: "Green Earth Foundation",
    location: "Pune Rural",
    duration: "3 Months",
    image: "/water_conservation_1783531951482.jpg",
    description:
      "India faces a deepening water crisis, and rural communities in the Pune district are among the most affected. This project calls on students to design and execute a ground-level awareness campaign that covers topics such as rainwater harvesting, watershed management, reducing water wastage in agriculture, and protecting local water bodies like lakes and rivers. Students will conduct door-to-door visits, organize community assemblies, and work with local gram panchayats to distribute informational material in Marathi. The campaign will also include a social media outreach component targeting urban audiences and youth groups. By the end of the project, students are expected to have directly engaged with over 500 households across 3 to 5 villages, created measurable behavioral change, and submitted a comprehensive impact report documenting their outreach activities, challenges encountered, and recommendations for scaling the campaign further.",
    studentsRequired: "20 - 30",
    studentsRequiredCount: 25,
    status: "Open",
    statusColor: "bg-green-50 text-green-700 border border-green-200",
    postedOn: "20 May, 2026",
    applicationDeadline: "30 Jun, 2026",
    expectedStartDate: "10 Jul, 2026",
    budget: "₹ 25,000",
    projectReach: "Pune District",
    facultyRequired: "1 - 2",
    skillsRequired: "Communication, Event Management, Content Creation",
    locationAndMode: "Pune Rural (Offline)",
    registered: "12 Students",
    objective:
      "The primary objective of this campaign is to build a culture of water stewardship in rural Pune by educating households, farmers, and youth on sustainable water usage. We aim to reduce per-capita water wastage by at least 20% in participating villages, train local volunteers as community water monitors, and establish visible water-conservation installations such as rainwater collection units. The campaign will also document indigenous water management practices prevalent in the region and promote their revival. By bridging traditional knowledge with modern conservation science, this initiative seeks to create a lasting, community-owned movement towards water security.",
    requirements: [
      "Good command over Marathi or Hindi for effective village-level communication.",
      "Basic knowledge of water conservation methods such as rainwater harvesting and drip irrigation.",
      "Willingness to travel to rural areas 2–3 days per week.",
    ],
    deliverables: [
      "Conduct at least 10 village-level workshops across Pune Rural.",
      "Distribute 500+ informational pamphlets and install 5 awareness boards.",
      "Submit a final impact report with pre- and post-campaign survey results.",
    ],
    documentsCount: 3,
    commentsCount: 5,
  },
  {
    id: "digital-literacy",
    title: "Digital Literacy Program for Rural Students",
    category: "Education",
    ngo: "EduRise NGO",
    location: "Pune Rural",
    duration: "6 Months",
    image: "/digital_literacy_1783531967735.jpg",
    description:
      "Millions of school-going children in rural India lack access to digital education, creating a widening gap between urban and rural learning outcomes. This program places college student volunteers inside government and semi-government schools across five villages near Pune to deliver structured, hands-on computer literacy sessions. Volunteers will teach students in Classes 5 to 8 the basics of operating a computer, using the internet responsibly, understanding cybersafety, and leveraging digital tools for their studies. Special emphasis will be placed on making learning interactive and fun through quizzes, educational games, and short videos. Students will also be involved in setting up and maintaining a temporary computer lab funded by the NGO, building their project management and troubleshooting skills along the way.",
    studentsRequired: "15 - 25",
    studentsRequiredCount: 20,
    status: "Under Review",
    statusColor: "bg-blue-50 text-blue-700 border border-blue-200",
    postedOn: "01 Jun, 2026",
    applicationDeadline: "15 Jul, 2026",
    expectedStartDate: "01 Aug, 2026",
    budget: "₹ 45,000",
    projectReach: "5 Villages in Pune Rural",
    facultyRequired: "2 - 3",
    skillsRequired: "Basic Computing, Teaching, Regional Language (Marathi)",
    locationAndMode: "Pune Rural (Offline)",
    registered: "8 Students",
    objective:
      "This program aims to bridge the digital divide by providing structured, curriculum-aligned computer education to over 300 school children in rural Pune over six months. The objective is not merely to introduce children to technology, but to make them confident, curious, and responsible digital citizens. Volunteers will follow a carefully designed 24-week syllabus that progressively covers hardware basics, operating systems, office applications, internet safety, and introductory coding. By project end, each participating child should be able to independently operate a computer, draft a simple document, and use the internet to seek information for school projects.",
    requirements: [
      "Proficiency in MS Office and basic internet usage.",
      "Patience, adaptability, and a genuine passion for teaching young children.",
      "Ability to communicate in Marathi or Hindi.",
    ],
    deliverables: [
      "Set up and run computer labs in at least 3 schools.",
      "Train 300+ children on core digital literacy skills over 24 weeks.",
      "Produce a student assessment report and a handbook for continued use.",
    ],
    documentsCount: 2,
    commentsCount: 3,
  },
  {
    id: "waste-management",
    title: "Waste Management Awareness Drive",
    category: "Environment",
    ngo: "Clean Planet Initiative",
    location: "Pune City",
    duration: "2 Months",
    image: "/waste_management_1783531982655.jpg",
    description:
      "Urban Pune generates over 1,800 metric tonnes of solid waste every day, much of which ends up in landfills due to poor segregation at the household level. This awareness drive deploys student volunteers across residential societies and market areas in the Kothrud ward to spread the message of responsible waste management — focusing on wet vs. dry waste separation, composting kitchen waste at home, avoiding single-use plastics, and understanding the harm caused by improper e-waste disposal. Volunteers will organize street plays, conduct door-to-door education sessions, interact with society committees, and set up a community composting demo unit. The project also includes a strong social media campaign component where students will create short Reels and info-graphics to amplify the message to a wider digital audience.",
    studentsRequired: "25 - 35",
    studentsRequiredCount: 30,
    status: "Assigned",
    statusColor: "bg-purple-50 text-purple-700 border border-purple-200",
    postedOn: "15 May, 2026",
    applicationDeadline: "10 Jul, 2026",
    expectedStartDate: "20 Jul, 2026",
    budget: "₹ 15,000",
    projectReach: "Kothrud, Pune City",
    facultyRequired: "1 - 2",
    skillsRequired: "Public Speaking, Waste Sorting Knowledge, Social Media",
    locationAndMode: "Pune City (Offline)",
    registered: "18 Students",
    objective:
      "The objective of this drive is to achieve consistent waste segregation at source in at least 500 households across the Kothrud zone within a two-month period. By engaging directly with residents, housing society management committees, and local market vendors, the drive aims to normalize the habit of separating organic, recyclable, and hazardous waste before disposal. Beyond individual behavior change, the project will work to establish a community-run composting unit and partner with local kabadiwallas (scrap dealers) to create a micro-recycling economy. The broader vision is to serve as a replicable model that other wards in Pune can adopt.",
    requirements: [
      "Confident public speaking skills and ability to engage diverse age groups.",
      "Basic knowledge of waste categories — wet, dry, hazardous, and e-waste.",
      "Active social media presence and content creation skills.",
    ],
    deliverables: [
      "Run door-to-door awareness sessions across 5 housing societies.",
      "Perform a 20-minute street play on waste segregation at 3 public spaces.",
      "Set up and hand over 1 community composting unit with an operations manual.",
    ],
    documentsCount: 4,
    commentsCount: 7,
  },
  {
    id: "nutrition-awareness",
    title: "Nutrition Awareness Program in Communities",
    category: "Health",
    ngo: "Health For All",
    location: "Pune Rural",
    duration: "3 Months",
    image: "/nutrition_awareness_1783531996666.jpg",
    description:
      "Malnutrition, both under-nutrition and hidden hunger caused by micronutrient deficiencies, continues to affect a large section of the rural population in the Mulshi Taluka region of Pune. This program places student volunteers in close coordination with Anganwadi workers and ASHA health workers to conduct nutrition awareness sessions targeted at mothers, adolescent girls, and the elderly. Activities will include hands-on cooking demonstrations using locally available, low-cost foods that are nutritionally rich, free health screenings for children under five, and the distribution of easy-to-understand nutrition charts. Volunteers will also train local community leaders to become nutrition champions who can sustain the program beyond the project tenure.",
    studentsRequired: "20 - 30",
    studentsRequiredCount: 25,
    status: "Open",
    statusColor: "bg-green-50 text-green-700 border border-green-200",
    postedOn: "10 Jun, 2026",
    applicationDeadline: "25 Jul, 2026",
    expectedStartDate: "05 Aug, 2026",
    budget: "₹ 30,000",
    projectReach: "Mulshi Taluka, Pune",
    facultyRequired: "2 - 2",
    skillsRequired: "Nutrition, Public Relations, Event Coordination",
    locationAndMode: "Pune Rural (Offline)",
    registered: "15 Students",
    objective:
      "The program's objective is to measurably improve nutrition literacy among at least 300 rural households in the Mulshi Taluka by equipping them with practical knowledge about balanced diets, seasonal foods, and safe food storage practices. A key focus is combating child malnutrition through early intervention — training mothers to recognize signs of stunting and wasting and to use locally grown greens, legumes, and dairy to address them. The program will also build a referral pathway to connect severely malnourished children with district health services. By the end of three months, the impact will be documented through anthropometric measurements and a community knowledge assessment survey.",
    requirements: [
      "Preference for students from health, nutrition, or social work backgrounds.",
      "Empathy, active listening, and sensitivity to rural community dynamics.",
      "Readiness to conduct household surveys and compile health data.",
    ],
    deliverables: [
      "Conduct 5 cooking workshops showcasing affordable, nutritious meals.",
      "Screen height, weight, and MUAC measurements for 50+ children.",
      "Distribute 200 nutrition charts and train 10 local nutrition champions.",
    ],
    documentsCount: 3,
    commentsCount: 4,
  },
  {
    id: "after-school-learning",
    title: "After School Learning Support Program",
    category: "Education",
    ngo: "Bright Future Foundation",
    location: "Pune City",
    duration: "4 Months",
    image: "/after_school_learning_1783532012134.jpg",
    description:
      "Children from economically weaker sections studying in Pune Municipal Corporation (PMC) schools often struggle with foundational concepts in Mathematics and Science due to overcrowded classrooms, language barriers, and a lack of access to private tuition. This program places passionate college volunteers as peer tutors and mentors who conduct after-school learning sessions twice a week in community centers adjacent to PMC schools in areas like Hadapsar, Kondhwa, and Bibwewadi. Sessions will focus on conceptual clarity using low-cost teaching aids, interactive games, and peer learning methodologies. Volunteers will also provide career guidance conversations and connect students with scholarship opportunities, inspiring them to see a broader future beyond their current circumstances.",
    studentsRequired: "10 - 15",
    studentsRequiredCount: 12,
    status: "Open",
    statusColor: "bg-green-50 text-green-700 border border-green-200",
    postedOn: "12 Jun, 2026",
    applicationDeadline: "30 Jul, 2026",
    expectedStartDate: "10 Aug, 2026",
    budget: "₹ 20,000",
    projectReach: "Pune Municipal Schools",
    facultyRequired: "1 - 2",
    skillsRequired: "Mathematics, Science, Child Pedagogy, Mentorship",
    locationAndMode: "Pune City (Offline)",
    registered: "6 Students",
    objective:
      "The program aims to improve learning outcomes in Mathematics and Science for at least 60 children from Classes 6 to 9 studying in PMC schools, measured through a pre- and post-assessment administered at the start and end of the four-month engagement. Beyond academics, the program seeks to build confidence, curiosity, and a love for learning in students who have been overlooked by the formal education system. Volunteers will also mentor students individually, tracking their progress and identifying specific gaps that need targeted support. By project conclusion, the foundation expects each child to have improved their subject test scores by at least 15% and to have received information about at least two scholarship schemes they are eligible for.",
    requirements: [
      "Strong grip on Class 8–10 Mathematics and Science concepts.",
      "Patience, creativity, and the ability to explain complex topics simply.",
      "A minimum time commitment of 4–6 hours per week across weekday evenings.",
    ],
    deliverables: [
      "Conduct 32 after-school sessions over 16 weeks across 2 learning centers.",
      "Design reusable teaching kits — worksheets, flashcards, and activity sets.",
      "Submit individual progress reports for each child at the end of the program.",
    ],
    documentsCount: 2,
    commentsCount: 2,
  },
  {
    id: "women-skill-dev",
    title: "Skill Development for Women in Rural Areas",
    category: "Women Empowerment",
    ngo: "Women Rise Foundation",
    location: "Pune Rural",
    duration: "5 Months",
    image: "/skill_development_1783532027722.jpg",
    description:
      "Women's self-help groups (SHGs) in the Mulshi and Bhor blocks of rural Pune have identified a critical gap — they lack the vocational skills and market linkages needed to convert their raw produce and handcraft talent into sustainable income. This project places student volunteers as facilitators who will conduct structured skill-development workshops in tailoring, embroidery, candle making, jute craft, and basic financial literacy across 6 SHG clusters. Beyond training, volunteers will help the groups photograph their products, create WhatsApp business catalogs, and establish a presence on local e-commerce platforms. The program also includes a mentorship component where successful women entrepreneurs from Pune city are invited to share their journeys and advice with rural SHG members.",
    studentsRequired: "6 - 12",
    studentsRequiredCount: 9,
    status: "Open",
    statusColor: "bg-green-50 text-green-700 border border-green-200",
    postedOn: "05 Jun, 2026",
    applicationDeadline: "28 Jul, 2026",
    expectedStartDate: "15 Aug, 2026",
    budget: "₹ 50,000",
    projectReach: "Mulshi & Bhor Blocks",
    facultyRequired: "2 - 2",
    skillsRequired: "Tailoring, Handicrafts, Basic Finance, Marketing",
    locationAndMode: "Pune Rural (Offline)",
    registered: "10 Students",
    objective:
      "The objective is to equip 100+ women across 6 SHG clusters in the Mulshi and Bhor blocks with marketable vocational skills and the business fundamentals needed to generate independent, sustainable income. By the end of five months, each SHG should have a product catalog, a pricing strategy, access to at least one digital sales channel, and a basic savings and profit-sharing plan in place. Volunteers will ensure that the skills imparted are those with genuine market demand — tailoring uniforms for local schools, creating jute bags as eco-friendly alternatives, and producing festival craft items with a ready buyer base in Pune's urban markets.",
    requirements: [
      "Practical hands-on skills in at least one craft — tailoring, embroidery, or handicrafts.",
      "Comfort with financial concepts: budgeting, pricing, and basic bookkeeping.",
      "Strong Marathi communication skills for effective SHG engagement.",
    ],
    deliverables: [
      "Deliver a 15-session vocational curriculum across 6 SHG clusters.",
      "Set up digital product pages for 3 SHGs on WhatsApp Business or an e-commerce platform.",
      "Conduct 1 women's entrepreneur fair connecting SHGs with urban buyers.",
    ],
    documentsCount: 5,
    commentsCount: 9,
  },
  {
    id: "tree-plantation",
    title: "Tree Plantation and Greenery Drive",
    category: "Environment",
    ngo: "Prakriti NGO",
    location: "Pune City",
    duration: "2 Months",
    image:
      "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80",
    description:
      "Rapid urbanization in Pune has led to the felling of thousands of trees and the replacement of green cover with concrete. This drive organizes large-scale sapling plantation events in public parks, along hill slopes of the Katraj and Vetal Tekdi ranges, and inside school and college campuses across the city. Volunteers will plant, label, and register each sapling in a GIS-based tracking database, and assign dedicated caretakers from local volunteer groups for post-plantation maintenance. Beyond the physical act of planting, the drive includes an education component — conducting seminars in schools about the ecological benefits of trees, the importance of native species, and the impact of deforestation on local climate. Participants will leave with a deep appreciation for urban ecology.",
    studentsRequired: "25 - 50",
    studentsRequiredCount: 37,
    status: "Open",
    statusColor: "bg-green-50 text-green-700 border border-green-200",
    postedOn: "25 May, 2026",
    applicationDeadline: "05 Jul, 2026",
    expectedStartDate: "15 Jul, 2026",
    budget: "₹ 35,000",
    projectReach: "Pune Hills & Parks",
    facultyRequired: "1 - 3",
    skillsRequired: "Horticulture, Event Planning, Team Leadership",
    locationAndMode: "Pune City (Offline)",
    registered: "32 Students",
    objective:
      "The drive's objective is to plant, register, and ensure the survival of 500 native saplings across at least 5 identified green zones in Pune within two months. Native species prioritized include Neem, Peepal, Kadamba, Arjun, and Awala — trees that support local biodiversity, provide food for birds and insects, and are well-adapted to Pune's climate. Survival tracking will be conducted through a monthly audit for six months post-plantation, with each sapling assigned to a caretaker. By engaging school students as junior plantation ambassadors and organizing a tree-naming ceremony, the drive aims to build emotional ownership and long-term stewardship of the green cover.",
    requirements: [
      "Physical fitness for outdoor activities including digging, trekking, and carrying saplings.",
      "Basic knowledge of native tree species and ideal soil and sunlight conditions.",
      "Leadership skills to manage volunteer groups of 20–30 people at plantation sites.",
    ],
    deliverables: [
      "Plant 500 native saplings with geo-tagged registration in a tracking database.",
      "Assign and brief caretakers for each sapling batch with a maintenance schedule.",
      "Conduct a 45-minute school seminar on urban ecology at 3 institutions.",
    ],
    documentsCount: 2,
    commentsCount: 6,
  },
  {
    id: "health-camp",
    title: "Health Check-up Camp in Rural Areas",
    category: "Health",
    ngo: "Swasthya Seva Trust",
    location: "Pune Rural",
    duration: "2 Months",
    image:
      "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80",
    description:
      "Remote villages in the Velhe Taluka of Pune district have extremely limited access to basic healthcare, with the nearest Primary Health Centre (PHC) often several kilometres away on poor roads. This project organizes periodic mobile health check-up camps in 8 villages over two months, bringing together specialist doctors, pathology services, and free medicine distribution to these underserved communities. Student volunteers play a critical operational role — registering patients, assisting doctors, organizing queues, maintaining medical records, translating between doctors and patients, and conducting follow-up home visits. The project also includes a preventive health awareness session at each camp covering hygiene, sanitation, tuberculosis prevention, and early warning signs of common diseases.",
    studentsRequired: "10 - 20",
    studentsRequiredCount: 15,
    status: "Open",
    statusColor: "bg-green-50 text-green-700 border border-green-200",
    postedOn: "18 Jun, 2026",
    applicationDeadline: "08 Aug, 2026",
    expectedStartDate: "20 Aug, 2026",
    budget: "₹ 60,000",
    projectReach: "Velhe Taluka, Pune",
    facultyRequired: "2 - 4",
    skillsRequired:
      "Medical coordination, Pharmacy management, Patient registration",
    locationAndMode: "Pune Rural (Offline)",
    registered: "14 Students",
    objective:
      "The objective is to provide comprehensive, free healthcare access to at least 200 patients across 8 villages in the Velhe Taluka over eight camps held fortnightly during the two-month project period. Services will include general physician consultation, basic pathology tests (blood sugar, haemoglobin, BP), eye check-ups, and free medicines for common ailments. Student volunteers will be responsible for all logistical and administrative aspects of each camp, allowing the medical team to focus entirely on patient care. Beyond the camps, volunteers will create a village health register documenting chronic disease cases and ensuring follow-up referrals to PHCs and district hospitals for cases requiring further treatment.",
    requirements: [
      "Preference for medical, nursing, pharmacy, or public health students.",
      "Strong organizational skills for handling patient flows and medical records.",
      "Fluency in Marathi is essential for patient communication in Velhe Taluka.",
    ],
    deliverables: [
      "Organize and support 8 health camps screening 200+ patients.",
      "Maintain a structured village health register for all diagnosed cases.",
      "Conduct preventive health talks at each camp covering hygiene and disease prevention.",
    ],
    documentsCount: 3,
    commentsCount: 8,
  },
];

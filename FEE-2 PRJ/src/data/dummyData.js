export const initialUsers = [
  {
    id: "admin1",
    displayName: "Dean",
    name: "Dean of Student Affairs",
    email: "admin@campus.edu",
    avatar: null,
    role: "admin",
    studentType: null,
    branch: "University Directorate",
    semester: "Dean Office",
    rollNumber: "ADMIN-DSA01",
    hostelBlock: null,
    roomNumber: "Admin Block 101",
    bio: "Official Dean & Administrative Account for UniLink. Managing campus safety, approvals, circulars, and student welfare.",
    joinedCommunities: [],
    joinedGroups: [],
    badges: ["Dean of Students", "Campus Admin"],
    phone: "+91 11 2789 2000"
  },
  {
    id: "w1",
    displayName: "Warden",
    name: "Dr. K. S. Rao",
    email: "warden.b@campus.edu",
    avatar: null,
    role: "warden",
    studentType: null,
    branch: "Hostel Administration",
    semester: "Faculty / Staff",
    rollNumber: "WARDEN-01",
    hostelBlock: "Hostel Block B",
    roomNumber: "Warden Office G01",
    bio: "Chief Hostel Warden overseeing residential welfare, circulars, security, and medical coordination.",
    joinedCommunities: [],
    joinedGroups: [],
    badges: ["Chief Warden", "Hostel Authority"],
    phone: "+91 11 2789 2201"
  },
  {
    id: "u1",
    displayName: "Student 1",
    name: "Aarav Sharma",
    email: "aarav.sharma@campus.edu",
    avatar: null,
    role: "student",
    studentType: "Hosteller",
    branch: "Computer Science & Engineering",
    semester: "6th Semester (3rd Year)",
    rollNumber: "22BCS084",
    hostelBlock: "Hostel Block B",
    roomNumber: "304",
    bio: "Full-stack enthusiast, open-source contributor & GDSC Core Member. Building scalable student tools.",
    joinedCommunities: ["c1", "c2", "c3"],
    joinedGroups: ["g1", "g2", "g3", "g5"],
    badges: ["Top Contributor", "Hackathon Finalist", "Hostel Rep"],
    phone: "+91 98765 43210"
  },
  {
    id: "u2",
    displayName: "Student 2",
    name: "Priya Patel",
    email: "priya.patel@campus.edu",
    avatar: null,
    role: "student",
    studentType: "Day Scholar",
    branch: "Electronics & Communication",
    semester: "4th Semester (2nd Year)",
    rollNumber: "23BEC042",
    hostelBlock: null,
    roomNumber: null,
    commuteRoute: "University Bus Route #4 (South City)",
    bio: "IoT builder, VLSI nerd & music society coordinator. Love jamming on keyboards.",
    joinedCommunities: ["c2", "c4", "c6"],
    joinedGroups: ["g2", "g4"],
    badges: ["Music Lead", "Dean's Honor List"],
    phone: "+91 98123 45678"
  },
  {
    id: "u3",
    displayName: "Student 3",
    name: "Rohan Gupta",
    email: "rohan.gupta@campus.edu",
    avatar: null,
    role: "student",
    studentType: "Hosteller",
    branch: "Mechanical Engineering",
    semester: "8th Semester (4th Year)",
    rollNumber: "21BME019",
    hostelBlock: "Hostel Block A",
    roomNumber: "112",
    bio: "Formula Student chassis lead, Campus Cricket Team Captain. Placement ready!",
    joinedCommunities: ["c2", "c7"],
    joinedGroups: ["g3", "g4", "g5"],
    badges: ["Sports Captain", "Formula Student"],
    phone: "+91 97654 32109"
  },
  {
    id: "u4",
    displayName: "Student 4",
    name: "Sneha Reddy",
    email: "sneha.reddy@campus.edu",
    avatar: null,
    role: "student",
    studentType: "Day Scholar",
    branch: "Information Technology",
    semester: "6th Semester (3rd Year)",
    rollNumber: "22BIT055",
    hostelBlock: null,
    roomNumber: null,
    commuteRoute: "Metro Line 3 + Shuttle",
    bio: "UI/UX Designer & AI researcher. Passionate about human-computer interaction.",
    joinedCommunities: ["c1", "c5"],
    joinedGroups: ["g1"],
    badges: ["UI Guru", "Design Club Head"],
    phone: "+91 98321 65498"
  }
];

export const initialCommunities = [
  {
    id: "c1",
    name: "Coding Club & Open Source",
    category: "Technical",
    icon: "Code2",
    banner: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80",
    description: "Hub for algorithm challenges, web/app developers, competitive programming, and open-source contributions.",
    membersCount: 428,
    lead: "Aarav Sharma",
    tags: ["WebDev", "DSA", "CP", "OpenSource"],
    rules: ["Be respectful", "Share code with markdown snippets", "No plagiarism"]
  },
  {
    id: "c2",
    name: "Robotics & Embedded Systems",
    category: "Technical",
    icon: "Cpu",
    banner: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=80",
    description: "Hands-on robotics, Arduino/ESP32, ROS, drones, and national combat robotics competitions.",
    membersCount: 310,
    lead: "Priya Patel & Rohan Gupta",
    tags: ["Arduino", "ROS", "Drones", "IoT"],
    rules: ["Lab safety first", "Return borrowed components", "Project updates weekly"]
  },
  {
    id: "c3",
    name: "IOS Development Club",
    category: "Technical",
    icon: "Globe",
    banner: "/images/ios-dev_logo.jpeg",
    description: "University chapter of GDSC. Organizing Google Cloud study jams, Android sprints, and annual campus hackathons.",
    membersCount: 560,
    lead: "Sneha Reddy",
    tags: ["GoogleCloud", "Flutter", "AI/ML", "SolutionChallenge"],
    rules: ["Active participation", "Community first"]
  },
  {
    id: "c4",
    name: "Crescendo Music Society",
    category: "Cultural",
    icon: "Music",
    banner: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80",
    description: "Vocalists, instrumentalists, bands, and sound engineers. Weekly jam sessions in Old Audi Room 4.",
    membersCount: 275,
    lead: "Priya Patel",
    tags: ["Jamming", "Bands", "Acoustic", "BattleOfBands"],
    rules: ["Handle instruments with care", "Keep noise levels regulated post 9 PM"]
  },
  {
    id: "c5",
    name: "Canvas & Strokes (Design Guild)",
    category: "Creative",
    icon: "Palette",
    banner: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop&q=80",
    description: "Graphic designers, 3D artists, UI/UX researchers, and traditional painters making college visuals stunning.",
    membersCount: 195,
    lead: "Sneha Reddy",
    tags: ["Figma", "Blender", "PosterDesign", "Sketching"],
    rules: ["Constructive critique only", "Credit source inspirations"]
  },
  {
    id: "c6",
    name: "Orators & Debating League",
    category: "Literary",
    icon: "Mic2",
    banner: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&auto=format&fit=crop&q=80",
    description: "Parliamentary debates, Model UN, Elocution, and Group Discussion workshops for placement readiness.",
    membersCount: 220,
    lead: "Tanmay Joshi",
    tags: ["MUN", "Debate", "PublicSpeaking", "GDPrep"],
    rules: ["No personal attacks", "Adhere to timed speaking limits"]
  },
  {
    id: "c7",
    name: "Campus Athletics & Sports Club",
    category: "Sports",
    icon: "Trophy",
    banner: "/images/sports.jpg",
    description: "Cricket, football, badminton, basketball, athletics & fitness enthusiasts representing the college.",
    membersCount: 380,
    lead: "Rohan Gupta",
    tags: ["Cricket", "Football", "Badminton", "Fitness"],
    rules: ["True sportsmanship", "Proper sports gear mandatory"]
  }
];

export const initialGroups = [
  {
    id: "g1",
    name: "CSE 3rd Year Exam Prep & Notes",
    type: "Public",
    category: "Academic",
    membersCount: 142,
    description: "Sharing lecture notes, PYQs, and professor hints for Compiler Design and Computer Networks.",
    avatar: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=150&auto=format&fit=crop&q=80",
    lastMessage: "Uploaded previous year solved question paper for Networks Unit 3!",
    lastMessageTime: "10m ago",
    messages: [
      { id: "m1", senderId: "u1", senderName: "Aarav Sharma", text: "Hey everyone! Anyone have the Compiler Design Lab 5 solution?", time: "10:15 AM" },
      { id: "m2", senderId: "u4", senderName: "Sneha Reddy", text: "Yes, I just pushed it to our shared Google Drive folder in section B!", time: "10:18 AM" },
      { id: "m3", senderId: "u1", senderName: "Aarav Sharma", text: "Awesome, thank you Sneha! The LL(1) parsing table was tricky.", time: "10:20 AM" }
    ]
  },
  {
    id: "g2",
    name: "Web Dev Hackathon Squad 2026",
    type: "Public",
    category: "Project",
    membersCount: 38,
    description: "Forming teams and brainstorming ideas for the upcoming HackCampus 36-hour hackathon.",
    avatar: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=150&auto=format&fit=crop&q=80",
    lastMessage: "Looking for 1 frontend dev with React knowledge for our team!",
    lastMessageTime: "25m ago",
    messages: [
      { id: "m1", senderId: "u2", senderName: "Priya Patel", text: "We have 3 members, looking for one React developer to join our team for HackCampus!", time: "11:00 AM" },
      { id: "m2", senderId: "u1", senderName: "Aarav Sharma", text: "What track are you guys targeting? EdTech or Sustainability?", time: "11:05 AM" }
    ]
  },
  {
    id: "g3",
    name: "Hostel Block-B Gaming & Chill",
    type: "Private",
    category: "Hostel",
    membersCount: 56,
    description: "Hostel Block B room tournaments (FIFA, Valorant, BGMI) and late night canteen runs.",
    avatar: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&auto=format&fit=crop&q=80",
    lastMessage: "FIFA 24 tournament tonight in Common Room 3 at 9:30 PM!",
    lastMessageTime: "1h ago",
    messages: [
      { id: "m1", senderId: "u3", senderName: "Rohan Gupta", text: "Common room projector is free tonight. Who is up for FIFA matches?", time: "2:00 PM" },
      { id: "m2", senderId: "u1", senderName: "Aarav Sharma", text: "Count me in! Room 304 will take the trophy this time haha.", time: "2:10 PM" }
    ]
  },
  {
    id: "g4",
    name: "Campus Runners & Morning Fit",
    type: "Public",
    category: "Fitness",
    membersCount: 24,
    description: "Meeting every morning at 6:00 AM at the campus athletic track for 5K runs and calisthenics.",
    avatar: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=150&auto=format&fit=crop&q=80",
    lastMessage: "Tomorrow 6 AM sharp at Main Ground for interval sprints.",
    lastMessageTime: "3h ago",
    messages: [
      { id: "m1", senderId: "u3", senderName: "Rohan Gupta", text: "Great run today everyone! 5.2 km in 26 mins.", time: "7:00 AM" }
    ]
  },
  {
    id: "g5",
    name: "Hostel Block-A Residents Forum",
    type: "Public",
    category: "Hostel",
    membersCount: 64,
    description: "Floor coordination, evening sports meetups, laundry updates, and study sessions for Block A residents.",
    avatar: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=150&auto=format&fit=crop&q=80",
    lastMessage: "Badminton doubles court is open from 6:30 PM today!",
    lastMessageTime: "40m ago",
    messages: [
      { id: "m1", senderId: "u3", senderName: "Rohan Gupta", text: "Anyone up for badminton doubles in the Block A courtyard at 6:30 PM?", time: "4:15 PM" },
      { id: "m2", senderId: "u1", senderName: "Aarav Sharma", text: "Count me in after evening snacks!", time: "4:22 PM" }
    ]
  }
];

export const initialPosts = [
  {
    id: "p1",
    authorId: "u1",
    authorName: "Aarav Sharma",
    authorAvatar: null,
    authorBranch: "CSE • 3rd Year (Hosteller)",
    communityId: "c1",
    communityName: "Coding Club & Open Source",
    category: "Tech",
    timestamp: "2 hours ago",
    content: "🚀 We just launched our open-source project roadmap for this semester! If you want to contribute to React, Node, or Flutter projects and build a rock-solid GitHub profile for placements, join our workshop this Thursday at Lab 4 (4:30 PM). Beginner-friendly PR walkthrough included!",
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=80",
    likes: 42,
    likedBy: ["u2", "u3"],
    savedBy: ["u2"],
    comments: [
      { id: "c101", authorId: "u2", authorName: "Priya Patel", authorAvatar: null, text: "Will this be recorded for day scholars who have to catch the 5 PM bus?", timestamp: "1 hour ago" },
      { id: "c102", authorId: "u1", authorName: "Aarav Sharma", authorAvatar: null, text: "Yes Priya! We will upload the entire screen recording and GitHub repo links right here on UniLink!", timestamp: "45 mins ago" }
    ],
    tags: ["Coding", "OpenSource", "Workshop", "Placements"]
  },
  {
    id: "p2",
    authorId: "u2",
    authorName: "Priya Patel",
    authorAvatar: null,
    authorBranch: "ECE • 2nd Year (Day Scholar)",
    communityId: "c4",
    communityName: "Crescendo Music Society",
    category: "Cultural",
    timestamp: "4 hours ago",
    content: "🎶 Auditions for the Spring Waves Fest Band are now LIVE! We are looking for 1 Bassist, 1 Drummer, and 2 Lead Vocalists (Indian Semi-Classical & Rock). Rehearsals will be adjusted according to lecture timetables. Fill out the link or drop a comment below!",
    image: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop&q=80",
    likes: 68,
    likedBy: ["u1", "u4"],
    savedBy: ["u1"],
    comments: [
      { id: "c103", authorId: "u3", authorName: "Rohan Gupta", authorAvatar: null, text: "Can mechanical 4th years audition too? I have 4 years of drums experience!", timestamp: "3 hours ago" },
      { id: "c104", authorId: "u2", authorName: "Priya Patel", authorAvatar: null, text: "Absolutely Rohan! Everyone from 1st to 4th year is warmly invited.", timestamp: "2 hours ago" }
    ],
    tags: ["Music", "Auditions", "SpringWaves", "Jamming"]
  },
  {
    id: "p3",
    authorId: "u4",
    authorName: "Sneha Reddy",
    authorAvatar: null,
    authorBranch: "IT • 3rd Year (Day Scholar)",
    communityId: "c5",
    communityName: "Canvas & Strokes",
    category: "Academic",
    timestamp: "6 hours ago",
    content: "✨ Free Resource Drop: I have compiled all handwritten formulas and high-yield question summaries for Digital Signal Processing (DSP) & Microprocessors into clean PDFs. Check out the link in our study group!",
    image: null,
    likes: 89,
    likedBy: ["u1", "u2", "u3"],
    savedBy: ["u2", "u3"],
    comments: [
      { id: "c105", authorId: "u1", authorName: "Aarav Sharma", authorAvatar: null, text: "Sneha, this is a lifesaver for the mid-terms next week! Super neat handwriting.", timestamp: "5 hours ago" }
    ],
    tags: ["Notes", "StudyMaterials", "DSP", "Exams"]
  },
  {
    id: "p4",
    authorId: "u3",
    authorName: "Rohan Gupta",
    authorAvatar: null,
    authorBranch: "Mech • 4th Year (Hosteller)",
    communityId: "c7",
    communityName: "Campus Athletics & Sports Club",
    category: "Sports",
    timestamp: "1 day ago",
    content: "🏆 Inter-Branch Cricket Tournament fixtures are out! Matches start this Saturday at 8:00 AM on the Main Ground. CSE vs ME in the opening clash! Refreshments & energy drinks provided for all registered squad members.",
    image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80",
    likes: 114,
    likedBy: ["u1"],
    savedBy: [],
    comments: [],
    tags: ["Cricket", "InterBranch", "Championship", "Sports"]
  }
];

export const initialEvents = [
  {
    id: "e1",
    title: "HackCampus 2026: 36-Hour National Hackathon",
    category: "Technical",
    banner: "/images/hackathon.jpg",
    date: "2026-09-12",
    time: "09:00 AM - Next Day 09:00 PM",
    venue: "Main University Auditorium & CS Labs 1-4",
    organizer: "GDSC & Coding Club",
    prizePool: "₹50,000 Cash + Swag Kits + Internship Opportunities",
    attendeesCount: 340,
    registeredUsers: ["u1", "u4"],
    description: "Build groundbreaking solutions across AI/ML, Web3, FinTech, and Campus Sustainability. Free food, Red Bull station, mentorship from top tech industry leads, and certificate of participation.",
    eligibility: "Open to all engineering & diploma students in teams of 2-4.",
    schedule: [
      { time: "09:00 AM", title: "Registration & Breakfast" },
      { time: "11:00 AM", title: "Hacking Begins & Problem Statement Reveal" },
      { time: "08:00 PM", title: "Round 1 Mentorship Evaluation" },
      { time: "12:00 AM", title: "Midnight Pizza & Gaming Break" },
      { time: "03:00 PM (Day 2)", title: "Final Pitching to Jury" }
    ],
    contactEmail: "hackcampus@university.edu"
  },
  {
    id: "e2",
    title: "Aura 2026: Annual Spring Cultural Fest & Battle of Bands",
    category: "Cultural",
    banner: "/images/Christmas-Music-Fiesta.jpg",
    date: "2026-09-25",
    time: "05:00 PM - 10:30 PM",
    venue: "Open Air Amphitheatre",
    organizer: "Student Cultural Council & Crescendo Society",
    prizePool: "Trophies + ₹25,000 Band Winner Award",
    attendeesCount: 890,
    registeredUsers: ["u1", "u2", "u3"],
    description: "The biggest night on campus! Featuring 8 collegiate rock & fusion bands, celebrity DJ set, food trucks, light shows, and student artwork exhibitions.",
    eligibility: "Valid University Student ID card mandatory at entry gates.",
    schedule: [
      { time: "05:00 PM", title: "Gates Open & Art Showcase" },
      { time: "06:30 PM", title: "Battle of the Bands Prelims" },
      { time: "08:30 PM", title: "Headline Guest Performance" },
      { time: "09:45 PM", title: "EDM Jam & Award Distribution" }
    ],
    contactEmail: "culturalfest@university.edu"
  },
  {
    id: "e3",
    title: "Hands-on Workshop: Building Autonomous Drones with ROS",
    category: "Workshop",
    banner: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=800&auto=format&fit=crop&q=80",
    date: "2026-09-05",
    time: "02:00 PM - 05:30 PM",
    venue: "Robotics Research Lab (Block D)",
    organizer: "Robotics & Embedded Systems Society",
    prizePool: "Hardware Kit to Best Demo",
    attendeesCount: 95,
    registeredUsers: ["u2"],
    description: "Learn Robot Operating System (ROS2), simulation in Gazebo, flight controllers, and real drone test flights on campus turf.",
    eligibility: "Basic Python or C++ knowledge recommended.",
    schedule: [
      { time: "02:00 PM", title: "Drone Aerodynamics & ESC Basics" },
      { time: "03:15 PM", title: "ROS2 Node Setup & Gazebo Simulation" },
      { time: "04:30 PM", title: "Live Flight Demo in Cage" }
    ],
    contactEmail: "robotics@university.edu"
  },
  {
    id: "e4",
    title: "Campus Placement Strategy & Mock Interviews with Alumni",
    category: "Academic",
    banner: "/images/campus-recruitment.jpg",
    date: "2026-09-18",
    time: "10:00 AM - 01:00 PM",
    venue: "Seminar Hall 2 & Virtual Video Rooms",
    organizer: "Training & Placement Cell + Alumni Association",
    prizePool: "Resume Feedback & Direct Referrals",
    attendeesCount: 220,
    registeredUsers: ["u1", "u3"],
    description: "Get your resume roasted and refined by working alumni from Google, Amazon, Microsoft, and Tata Motors. 1-on-1 technical and HR mock rounds.",
    eligibility: "3rd and 4th year students graduating in 2026/2027.",
    schedule: [
      { time: "10:00 AM", title: "Keynote: What Recruiters Look For" },
      { time: "11:00 AM", title: "Resume Workshop" },
      { time: "12:00 PM", title: "Live Mock Behavioral Interview Demo" }
    ],
    contactEmail: "placements@university.edu"
  }
];

export const initialAnnouncements = [
  {
    id: "a1",
    title: "CRITICAL: Mid-Term Examination Schedule & Seating Plan Released",
    priority: "Urgent",
    category: "Academic",
    issuedBy: "Office of the Controller of Examinations",
    date: "August 22, 2026",
    pinned: true,
    content: "The Mid-Semester Theory & Practical examinations for all B.Tech / M.Tech / MBA semesters will commence from September 15, 2026. Hall tickets can be downloaded from the university portal starting Sept 1st. Seating matrices and rules regarding scientific calculators have been attached.",
    attachments: ["Exam_Schedule_Autumn2026.pdf", "Seating_Guidelines.pdf"]
  },
  {
    id: "a2",
    title: "Central Library Extended Hours During Mid-Term Exam Month",
    priority: "General",
    category: "Campus Facility",
    issuedBy: "Chief University Librarian",
    date: "August 21, 2026",
    pinned: true,
    content: "To assist students in late-night study and group discussions, the Central Library Reading Halls (Floors 1 & 2) will remain open until 02:00 AM every day starting next Monday. High-speed Wi-Fi and cafeteria coffee kiosks will also operate late.",
    attachments: []
  },
  {
    id: "a3",
    title: "Placement Drive: Microsoft, Oracle & TCS Digital Registrations Open",
    priority: "Important",
    category: "Placement",
    issuedBy: "Training & Placement Cell",
    date: "August 20, 2026",
    pinned: false,
    content: "Eligible 7th & 8th semester students with CGPA >= 7.5 and no active backlogs must verify their T&P portal profiles and submit resumes by August 28, 5:00 PM. First round online assessments will be conducted on campus on September 6th.",
    attachments: ["Job_Description_Package_Breakdown.pdf"]
  },
  {
    id: "a4",
    title: "Campus Wi-Fi Upgrade & Fiber Maintenance Notice",
    priority: "General",
    category: "IT Support",
    issuedBy: "Central Computer Center (CCC)",
    date: "August 19, 2026",
    pinned: false,
    content: "High-capacity Wi-Fi 6 access points are being deployed across all Hostel blocks and Academic Complex. Routine maintenance will occur between 02:00 AM - 04:00 AM this Sunday with brief 15-minute connection pauses.",
    attachments: []
  }
];

export const initialLostFound = [
  {
    id: "lf1",
    type: "Lost",
    title: "Casio FX-991CW ClassWiz Scientific Calculator",
    category: "Electronics",
    location: "Lecture Hall 104 (Physics Department, 1st Floor)",
    date: "2026-08-21",
    contactName: "Tanmay Joshi (22BCS102)",
    contactPhone: "+91 98450 11223",
    image: "https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=500&auto=format&fit=crop&q=80",
    description: "Has a small sticker of Naruto on the protective slide cover. Left on the 3rd bench from the front. Highly needed for upcoming physics lab practical!",
    status: "Open"
  },
  {
    id: "lf2",
    type: "Found",
    title: "Apple AirPods Pro (2nd Gen) in White MagSafe Case",
    category: "Electronics",
    location: "Central Auditorium (Row 6, Seat 12)",
    date: "2026-08-22",
    contactName: "Sneha Reddy (Campus Volunteer)",
    contactPhone: "+91 98321 65498",
    image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500&auto=format&fit=crop&q=80",
    description: "Found after the morning orientation session. The case has a slight scratch on the hinge. Deposited with the Auditorium Security Desk or contact me directly to verify Bluetooth name.",
    status: "Open"
  },
  {
    id: "lf3",
    type: "Lost",
    title: "Dark Blue Samsonite Backpack with Lab Notebooks",
    category: "Personal Items",
    location: "Near Central Canteen Outdoor Seating",
    date: "2026-08-20",
    contactName: "Rohan Gupta",
    contactPhone: "+91 97654 32109",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=80",
    description: "Contains ME CAD drawing sheets, mechanical instrument box, and a steel water flask. Generous canteen treat reward for anyone who returns it safely!",
    status: "Open"
  },
  {
    id: "lf4",
    type: "Found",
    title: "Motorcycle Keys with Captain America Metal Keychain",
    category: "Keys",
    location: "Student Parking Lot B (Near Gate 3)",
    date: "2026-08-22",
    contactName: "Security Office Main Gate",
    contactPhone: "Ext. 2011",
    image: "https://images.unsplash.com/photo-1582139329536-e7284fece509?w=500&auto=format&fit=crop&q=80",
    description: "Found lying near the Royal Enfield parking section. Submitted to Gate 3 Security Guard Mr. Yadav.",
    status: "Resolved"
  }
];

export const initialPolls = [
  {
    id: "poll1",
    question: "Which genre or headliner would you most like to see at the Annual Fest Star Night?",
    createdBy: "Cultural Council",
    totalVotes: 482,
    hasVoted: false,
    userVote: null,
    votedUsers: {},
    options: [
      { id: "opt1", text: "Indie Pop & Acoustic Fusion", votes: 198 },
      { id: "opt2", text: "EDM & Electronic Bass", votes: 142 },
      { id: "opt3", text: "Bollywood Rock & Live Band", votes: 112 },
      { id: "opt4", text: "Standup Comedy Show", votes: 30 }
    ],
    expiresIn: "3 days left",
    tags: ["Fest", "Cultural", "StarNight"]
  },
  {
    id: "poll2",
    question: "Should the campus mess introduce a weekly Mexican/Continental Dinner counter on Fridays?",
    createdBy: "Hostel Student Welfare Board",
    totalVotes: 326,
    hasVoted: false,
    userVote: null,
    votedUsers: {},
    options: [
      { id: "opt1", text: "Yes! Definitely need variety (Tacos/Pasta)", votes: 245 },
      { id: "opt2", text: "No, stick to traditional North/South Indian specials", votes: 58 },
      { id: "opt3", text: "Alternate weekly between Continental & Regional Indian", votes: 23 }
    ],
    expiresIn: "5 days left",
    tags: ["Mess", "Hostel", "Food"]
  },
  {
    id: "poll3",
    question: "Preferred mode for Saturday extra-remedial lectures?",
    createdBy: "Academic Senate",
    totalVotes: 512,
    hasVoted: false,
    userVote: null,
    votedUsers: {},
    options: [
      { id: "opt1", text: "Fully Online / Recorded Video Lectures", votes: 410 },
      { id: "opt2", text: "Hybrid (Attend in-person or online)", votes: 82 },
      { id: "opt3", text: "Mandatory In-Person in Lecture Halls", votes: 20 }
    ],
    expiresIn: "1 day left",
    tags: ["Academics", "Classes", "Senate"]
  }
];

export const initialSuggestions = [
  {
    id: "sug1",
    title: "Install cold RO water purifiers on 3rd & 4th floors of CS Block",
    category: "Campus Infrastructure",
    author: "Anonymous Student",
    date: "August 20, 2026",
    content: "Currently students in upper lab floors have to walk down 3 flights of stairs just to fill water bottles during long 3-hour lab sessions. Installing 2 water dispensers will be a huge convenience.",
    upvotes: 148,
    upvotedBy: ["u1", "u2", "u3", "u4"],
    status: "In Progress",
    adminNote: "Estate office has approved procurement. Installation scheduled for next weekend."
  },
  {
    id: "sug2",
    title: "Extend cafeteria operational hours till 11:30 PM for study groups",
    category: "Cafeteria & Mess",
    author: "Anonymous Student",
    date: "August 18, 2026",
    content: "During hackathons and semester exam weeks, all food counters close by 8:30 PM, leaving students with no snack or coffee options while studying late in the library.",
    upvotes: 215,
    upvotedBy: ["u1", "u2"],
    status: "Under Review",
    adminNote: "Discussing with canteen contractors regarding vendor staffing and security approvals."
  },
  {
    id: "sug3",
    title: "Add dedicated 1000W charging power strips on Library 2nd Floor desks",
    category: "Library",
    author: "Anonymous Student",
    date: "August 12, 2026",
    content: "Laptops run out of battery during digital research and group project coding because only 4 wall sockets are available for 40 desks.",
    upvotes: 94,
    upvotedBy: ["u1"],
    status: "Implemented",
    adminNote: "Completed! 20 multi-plug power hubs installed across Reading Hall B on August 19."
  },
  {
    id: "sug4",
    title: "Provide covered two-wheeler parking sheds near Gate 2",
    category: "Transport & Parking",
    author: "Anonymous Student",
    date: "August 15, 2026",
    content: "During monsoon rains and extreme summer heat, bikes and scooters get damaged when parked in the open field near Gate 2.",
    upvotes: 82,
    upvotedBy: [],
    status: "Under Review",
    adminNote: "Submitted to Campus Infrastructure Development Committee for budget allocation."
  }
];

export const initialTravelRides = [
  {
    id: "tr1",
    type: "Offering Ride",
    driverName: "Aarav Sharma",
    driverAvatar: null,
    from: "Campus Main Gate (Hostel Circle)",
    to: "Botanical Garden Metro Station (Line 3)",
    date: "2026-08-25",
    time: "05:15 PM",
    vehicleType: "Car (Hyundai i20)",
    totalSeats: 3,
    availableSeats: 2,
    farePerPerson: "₹40 (Split Fuel)",
    contactPhone: "+91 98765 43210",
    passengers: ["Priya Patel"],
    notes: "AC on, smooth drive, luggage space available for small backpacks."
  },
  {
    id: "tr2",
    type: "Offering Ride",
    driverName: "Rohan Gupta",
    driverAvatar: null,
    from: "Campus Gate 1",
    to: "New Delhi Central Railway Station",
    date: "2026-08-28 (Friday)",
    time: "06:00 PM",
    vehicleType: "Shared Uber XL",
    totalSeats: 4,
    availableSeats: 3,
    farePerPerson: "₹150 approx (Equal Split)",
    contactPhone: "+91 97654 32109",
    passengers: [],
    notes: "Booking a cab for weekend home travel. Easy split via UPI."
  },
  {
    id: "tr3",
    type: "Looking for Ride",
    driverName: "Sneha Reddy",
    driverAvatar: null,
    from: "Sector 62 Noida / Indirapuram",
    to: "University Campus Academic Block",
    date: "Daily (Mon-Fri)",
    time: "08:15 AM",
    vehicleType: "Any (Car / Cab / Carpool)",
    totalSeats: 1,
    availableSeats: 1,
    farePerPerson: "Fuel Share",
    contactPhone: "+91 98321 65498",
    passengers: [],
    notes: "Looking for regular morning commuters along NH-24 / Expressway."
  }
];

export const initialQuickHelp = [
  {
    title: "Campus Security & Main Gate Control Room",
    phone: "+91 11 2789 2001",
    internalExt: "2001 / 2002",
    location: "Main Security Pavilion, Gate #1",
    hours: "24x7 Available",
    type: "Emergency"
  },
  {
    title: "University Medical Center & 24x7 Ambulance",
    phone: "+91 11 2789 2108",
    internalExt: "2108",
    location: "Health Center (Behind Hostel Block C)",
    hours: "24x7 Emergency / OPD 9 AM - 6 PM",
    type: "Medical"
  },
  {
    title: "Anti-Ragging Squad Helpline (Zero Tolerance)",
    phone: "1800-180-5522",
    internalExt: "2050",
    location: "Proctorial Board Office, Admin Block Room 102",
    hours: "24x7 Toll Free & Confidential",
    type: "Safety"
  },
  {
    title: "Women Grievance & Internal Complaints Committee",
    phone: "+91 11 2789 2033",
    internalExt: "2033",
    location: "Women Cell, Room 204, Student Activity Center",
    hours: "9:00 AM - 6:00 PM (Emergency 24x7)",
    type: "Safety"
  },
  {
    title: "Hostel Chief Warden Office",
    phone: "+91 11 2789 2200",
    internalExt: "2200",
    location: "Welfare Complex, Ground Floor",
    hours: "8:00 AM - 10:00 PM",
    type: "Hostel"
  },
  {
    title: "IT Computer Center & Campus Wi-Fi Helpdesk",
    phone: "+91 11 2789 2400",
    internalExt: "2400",
    location: "Central Computer Lab, 2nd Floor",
    hours: "9:00 AM - 8:00 PM",
    type: "IT Support"
  }
];

export const hostelNotices = [
  {
    id: "hn1",
    title: "Hostel Gate Timing & Night Biometric Attendance Rules",
    date: "August 21, 2026",
    priority: "High",
    hostelBlock: "All Hostels",
    category: "Rules & Gate",
    issuedById: "w1",
    issuedBy: "Chief Warden (Boys & Girls Hostels)",
    content: "All resident students must mark their biometric attendance in their respective block lobbies between 09:30 PM and 10:15 PM daily. Late entry past 10:00 PM requires approved digital gate pass from parent/guardian."
  },
  {
    id: "hn2",
    title: "Overhead Water Tank Cleaning & Maintenance in Block B",
    date: "August 20, 2026",
    priority: "Medium",
    hostelBlock: "Hostel Block B",
    category: "Maintenance",
    issuedById: "w1",
    issuedBy: "Dr. K. S. Rao",
    content: "Routine cleaning of solar geysers and overhead water reservoirs in Block B will take place this Saturday from 10:00 AM to 01:00 PM. Water supply will resume normally by 1:30 PM."
  },
  {
    id: "hn3",
    title: "Hostel Common Room Table Tennis & TV Room Upgraded",
    date: "August 18, 2026",
    priority: "Normal",
    hostelBlock: "Hostel Block A",
    category: "General",
    issuedById: "w1",
    issuedBy: "Dr. K. S. Rao",
    content: "New Stag Table Tennis tables, indoor carrom boards, and 65-inch 4K smart screens have been installed in Block A & B Common Rooms. Please maintain discipline and keep equipment tidy."
  }
];

export const weeklyMessMenu = {
  Monday: {
    breakfast: { time: "07:30 AM - 09:15 AM", items: "Poha with crunchy peanuts, Boiled Eggs / Banana, Tea / Coffee, Bread & Butter / Jam" },
    lunch: { time: "12:30 PM - 02:15 PM", items: "Rajma Masala, Steamed Basmati Rice, Seasonal Mix Veg, Fresh Curd, Roti, Garden Salad" },
    snacks: { time: "05:00 PM - 06:15 PM", items: "Crispy Veg Pakoras with Green Mint Chutney, Hot Adrak Chai" },
    dinner: { time: "07:45 PM - 09:30 PM", items: "Dal Tadka, Paneer Butter Masala (Special), Butter Roti, Jeera Rice, Gulab Jamun (1 pc)" }
  },
  Tuesday: {
    breakfast: { time: "07:30 AM - 09:15 AM", items: "Aloo Paratha with Fresh Butter & Curd, Pickles, Milk / Tea, Fruit Bowl" },
    lunch: { time: "12:30 PM - 02:15 PM", items: "Kadhi Pakora, Jeera Rice, Aloo Gobhi Dry, Phulka Rotis, Papad & Pickle" },
    snacks: { time: "05:00 PM - 06:15 PM", items: "White Sauce Pasta / Veg Sandwich, Tea / Coffee" },
    dinner: { time: "07:45 PM - 09:30 PM", items: "Dal Makhani, Matar Mushroom, Tawa Roti, Veg Pulao, Sevaiyan Kheer" }
  },
  Wednesday: {
    breakfast: { time: "07:30 AM - 09:15 AM", items: "Crispy Masala Dosa, Sambhar, Coconut Chutney, Boiled Eggs / Sprout Salad, Filter Coffee" },
    lunch: { time: "12:30 PM - 02:15 PM", items: "Chole Bhature / Chole Rice, Boondi Raita, Onion-Lemon Salad, Green Chutney" },
    snacks: { time: "05:00 PM - 06:15 PM", items: "Samosa (1 pc) with Sweet & Tangy Chutney, Masala Chai" },
    dinner: { time: "07:45 PM - 09:30 PM", items: "Chicken Curry (Non-Veg) / Shahi Paneer (Veg), Tawa Butter Roti, Steamed Rice, Ice Cream Cup" }
  },
  Thursday: {
    breakfast: { time: "07:30 AM - 09:15 AM", items: "Idli Sambhar & Vada, Tomato & Coconut Chutney, Tea / Milk, Seasonal Banana" },
    lunch: { time: "12:30 PM - 02:15 PM", items: "Dal Fry, Bhindi Do Pyaza, Steamed Rice, Plain Curd, Phulka Roti, Cucumber Salad" },
    snacks: { time: "05:00 PM - 06:15 PM", items: "Bhelpuri / Corn Chaat, Lemon Iced Tea / Chai" },
    dinner: { time: "07:45 PM - 09:30 PM", items: "Egg Curry / Malai Kofta, Dal Tadka, Jeera Rice, Tandoori Roti, Fruit Custard" }
  },
  Friday: {
    breakfast: { time: "07:30 AM - 09:15 AM", items: "Pav Bhaji (Spicy Veg Bhaji + Butter Toasted Pav), Milk / Tea, Boiled Eggs" },
    lunch: { time: "12:30 PM - 02:15 PM", items: "Lobia Curry, Baingan Bharta, Steamed Rice, Fresh Raita, Hot Rotis, Papad" },
    snacks: { time: "05:00 PM - 06:15 PM", items: "Maggi / Veg Chowmein, Hot Masala Tea" },
    dinner: { time: "07:45 PM - 09:30 PM", items: "Hyderabadi Veg Biryani / Chicken Biryani, Mirchi Ka Salan, Onion Raita, Rasgulla" }
  },
  Saturday: {
    breakfast: { time: "08:00 AM - 09:45 AM", items: "Poori with spicy Aloo Sabzi, Halwa, Tea / Coffee, Sprouted Moong" },
    lunch: { time: "12:30 PM - 02:30 PM", items: "Moong Dal Khichdi / Sambhar Rice, Aloo Capsicum, Curd, Fried Papad, Pickles" },
    snacks: { time: "05:00 PM - 06:15 PM", items: "Aloo Tikki Chaat with curd & chutneys, Chai" },
    dinner: { time: "08:00 PM - 09:45 PM", items: "Kashmiri Dum Aloo, Dal Panchmel, Phulka Roti, Fried Rice, Moong Dal Halwa" }
  },
  Sunday: {
    breakfast: { time: "08:00 AM - 10:00 AM", items: "Paneer & Onion Parathas, Mint Curd, Scrambled Eggs / Omelette, Hot Bournvita / Tea" },
    lunch: { time: "12:30 PM - 02:30 PM", items: "Special Sunday Feast: Paneer Makhani, Mix Veg, Pulao, Missi Roti, Dahi Vada, Sweet Lassi" },
    snacks: { time: "05:00 PM - 06:15 PM", items: "French Fries & Veg Nuggets with Garlic Mayo, Cold Coffee" },
    dinner: { time: "08:00 PM - 09:45 PM", items: "Butter Chicken / Kadhai Paneer, Dal Makhani, Garlic Naan / Tawa Roti, Jeera Pulao, Chocolate Brownie" }
  }
};

export const initialMedicalRequests = [
  {
    id: "med1",
    studentId: "u1",
    studentName: "Aarav Sharma",
    hostelBlock: "Block B",
    roomNumber: "304",
    urgency: "Moderate",
    type: "High Fever & Chills",
    symptoms: "Body temperature 101.4°F, sore throat, severe fatigue since yesterday night.",
    timestamp: "1 hour ago",
    status: "Medic Dispatched",
    handledBy: "Dr. Rekha (Campus Health Center)"
  },
  {
    id: "med2",
    studentId: "u3",
    studentName: "Rohan Gupta",
    hostelBlock: "Block A",
    roomNumber: "112",
    urgency: "Mild",
    type: "Sports Sprain First Aid",
    symptoms: "Right ankle swelling after cricket practice catch. Needs pain spray and crepe bandage.",
    timestamp: "3 hours ago",
    status: "Resolved",
    handledBy: "Warden Office First Aid Box"
  }
];

export const initialNotifications = [
  {
    id: "notif1",
    title: "Post Liked",
    message: "Priya Patel and 3 others liked your open-source roadmap post.",
    time: "25m ago",
    read: false,
    link: "/",
    icon: "Heart"
  },
  {
    id: "notif2",
    title: "New Comment on Your Post",
    message: "Rohan Gupta commented: 'Can mechanical 4th years audition too?'",
    time: "1h ago",
    read: false,
    link: "/",
    icon: "MessageSquare"
  },
  {
    id: "notif3",
    title: "Important Exam Notice",
    message: "Office of the Controller of Examinations released Mid-Term schedules.",
    time: "3h ago",
    read: false,
    link: "/announcements",
    icon: "Bell"
  },
  {
    id: "notif4",
    title: "Carpool Request Accepted",
    message: "Aarav Sharma accepted your seat request for Botanical Garden Metro.",
    time: "5h ago",
    read: true,
    link: "/travel",
    icon: "Car"
  },
  {
    id: "notif5",
    title: "Hostel Gate Timing Reminder",
    message: "Biometric attendance window opens at 09:30 PM.",
    time: "1d ago",
    read: true,
    link: "/hostel",
    icon: "ShieldAlert"
  }
];

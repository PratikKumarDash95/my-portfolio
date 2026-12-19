export const defaultProjects = [
  {
    title: 'AI Health Diagnoser',
    category: 'AI / ML',
    description:
      'AI-powered diagnostic assistant combining medical image analysis with NLP symptom screening behind a fast React interface.',
    highlights: [
      'Medical image classification pipeline using TensorFlow',
      'Symptom intake & NLP triage via FastAPI REST endpoints',
      'Responsive dashboard built for rapid review',
    ],
    tech: ['TensorFlow', 'NLP', 'React', 'FastAPI'],
    repoUrl: 'https://github.com/your-ai-health',
    liveUrl: '',
    featured: true,
    order: 1,
  },
  {
    title: 'IoT Smart Attendance',
    category: 'IoT',
    description:
      'RFID-based smart attendance system with real-time cloud logging, automated tracking, and structured Excel export.',
    highlights: [
      'ESP32 + MFRC522 contactless card scanning hardware',
      'Real-time Firebase synchronization & live status feed',
      'One-click attendance sheet export for faculty',
    ],
    tech: ['ESP32', 'MFRC522', 'Firebase', 'C++'],
    repoUrl: 'https://github.com/your-iot-attendance',
    liveUrl: '',
    featured: true,
    order: 2,
  },
  {
    title: 'NeoFuturistic Smart Lock',
    category: 'IoT',
    description:
      'Connected smart lock and environmental monitoring rig delivering instant security and air-quality alert notifications.',
    highlights: [
      'MQ gas & environment sensors integrated with ESP32',
      'Remote lock control interface in React',
      'Instant SMS/alert dispatch powered by Twilio',
    ],
    tech: ['ESP32', 'MQ Sensors', 'React', 'Twilio'],
    repoUrl: 'https://github.com/your-smart-lock',
    liveUrl: '',
    featured: true,
    order: 3,
  },
];

export const defaultCertifications = [
  { title: 'Achievement Certificate 01', issuer: 'Competition & Workshop', image: '/cft1.png', category: 'Achievement', order: 1 },
  { title: 'Achievement Certificate 02', issuer: 'Competition & Workshop', image: '/cft2.png', category: 'Achievement', order: 2 },
  { title: 'AI-Thon', issuer: 'Hackathon', image: '/aithon.png', category: 'Hackathon', order: 3 },
  { title: 'Tri-Thon', issuer: 'Hackathon', image: '/trithon.png', category: 'Hackathon', order: 4 },
  { title: 'NxtWave', issuer: 'NxtWave CCBP', image: '/nxtwave.png', category: 'Training', order: 5 },
  { title: 'Cybersecurity Program', issuer: 'RF Cyber', image: '/rfcyber.png', category: 'Certification', order: 6 },
  { title: 'Data Science Program', issuer: 'RF Data', image: '/rfdata.png', category: 'Certification', order: 7 },
  { title: 'Recognition Badge', issuer: 'Event Participation', image: '/d3.jpg', category: 'Recognition', order: 8 },
];

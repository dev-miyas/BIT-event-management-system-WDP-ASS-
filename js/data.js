var DEPARTMENTS = [
  'Software Engineering',
  'Computer Science',
  'Electrical and Computer Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Hydraulic and Water Resources Engineering',
  'Information Technology',
  'Biomedical Engineering',
  'Industrial Engineering'
];

var DEMO_ACCOUNTS = {
  student: { email: 'meron.tadesse@students.example.et', password: 'student123' },
  organizer: { email: 'dawit.alemu@example.et', password: 'organizer123' },
  admin: { email: 'admin@example.et', password: 'admin123' }
};

var ROLE_LABELS = {
  student: 'Student',
  organizer: 'Event Organizer',
  admin: 'Administrator'
};

var DASHBOARD_PAGES = {
  student: 'student-dashboard.html',
  organizer: 'organizer-dashboard.html',
  admin: 'admin-dashboard.html'
};

var FIRST_NAMES = [
  'Abel', 'Bethlehem', 'Biruk', 'Selam', 'Yared', 'Hiwot', 'Natnael', 'Mahlet', 'Kidus', 'Ruth',
  'Eyob', 'Liya', 'Henok', 'Tsion', 'Mikiyas', 'Saron', 'Fitsum', 'Hanna', 'Robel', 'Meklit',
  'Nahom', 'Feven', 'Dagim', 'Eden', 'Bereket', 'Rahel', 'Yonatan', 'Bezawit', 'Tewodros', 'Helen'
];

var FATHER_NAMES = [
  'Assefa', 'Tesfaye', 'Mekonnen', 'Girma', 'Haile', 'Ayele', 'Wondimu', 'Desta', 'Abebe', 'Mulugeta',
  'Tadesse', 'Kassa', 'Bekele', 'Yohannes', 'Getahun', 'Worku', 'Lemma', 'Fikre', 'Negash', 'Alemayehu'
];

function getTodayDate() {
  var d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function isoDay(offset) {
  var d = getTodayDate();
  d.setDate(d.getDate() + offset);
  var m = String(d.getMonth() + 1).padStart(2, '0');
  var day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

var TODAY_ISO = isoDay(0);

function makeStamp(offsetDays, hour) {
  var d = getTodayDate();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour === undefined ? 10 : hour, 15, 0, 0);
  return d.toISOString();
}

function makeRng(seed) {
  var s = seed;
  return function () {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function buildSeedData() {
  var users = [
    {
      id: 'u-meron',
      name: 'Meron Tadesse',
      email: DEMO_ACCOUNTS.student.email,
      password: DEMO_ACCOUNTS.student.password,
      role: 'student',
      studentId: 'BDU1402317',
      department: 'Software Engineering',
      phone: '+251 9XX XXX XXX',
      status: 'active',
      joined: makeStamp(-210)
    },
    {
      id: 'u-dawit',
      name: 'Dawit Alemu',
      email: DEMO_ACCOUNTS.organizer.email,
      password: DEMO_ACCOUNTS.organizer.password,
      role: 'organizer',
      department: 'Faculty of Computing',
      status: 'active',
      joined: makeStamp(-400)
    },
    {
      id: 'u-hana',
      name: 'Hana Getachew',
      email: 'hana.getachew@example.et',
      password: 'organizer123',
      role: 'organizer',
      department: 'BiT Student Union',
      status: 'active',
      joined: makeStamp(-380)
    },
    {
      id: 'u-samuel',
      name: 'Samuel Bekele',
      email: 'samuel.bekele@example.et',
      password: 'organizer123',
      role: 'organizer',
      department: 'Faculty of Civil and Water Resource Engineering',
      status: 'active',
      joined: makeStamp(-365)
    },
    {
      id: 'u-tigist',
      name: 'Tigist Worku',
      email: 'tigist.worku@example.et',
      password: 'organizer123',
      role: 'organizer',
      department: 'Faculty of Mechanical and Industrial Engineering',
      status: 'inactive',
      joined: makeStamp(-300)
    },
    {
      id: 'u-admin',
      name: 'Alemayehu Mengistu',
      email: DEMO_ACCOUNTS.admin.email,
      password: DEMO_ACCOUNTS.admin.password,
      role: 'admin',
      department: 'BiT Events Office',
      status: 'active',
      joined: makeStamp(-500)
    }
  ];

  var r = makeRng(7);
  var students = [];
  for (var i = 0; i < 58; i++) {
    var fn = FIRST_NAMES[i % FIRST_NAMES.length];
    var ln = FATHER_NAMES[(i * 7 + 3) % FATHER_NAMES.length];
    var year = 12 + (i % 4);
    var st = {
      id: 's-' + (i + 1),
      name: fn + ' ' + ln,
      email: fn.toLowerCase() + '.' + ln.toLowerCase() + (i > 29 ? i : '') + '@students.example.et',
      password: 'student123',
      role: 'student',
      studentId: 'BDU' + year + '0' + String(1000 + Math.floor(r() * 8999)),
      department: DEPARTMENTS[Math.floor(r() * DEPARTMENTS.length)],
      status: (i === 17 || i === 41) ? 'inactive' : 'active',
      joined: makeStamp(-30 - Math.floor(r() * 400))
    };
    students.push(st);
    users.push(st);
  }

  var events = [
    {
      id: 'bit-hackathon',
      title: 'BiT Hackathon: Smart Solutions for Ethiopia',
      description: 'A 48-hour team competition where students design and prototype software solutions for challenges in agriculture, health, transport and public services across Ethiopia. Teams of three to five will be mentored by faculty and industry practitioners, and finalists will present their prototypes to a judging panel on the final afternoon. Laptops are required; meals and workspace are provided throughout the event.',
      image: 'img/hackathon.jpg',
      date: isoDay(18),
      start: '08:30',
      end: '18:00',
      venue: 'BiT Main Hall, Poly Campus',
      organizerId: 'u-dawit',
      organizingBody: 'Faculty of Computing',
      capacity: 120,
      status: 'approved',
      submittedAt: makeStamp(-20),
      reviewedAt: makeStamp(-18)
    },
    {
      id: 'embedded-workshop',
      title: 'Hands-on Workshop: Embedded Systems with Arduino',
      description: 'An introductory, practical workshop covering microcontrollers, sensors and actuators. Participants will build and program a small environmental monitoring device using Arduino boards provided by the laboratory. No prior hardware experience is required, but basic programming knowledge is recommended. Seats are limited to the number of available lab stations.',
      image: 'img/workshop.jpg',
      date: isoDay(6),
      start: '14:00',
      end: '17:30',
      venue: 'Computer Lab 3, Faculty of Computing Building',
      organizerId: 'u-dawit',
      organizingBody: 'Faculty of Computing - Embedded Systems Club',
      capacity: 12,
      status: 'approved',
      submittedAt: makeStamp(-15),
      reviewedAt: makeStamp(-14)
    },
    {
      id: 'research-conference',
      title: 'Annual Research Conference on Water, Energy and Infrastructure',
      description: 'The annual gathering of researchers, postgraduate students and practitioners presenting recent work on water resources, renewable energy and sustainable infrastructure in the Blue Nile basin and beyond. The programme includes keynote addresses, parallel paper sessions and a poster exhibition. Undergraduate students are warmly encouraged to attend the sessions.',
      image: 'img/conference.jpg',
      date: isoDay(25),
      start: '09:00',
      end: '17:00',
      venue: 'BiT Conference Hall',
      organizerId: 'u-samuel',
      organizingBody: 'Faculty of Civil and Water Resource Engineering',
      capacity: 300,
      status: 'approved',
      submittedAt: makeStamp(-30),
      reviewedAt: makeStamp(-28)
    },
    {
      id: 'cultural-day',
      title: 'BiT Cultural Day Celebration',
      description: 'Celebrate the cultural diversity of our student community with traditional music, dance performances, clothing showcases and food from regions across Ethiopia. Student associations will host booths throughout the afternoon, followed by performances on the main stage. All members of the campus community are welcome.',
      image: 'img/cultural.jpg',
      date: isoDay(10),
      start: '13:00',
      end: '18:30',
      venue: 'Central Green, Poly Campus',
      organizerId: 'u-hana',
      organizingBody: 'BiT Student Union - Cultural Committee',
      status: 'approved',
      submittedAt: makeStamp(-12),
      reviewedAt: makeStamp(-11)
    },
    {
      id: 'football-final',
      title: 'Inter-Faculty Football Tournament Final',
      description: 'The final match of this semester\u2019s inter-faculty football tournament. Come and support your faculty as the two leading teams compete for the trophy. The award ceremony for players and the fair-play team will follow immediately after the match.',
      image: 'img/sports.jpg',
      date: isoDay(0),
      start: '15:30',
      end: '17:30',
      venue: 'Poly Campus Football Field',
      organizerId: 'u-hana',
      organizingBody: 'BiT Student Union - Sports Committee',
      status: 'approved',
      submittedAt: makeStamp(-16),
      reviewedAt: makeStamp(-15)
    },
    {
      id: 'cloud-lecture',
      title: 'Guest Lecture: Cloud Computing in East Africa',
      description: 'A guest lecture on how cloud infrastructure is shaping software development and public services in the region, followed by an open question-and-answer session with students. Recommended for students in computing and information technology programmes.',
      image: 'img/seminar.jpg',
      date: isoDay(0),
      start: '10:00',
      end: '12:00',
      venue: 'Lecture Hall 201, Faculty of Computing Building',
      organizerId: 'u-dawit',
      organizingBody: 'Faculty of Computing',
      capacity: 80,
      status: 'approved',
      submittedAt: makeStamp(-10),
      reviewedAt: makeStamp(-9)
    },
    {
      id: 'hydraulics-seminar',
      title: 'Seminar: Hydraulic Modelling of the Blue Nile Basin',
      description: 'A research seminar presenting recent hydraulic and hydrological modelling of the Upper Blue Nile, including discussion of data collection methods and implications for water resource planning around Lake Tana.',
      image: 'img/seminar.jpg',
      date: isoDay(-14),
      start: '14:00',
      end: '16:00',
      venue: 'Seminar Room 2, Civil Engineering Building',
      organizerId: 'u-samuel',
      organizingBody: 'Faculty of Civil and Water Resource Engineering',
      capacity: 60,
      status: 'approved',
      submittedAt: makeStamp(-35),
      reviewedAt: makeStamp(-33)
    },
    {
      id: 'programming-contest',
      title: 'Collegiate Programming Contest: Qualifying Round',
      description: 'The institute qualifying round for the collegiate programming contest. Teams of three solved algorithmic problems over five hours. The top teams were selected to represent the institute at the national round.',
      image: 'img/hackathon.jpg',
      date: isoDay(-20),
      start: '09:00',
      end: '14:00',
      venue: 'Computer Lab 1 and 2, Faculty of Computing Building',
      organizerId: 'u-dawit',
      organizingBody: 'Faculty of Computing - Competitive Programming Club',
      capacity: 90,
      status: 'approved',
      submittedAt: makeStamp(-45),
      reviewedAt: makeStamp(-43)
    },
    {
      id: 'graduation',
      title: 'BiT Graduation Ceremony',
      description: 'The institute graduation ceremony recognising graduating students from all faculties. Graduates, families and invited guests gathered to celebrate the academic achievements of the graduating class.',
      image: 'img/graduation.jpg',
      date: isoDay(-62),
      start: '08:00',
      end: '13:00',
      venue: 'Bahir Dar University Main Hall',
      organizerId: 'u-samuel',
      organizingBody: 'BiT Office of the Registrar',
      status: 'approved',
      submittedAt: makeStamp(-95),
      reviewedAt: makeStamp(-92)
    },
    {
      id: 'ai-bootcamp',
      title: 'Machine Learning Bootcamp for Beginners',
      description: 'A three-session introductory bootcamp covering data preparation, classical machine learning models and model evaluation using Python. Participants will complete a small project using an open agricultural dataset.',
      image: 'img/workshop.jpg',
      date: isoDay(30),
      start: '09:00',
      end: '16:00',
      venue: 'Computer Lab 3, Faculty of Computing Building',
      organizerId: 'u-dawit',
      organizingBody: 'Faculty of Computing - AI Students Club',
      capacity: 40,
      status: 'pending',
      submittedAt: makeStamp(-1, 15)
    },
    {
      id: 'music-night',
      title: 'Ethiopian Music Night',
      description: 'An evening of traditional and modern Ethiopian music performed by student bands and the BiT music club, with krar and masinko performances and a closing ensemble.',
      image: 'img/cultural.jpg',
      date: isoDay(21),
      start: '18:00',
      end: '21:00',
      venue: 'BiT Main Hall, Poly Campus',
      organizerId: 'u-hana',
      organizingBody: 'BiT Student Union - Music Club',
      capacity: 250,
      status: 'pending',
      submittedAt: makeStamp(-2, 11)
    },
    {
      id: 'bridge-competition',
      title: 'Student Bridge Design Competition',
      description: 'Teams of civil engineering students design, build and load-test model bridges made from standard materials. Entries will be judged on load capacity, efficiency and design presentation.',
      image: 'img/conference.jpg',
      date: isoDay(35),
      start: '10:00',
      end: '15:00',
      venue: 'Structures Laboratory, Civil Engineering Building',
      organizerId: 'u-samuel',
      organizingBody: 'Civil Engineering Students Association',
      capacity: 60,
      status: 'pending',
      submittedAt: makeStamp(-3, 9)
    },
    {
      id: 'gaming-night',
      title: 'Overnight Gaming Tournament',
      description: 'An overnight e-sports tournament in the computer laboratories for students across all faculties.',
      image: 'img/hackathon.jpg',
      date: isoDay(14),
      start: '20:00',
      end: '23:30',
      venue: 'Computer Lab 1, Faculty of Computing Building',
      organizerId: 'u-dawit',
      organizingBody: 'Faculty of Computing - Gaming Club',
      capacity: 64,
      status: 'rejected',
      submittedAt: makeStamp(-8),
      reviewedAt: makeStamp(-6),
      reviewNote: 'Computer laboratories cannot be booked for overnight use. Please resubmit with daytime hours or an alternative venue.'
    }
  ];

  var registrations = [];
  var regN = 0;

  function addReg(eventId, studentId, daysAgo, attendance, cancelled) {
    regN++;
    var item = {
      id: 'r-' + regN,
      eventId: eventId,
      studentId: studentId,
      registeredAt: makeStamp(-daysAgo, 9 + (regN % 8)),
      cancelled: Boolean(cancelled)
    };
    if (cancelled) {
      item.cancelledAt = makeStamp(-1);
    }
    if (attendance) {
      item.attendance = attendance;
    }
    registrations.push(item);
  }

  addReg('bit-hackathon', 'u-meron', 4);
  addReg('research-conference', 'u-meron', 3);
  addReg('cloud-lecture', 'u-meron', 6);
  addReg('cultural-day', 'u-meron', 5, null, true);
  addReg('programming-contest', 'u-meron', 26, 'present');
  addReg('hydraulics-seminar', 'u-meron', 18, 'absent');

  var counts = {
    'bit-hackathon': 41,
    'embedded-workshop': 12,
    'research-conference': 36,
    'cultural-day': 28,
    'football-final': 22,
    'cloud-lecture': 33,
    'hydraulics-seminar': 24,
    'programming-contest': 30,
    graduation: 50
  };

  var rr = makeRng(42);
  var keys = Object.keys(counts);
  for (var ei = 0; ei < keys.length; ei++) {
    var eventId = keys[ei];
    var count = counts[eventId];
    var ev = null;
    for (var j = 0; j < events.length; j++) {
      if (events[j].id === eventId) {
        ev = events[j];
        break;
      }
    }
    var past = ev.date < TODAY_ISO;
    for (var k = 0; k < count; k++) {
      var s = students[(k * 5 + ei * 3) % students.length];
      var exists = false;
      for (var m = 0; m < registrations.length; m++) {
        if (registrations[m].eventId === eventId && registrations[m].studentId === s.id) {
          exists = true;
          break;
        }
      }
      if (exists) continue;
      addReg(eventId, s.id, 2 + Math.floor(rr() * 12), past ? (rr() < 0.86 ? 'present' : 'absent') : null);
    }
  }

  var wsRegs = registrations.filter(function (x) {
    return x.eventId === 'embedded-workshop';
  });
  for (var w = 12; w < wsRegs.length; w++) {
    wsRegs[w].cancelled = true;
  }

  return {
    users: users,
    events: events,
    registrations: registrations
  };
}

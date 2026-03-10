const bcrypt = require('bcryptjs');
const db = require('./database');

console.log('🌱 Seeding ResConnect database...');

// Clear existing data
db.exec(`
  DELETE FROM notifications;
  DELETE FROM bookings;
  DELETE FROM surveys;
  DELETE FROM evaluations;
  DELETE FROM roommate_agreements;
  DELETE FROM programs;
  DELETE FROM residents;
  DELETE FROM halls;
  DELETE FROM users;
`);

// Seed users
const passwordHash = bcrypt.hashSync('password123', 10);
const insertUser = db.prepare(`
  INSERT INTO users (username, email, password_hash, full_name, role, community, neighborhood)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

insertUser.run('jjahn', 'john.jahn@university.edu', passwordHash, 'John Jahn', 'ra', 'Lower Quad', 'North Campus');
insertUser.run('smorris', 'sarah.morris@university.edu', passwordHash, 'Sarah Morris', 'ra', 'Connor Community', 'North Campus');
insertUser.run('admin', 'admin@university.edu', passwordHash, 'Admin User', 'admin', null, null);

// Seed halls
const insertHall = db.prepare(`
  INSERT INTO halls (name, community, neighborhood, total_rooms)
  VALUES (?, ?, ?, ?)
`);

const halls = [
    ['Cobb Hall', 'Cobb Community', 'North Campus', 171],
    ['Alexander Hall', 'Connor Community', 'North Campus', 40],
    ['Connor Hall', 'Connor Community', 'North Campus', 78],
    ['Joyner Hall', 'Connor Community', 'North Campus', 66],
    ['Winston Hall', 'Connor Community', 'North Campus', 81],
    ['Alderman Hall', 'Kenan Community', 'North Campus', 41],
    ['Kenan Hall', 'Kenan Community', 'North Campus', 62],
    ['McIver Hall', 'Kenan Community', 'North Campus', 40],
    ['Old East Hall', 'Kenan Community', 'North Campus', 21],
    ['Old West Hall', 'Kenan Community', 'North Campus', 19],
    ['Spencer Hall', 'Kenan Community', 'North Campus', 4],
    ['Mangum Hall', 'Lower Quad', 'South Campus', 55],
    ['Aycock Hall', 'Lower Quad', 'South Campus', 48],
    ['Graham Hall', 'Lower Quad', 'South Campus', 42],
    ['Ehaus Hall', 'Ehringhaus Community', 'South Campus', 200],
    ['Craige Hall', 'Craige Community', 'South Campus', 150],
    ['Hinton James Hall', 'Hinton James Community', 'South Campus', 300],
];

halls.forEach(h => insertHall.run(...h));

// Seed residents
const insertResident = db.prepare(`
  INSERT INTO residents (name, email, room_number, hall, community, neighborhood, phone, move_in_date, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const residents = [
    ['Alex Johnson', 'alex.j@university.edu', '101A', 'Cobb Hall', 'Cobb Community', 'North Campus', '555-0101', '2025-08-15', 'active'],
    ['Maria Garcia', 'maria.g@university.edu', '101B', 'Cobb Hall', 'Cobb Community', 'North Campus', '555-0102', '2025-08-15', 'active'],
    ['James Williams', 'james.w@university.edu', '202A', 'Connor Hall', 'Connor Community', 'North Campus', '555-0103', '2025-08-15', 'active'],
    ['Emily Davis', 'emily.d@university.edu', '202B', 'Connor Hall', 'Connor Community', 'North Campus', '555-0104', '2025-08-15', 'active'],
    ['Michael Brown', 'michael.b@university.edu', '305', 'Alexander Hall', 'Connor Community', 'North Campus', '555-0105', '2025-08-15', 'active'],
    ['Sarah Wilson', 'sarah.w@university.edu', '110', 'Joyner Hall', 'Connor Community', 'North Campus', '555-0106', '2025-08-15', 'active'],
    ['David Lee', 'david.l@university.edu', '415', 'Winston Hall', 'Connor Community', 'North Campus', '555-0107', '2025-08-15', 'active'],
    ['Jennifer Chen', 'jennifer.c@university.edu', '220', 'Kenan Hall', 'Kenan Community', 'North Campus', '555-0108', '2025-08-15', 'active'],
    ['Robert Taylor', 'robert.t@university.edu', '330', 'Alderman Hall', 'Kenan Community', 'North Campus', '555-0109', '2025-08-15', 'active'],
    ['Amanda Martinez', 'amanda.m@university.edu', '115', 'McIver Hall', 'Kenan Community', 'North Campus', '555-0110', '2025-08-15', 'active'],
    ['Christopher Anderson', 'chris.a@university.edu', '205', 'Old East Hall', 'Kenan Community', 'North Campus', '555-0111', '2025-08-15', 'active'],
    ['Jessica Thomas', 'jessica.t@university.edu', '103', 'Old West Hall', 'Kenan Community', 'North Campus', '555-0112', '2025-08-15', 'active'],
    ['Daniel Jackson', 'daniel.j@university.edu', '401', 'Mangum Hall', 'Lower Quad', 'South Campus', '555-0113', '2025-08-15', 'active'],
    ['Ashley White', 'ashley.w@university.edu', '302', 'Aycock Hall', 'Lower Quad', 'South Campus', '555-0114', '2025-08-15', 'active'],
    ['Matthew Harris', 'matt.h@university.edu', '108', 'Graham Hall', 'Lower Quad', 'South Campus', '555-0115', '2025-08-15', 'active'],
];

residents.forEach(r => insertResident.run(...r));

// Seed programs
const insertProgram = db.prepare(`
  INSERT INTO programs (user_id, type, programming_type, name, date, time_start, time_end, community, status, budget, description)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const programs = [
    [1, 'CPP', 'RA - Active Program', 'Movie and Pizza Night', '2026-02-20', '05:45 PM', '07:45 PM', 'Lower Quad', 'scheduled', 75.00, 'Community movie screening with pizza and drinks.'],
    [1, 'CPP', 'RA - Consistent Connection', 'Movie and Pizza Night', '2026-02-27', '05:45 PM', '07:45 PM', 'Lower Quad', 'scheduled', 50.00, 'Weekly movie night for consistent engagement.'],
    [2, 'CPP', 'RA - Active Program', 'Study Break Snacks', '2026-03-05', '08:00 PM', '09:30 PM', 'Connor Community', 'scheduled', 40.00, 'Midterm study break with snacks.'],
    [2, 'CPP', 'RA - Passive Program', 'Door Dec Competition', '2026-03-10', '12:00 PM', '11:59 PM', 'Connor Community', 'proposed', 20.00, 'Door decoration competition for spirit week.'],
    [1, 'CPP', 'RA - Active Program', 'Game Tournament', '2026-03-15', '06:00 PM', '09:00 PM', 'Lower Quad', 'scheduled', 100.00, 'Multi-game tournament in the community room.'],
    [1, 'CPP', 'RA - Community Service', 'Campus Cleanup Day', '2026-04-01', '10:00 AM', '01:00 PM', 'Lower Quad', 'proposed', 30.00, 'Community service event for Earth Month.'],
    [2, 'CPP', 'RA - Active Program', 'Karaoke Night', '2026-03-20', '07:00 PM', '10:00 PM', 'Connor Community', 'scheduled', 60.00, 'Karaoke night open to all residents.'],
];

programs.forEach(p => insertProgram.run(...p));

// Seed roommate agreements with realistic status distribution
const insertAgreement = db.prepare(`
  INSERT INTO roommate_agreements (room_number, hall, community, neighborhood, resident1_name, resident2_name, status)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const agreementStatuses = ['not_started', 'saved', 'submitted'];
const agreementData = [
    // Cobb Hall - 171 rooms, let's add some sample
    ['101A', 'Cobb Hall', 'Cobb Community', 'North Campus', 'Alex Johnson', 'Maria Garcia', 'submitted'],
    ['102', 'Cobb Hall', 'Cobb Community', 'North Campus', 'Tom Baker', 'Bill Young', 'submitted'],
    ['103', 'Cobb Hall', 'Cobb Community', 'North Campus', 'Chris Evans', 'Mark Hall', 'not_started'],
    ['104', 'Cobb Hall', 'Cobb Community', 'North Campus', 'Luke King', 'Sam Wright', 'submitted'],
    // Connor Community halls
    ['201', 'Alexander Hall', 'Connor Community', 'North Campus', 'Amy Foster', 'Beth Green', 'submitted'],
    ['202', 'Alexander Hall', 'Connor Community', 'North Campus', 'Cara Hill', 'Dawn Irwin', 'not_started'],
    ['203', 'Alexander Hall', 'Connor Community', 'North Campus', 'Elle James', 'Faye Knight', 'saved'],
    ['301', 'Connor Hall', 'Connor Community', 'North Campus', 'James Williams', 'Emily Davis', 'submitted'],
    ['302', 'Connor Hall', 'Connor Community', 'North Campus', 'Ian Lopez', 'Joe Martin', 'submitted'],
    ['303', 'Connor Hall', 'Connor Community', 'North Campus', 'Ken Nguyen', 'Leo Ortiz', 'not_started'],
    ['110', 'Joyner Hall', 'Connor Community', 'North Campus', 'Sarah Wilson', 'Mary Pike', 'submitted'],
    ['111', 'Joyner Hall', 'Connor Community', 'North Campus', 'Nora Quinn', 'Olive Reed', 'not_started'],
    ['415', 'Winston Hall', 'Connor Community', 'North Campus', 'David Lee', 'Pat Stone', 'submitted'],
    ['416', 'Winston Hall', 'Connor Community', 'North Campus', 'Quinn Taylor', 'Rose Underwood', 'saved'],
    // Kenan Community
    ['220', 'Kenan Hall', 'Kenan Community', 'North Campus', 'Jennifer Chen', 'Vera Walsh', 'submitted'],
    ['330', 'Alderman Hall', 'Kenan Community', 'North Campus', 'Robert Taylor', 'Will Xavier', 'not_started'],
    ['115', 'McIver Hall', 'Kenan Community', 'North Campus', 'Amanda Martinez', 'Yara Zane', 'submitted'],
    ['205', 'Old East Hall', 'Kenan Community', 'North Campus', 'Christopher Anderson', 'Adam Bell', 'submitted'],
    ['103', 'Old West Hall', 'Kenan Community', 'North Campus', 'Jessica Thomas', 'Clara Dunn', 'saved'],
];

agreementData.forEach(a => insertAgreement.run(...a));

// Seed evaluations
const insertEval = db.prepare(`
  INSERT INTO evaluations (user_id, type, title, due_date, status, content, rating)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const evals = [
    [1, 'self', 'Mid-Semester Self Evaluation', '2026-03-01', 'pending', null, null],
    [1, 'weekly', 'Week 5 Report', '2026-02-14', 'submitted', 'Completed floor meetings and handled noise complaint on 2nd floor. Organized pizza night with 22 attendees.', 4],
    [1, 'weekly', 'Week 6 Report', '2026-02-21', 'pending', null, null],
    [2, 'self', 'Mid-Semester Self Evaluation', '2026-03-01', 'pending', null, null],
    [2, 'weekly', 'Week 5 Report', '2026-02-14', 'submitted', 'Hosted door dec competition planning meeting. Resolved roommate mediation in Room 302.', 5],
    [1, 'supervisor', 'Monthly Check-In - February', '2026-02-28', 'pending', null, null],
];

evals.forEach(e => insertEval.run(...e));

// Seed bookings
const insertBooking = db.prepare(`
  INSERT INTO bookings (user_id, facility, date, time_start, time_end, status, notes)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const bookings = [
    [1, 'Community Room A', '2026-02-20', '05:00 PM', '08:00 PM', 'confirmed', 'Movie and pizza night setup'],
    [1, 'Game Room', '2026-03-15', '05:30 PM', '09:30 PM', 'confirmed', 'Game tournament'],
    [2, 'Study Lounge B', '2026-03-05', '07:30 PM', '10:00 PM', 'confirmed', 'Study break event'],
    [2, 'Community Room A', '2026-03-20', '06:30 PM', '10:30 PM', 'pending', 'Karaoke night - need AV system'],
    [1, 'Courtyard', '2026-04-01', '09:30 AM', '01:30 PM', 'pending', 'Campus cleanup staging area'],
];

bookings.forEach(b => insertBooking.run(...b));

// Seed surveys
const insertSurvey = db.prepare(`
  INSERT INTO surveys (user_id, title, description, target_hall, questions, responses_count, status)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const surveys = [
    [1, 'Room Satisfaction Survey', 'Rate your experience with room conditions and amenities.', 'Cobb Hall',
        JSON.stringify([
            { question: 'Rate room cleanliness (1-5)', type: 'rating' },
            { question: 'Rate room temperature comfort (1-5)', type: 'rating' },
            { question: 'Any maintenance issues?', type: 'text' },
        ]), 42, 'active'],
    [1, 'Programming Preference Survey', 'Help us plan better events!', 'All',
        JSON.stringify([
            { question: 'Preferred event day', type: 'choice', options: ['Monday', 'Wednesday', 'Friday', 'Saturday'] },
            { question: 'Favorite event type', type: 'choice', options: ['Movie Night', 'Game Night', 'Study Break', 'Sports'] },
            { question: 'Suggestions for new programs?', type: 'text' },
        ]), 67, 'active'],
    [2, 'Move-in Experience Survey', 'Share your move-in day experience.', 'Connor Hall',
        JSON.stringify([
            { question: 'Rate overall move-in experience (1-5)', type: 'rating' },
            { question: 'Was staff helpful?', type: 'choice', options: ['Very helpful', 'Helpful', 'Neutral', 'Unhelpful'] },
        ]), 31, 'closed'],
];

surveys.forEach(s => insertSurvey.run(...s));

// Seed notifications
const insertNotification = db.prepare(`
  INSERT INTO notifications (user_id, message, type, is_read)
  VALUES (?, ?, ?, ?)
`);

const notifications = [
    [1, 'Your program "Movie and Pizza Night" has been approved.', 'success', 0],
    [1, 'Roommate agreement for Room 103 in Cobb Hall is past due.', 'warning', 0],
    [1, 'New survey response received for "Room Satisfaction Survey".', 'info', 1],
    [1, 'Week 6 Report is due on 02/21/2026.', 'reminder', 0],
    [1, 'Facility booking confirmed: Community Room A on 02/20.', 'success', 1],
    [2, 'Your program "Door Dec Competition" needs revision.', 'warning', 0],
    [2, 'New roommate mediation request for Room 416.', 'info', 0],
];

notifications.forEach(n => insertNotification.run(...n));

console.log('✅ Database seeded successfully!');
console.log('   Users: 3 (jjahn, smorris, admin)');
console.log('   Halls: ' + halls.length);
console.log('   Residents: ' + residents.length);
console.log('   Programs: ' + programs.length);
console.log('   Roommate Agreements: ' + agreementData.length);
console.log('   Evaluations: ' + evals.length);
console.log('   Bookings: ' + bookings.length);
console.log('   Surveys: ' + surveys.length);
console.log('   Notifications: ' + notifications.length);
console.log('\n🔑 Login credentials:');
console.log('   Username: jjahn | Password: password123');
console.log('   Username: smorris | Password: password123');
console.log('   Username: admin | Password: password123');

process.exit(0);

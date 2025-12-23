import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seed...');

    // Hash password for all users
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create Admin User
    const admin = await prisma.user.upsert({
        where: { email: 'admin@lms.com' },
        update: {},
        create: {
            name: 'Admin User',
            email: 'admin@lms.com',
            password_hash: hashedPassword,
            role: 'ADMIN',
        },
    });
    console.log('✅ Created admin user:', admin.email);

    // Create Instructor Users
    const instructor1 = await prisma.user.upsert({
        where: { email: 'sarah@lms.com' },
        update: {},
        create: {
            name: 'Sarah Smith',
            email: 'sarah@lms.com',
            password_hash: hashedPassword,
            role: 'INSTRUCTOR',
        },
    });

    const instructor2 = await prisma.user.upsert({
        where: { email: 'john@lms.com' },
        update: {},
        create: {
            name: 'John Doe',
            email: 'john@lms.com',
            password_hash: hashedPassword,
            role: 'INSTRUCTOR',
        },
    });
    console.log('✅ Created instructors');

    // Create Student Users
    const student1 = await prisma.user.upsert({
        where: { email: 'alex@lms.com' },
        update: {},
        create: {
            name: 'Alex Johnson',
            email: 'alex@lms.com',
            password_hash: hashedPassword,
            role: 'STUDENT',
        },
    });

    const student2 = await prisma.user.upsert({
        where: { email: 'maria@lms.com' },
        update: {},
        create: {
            name: 'Maria Garcia',
            email: 'maria@lms.com',
            password_hash: hashedPassword,
            role: 'STUDENT',
        },
    });
    console.log('✅ Created students');

    // Create Sample Course 1: React Fundamentals
    const reactCourse = await prisma.course.create({
        data: {
            title: 'Advanced React Patterns & Performance',
            description:
                'Master modern React with advanced hooks, context API, and performance optimization techniques. Build scalable applications with confidence.',
            category: 'Development',
            status: 'PUBLISHED',
            instructor_id: instructor1.id,
            modules: {
                create: [
                    {
                        title: 'Introduction & Prerequisites',
                        order: 1,
                        lessons: {
                            create: [
                                {
                                    title: 'Welcome to the Course',
                                    content_type: 'VIDEO',
                                    content_value: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                                    order: 1,
                                },
                                {
                                    title: 'Setting up the Environment',
                                    content_type: 'TEXT',
                                    content_value:
                                        '# Setting Up Your Development Environment\n\nIn this lesson, we will set up everything you need to start building React applications.\n\n## Prerequisites\n- Node.js 18+\n- VS Code or your favorite editor\n- Basic JavaScript knowledge',
                                    order: 2,
                                },
                                {
                                    title: 'Course Resources',
                                    content_type: 'FILE',
                                    content_value: '/downloads/react-course-resources.pdf',
                                    order: 3,
                                },
                            ],
                        },
                    },
                    {
                        title: 'React Hooks Deep Dive',
                        order: 2,
                        lessons: {
                            create: [
                                {
                                    title: 'Understanding useState',
                                    content_type: 'VIDEO',
                                    content_value: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                                    order: 1,
                                },
                                {
                                    title: 'useEffect and Side Effects',
                                    content_type: 'VIDEO',
                                    content_value: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                                    order: 2,
                                },
                            ],
                        },
                    },
                ],
            },
        },
        include: {
            modules: {
                include: {
                    lessons: true,
                },
            },
        },
    });
    console.log('✅ Created React course with modules and lessons');

    // Create Quiz for first lesson
    const firstLesson = reactCourse.modules[0].lessons[0];
    const quiz = await prisma.quiz.create({
        data: {
            lesson_id: firstLesson.id,
            title: 'Introduction Quiz',
            time_limit: 10,
            total_score: 20,
            questions: {
                create: [
                    {
                        type: 'MCQ',
                        question_text: 'What is React?',
                        options: JSON.stringify([
                            'A JavaScript library for building user interfaces',
                            'A database',
                            'A CSS framework',
                            'A backend framework',
                        ]),
                        correct_answer: '0',
                        points: 10,
                        order: 1,
                    },
                    {
                        type: 'MCQ',
                        question_text: 'Which hook is used for state management?',
                        options: JSON.stringify(['useEffect', 'useState', 'useContext', 'useReducer']),
                        correct_answer: '1',
                        points: 10,
                        order: 2,
                    },
                ],
            },
        },
    });
    console.log('✅ Created quiz with questions');

    // Create Assignment
    const secondLesson = reactCourse.modules[0].lessons[1];
    const assignment = await prisma.assignment.create({
        data: {
            lesson_id: secondLesson.id,
            title: 'Setup Your React Project',
            description:
                'Create a new React project using Vite and submit a screenshot of your running application.',
            due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            max_score: 100,
        },
    });
    console.log('✅ Created assignment');

    // Create Sample Course 2: UI/UX Design
    const uxCourse = await prisma.course.create({
        data: {
            title: 'UI/UX Design Masterclass 2024',
            description:
                'Learn the fundamentals of user interface and user experience design. Create beautiful and functional designs.',
            category: 'Design',
            status: 'PUBLISHED',
            instructor_id: instructor2.id,
            modules: {
                create: [
                    {
                        title: 'Design Fundamentals',
                        order: 1,
                        lessons: {
                            create: [
                                {
                                    title: 'Introduction to UI/UX',
                                    content_type: 'VIDEO',
                                    content_value: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                                    order: 1,
                                },
                                {
                                    title: 'Design Principles',
                                    content_type: 'TEXT',
                                    content_value:
                                        '# Core Design Principles\n\n1. **Contrast**: Make important elements stand out\n2. **Repetition**: Create consistency\n3. **Alignment**: Create visual connections\n4. **Proximity**: Group related items',
                                    order: 2,
                                },
                            ],
                        },
                    },
                ],
            },
        },
    });
    console.log('✅ Created UX course');

    // Create Draft Course
    const draftCourse = await prisma.course.create({
        data: {
            title: 'Python for Data Science',
            description: 'Learn Python programming for data analysis and machine learning.',
            category: 'Data Science',
            status: 'DRAFT',
            instructor_id: instructor1.id,
        },
    });
    console.log('✅ Created draft course');

    // Enroll students in courses
    await prisma.enrollment.create({
        data: {
            user_id: student1.id,
            course_id: reactCourse.id,
            progress_percent: 33,
        },
    });

    await prisma.enrollment.create({
        data: {
            user_id: student1.id,
            course_id: uxCourse.id,
            progress_percent: 0,
        },
    });

    await prisma.enrollment.create({
        data: {
            user_id: student2.id,
            course_id: reactCourse.id,
            progress_percent: 0,
        },
    });
    console.log('✅ Created enrollments');

    // Mark some lessons as complete for student1
    await prisma.progress.create({
        data: {
            user_id: student1.id,
            lesson_id: firstLesson.id,
        },
    });
    console.log('✅ Created progress records');

    console.log('🎉 Database seeded successfully!');
    console.log('\n📝 Login credentials:');
    console.log('Admin: admin@lms.com / password123');
    console.log('Instructor: sarah@lms.com / password123');
    console.log('Student: alex@lms.com / password123');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

import { z } from 'zod';

// Auth validation schemas
export const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    role: z.enum(['INSTRUCTOR', 'STUDENT']).optional().default('STUDENT'),
});

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

// Course validation schemas
export const createCourseSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    category: z.string().optional(),
    thumbnail: z.string().url().optional(),
});

export const updateCourseSchema = createCourseSchema.partial();

// Module validation schemas
export const createModuleSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    order: z.number().int().positive(),
});

// Lesson validation schemas
export const createLessonSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    content_type: z.enum(['VIDEO', 'TEXT', 'FILE']),
    content_value: z.string().min(1, 'Content is required'),
    order: z.number().int().positive(),
});

// Quiz validation schemas
export const createQuizSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    time_limit: z.number().int().positive().optional(),
    total_score: z.number().int().positive().default(100),
});

export const submitQuizSchema = z.object({
    answers: z.record(z.string()), // { questionId: answer }
});

// Assignment validation schemas
export const createAssignmentSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    due_date: z.string().datetime().optional(),
    max_score: z.number().int().positive().default(100),
});

export const submitAssignmentSchema = z.object({
    text: z.string().optional(),
    fileUrl: z.string().url().optional(),
});

// Grading validation schema
export const gradeSubmissionSchema = z.object({
    score: z.number().int().min(0).max(100),
    feedback: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type CreateModuleInput = z.infer<typeof createModuleSchema>;
export type CreateLessonInput = z.infer<typeof createLessonSchema>;
export type CreateQuizInput = z.infer<typeof createQuizSchema>;
export type SubmitQuizInput = z.infer<typeof submitQuizSchema>;
export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
export type SubmitAssignmentInput = z.infer<typeof submitAssignmentSchema>;
export type GradeSubmissionInput = z.infer<typeof gradeSubmissionSchema>;

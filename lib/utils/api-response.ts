export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        message: string;
        code?: string;
    };
    pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export function successResponse<T>(data: T, pagination?: ApiResponse['pagination']): ApiResponse<T> {
    return {
        success: true,
        data,
        ...(pagination && { pagination }),
    };
}

export function errorResponse(message: string, code?: string): ApiResponse {
    return {
        success: false,
        error: {
            message,
            code,
        },
    };
}

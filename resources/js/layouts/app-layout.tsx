import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import type { AppLayoutProps } from '@/types';
import { useEffect } from 'react';
import { toast, Toaster } from 'sonner';

export default ({
    children,
    breadcrumbs,
    success,
    error,
    ...props
}: AppLayoutProps) => {
    useEffect(() => {
        if (success) {
            toast.success(success);
        }
    }, [success]);
    useEffect(() => {
        if (error) {
            toast.error(error);
        }
    }, [error]);
    return (
        <>
            <AppLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
                {children}
            </AppLayoutTemplate>
            <Toaster position="top-right" duration={5000} />
        </>
    );
};

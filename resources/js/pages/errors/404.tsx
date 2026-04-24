import { Head, Link } from '@inertiajs/react';
import { FileSearch } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
    return (
        <>
            <Head title="Page Not Found" />
            <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-yellow-500/20 bg-yellow-500/10">
                    <FileSearch className="h-10 w-10 text-yellow-500" />
                </div>
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-foreground">
                        Page Not Found
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        The page you're looking for doesn't exist or has been
                        moved.
                    </p>
                </div>
                <Link href="/dashboard">
                    <Button>Return to Dashboard</Button>
                </Link>
            </div>
        </>
    );
}

import { Head, Link } from '@inertiajs/react';
import { ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Forbidden() {
    return (
        <>
            <Head title="Access Denied" />
            <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10">
                    <ShieldX className="h-10 w-10 text-red-500" />
                </div>
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-foreground">
                        Access Denied
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        You don't have permission to access this page.
                    </p>
                </div>
                <Link href="/dashboard">
                    <Button>Return to Dashboard</Button>
                </Link>
            </div>
        </>
    );
}

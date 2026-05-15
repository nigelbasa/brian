import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login } from '@/routes';
import type { SharedData } from '@/types';
import {
    Shield,
    Blocks,
    Lock,
    CheckCircle2,
    FileSearch,
    Users,
    ArrowRight,
    Eye,
} from 'lucide-react';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="NDFA — Evidence Protection System">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-[#0a0a0a] font-[instrument-sans] text-white">
                {/* ── Nav ── */}
                <nav className="flex items-center justify-between border-b border-white/10 px-6 py-4 lg:px-16">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/30 bg-primary/20">
                            <Shield className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-white">
                                NDFA
                            </p>
                            <p className="text-[10px] leading-none text-white/50">
                                Evidence Protection System
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                            >
                                Dashboard <ArrowRight className="h-4 w-4" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="rounded-lg border border-white/20 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/40 hover:text-white"
                                >
                                    Sign In
                                </Link>
                            </>
                        )}
                    </div>
                </nav>

                {/* ── Hero ── */}
                <section className="flex flex-col items-center justify-center px-6 py-24 text-center lg:py-36">
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
                        <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                        Blockchain-Secured · Tamper-Proof · Court-Ready
                    </div>
                    <h1 className="max-w-3xl text-4xl leading-tight font-bold text-white lg:text-6xl">
                        Digital Evidence
                        <span className="block text-primary">
                            You Can Trust NFDA
                        </span>
                    </h1>
                    <p className="mt-6 max-w-xl text-base text-white/60 lg:text-lg">
                        The National Digital Forensic Agency's blockchain-based
                        evidence management system. Every file immutably
                        recorded, every access audited, every hash verifiable.
                    </p>
                    <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
                        <Link
                            href={auth.user ? dashboard() : login()}
                            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                        >
                            {auth.user ? 'Go to Dashboard' : 'Access System'}
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            href="/evidence-verify"
                            className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/40"
                        >
                            <FileSearch className="h-4 w-4" />
                            Verify Evidence
                        </Link>
                    </div>
                </section>

                {/* ── Features ── */}
                <section className="px-6 pb-24 lg:px-16">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {[
                            {
                                icon: Blocks,
                                title: 'Blockchain Registration',
                                description:
                                    'Every piece of evidence is registered on an immutable blockchain ledger. SHA-256 hashes are stored on-chain and can never be altered.',
                            },
                            {
                                icon: Lock,
                                title: 'Role-Based Access Control',
                                description:
                                    'Investigators, forensic analysts, and legal counsel each have strictly defined access levels. No unauthorized viewing or modification.',
                            },
                            {
                                icon: CheckCircle2,
                                title: 'Instant Verification',
                                description:
                                    'Anyone with an evidence ID or file hash can verify authenticity against the blockchain — even without system access.',
                            },
                            {
                                icon: Eye,
                                title: 'Complete Audit Trail',
                                description:
                                    'Every access, download, and modification is logged with timestamp, user identity, and IP address for full forensic accountability.',
                            },
                            {
                                icon: Shield,
                                title: 'Chain of Custody',
                                description:
                                    'Cryptographic proof of who collected, uploaded, and accessed evidence — admissible in court as a tamper-proof record.',
                            },
                            {
                                icon: Users,
                                title: 'Multi-Agency Support',
                                description:
                                    'Supports investigators, analysts, legal teams, and administrators with granular permission control across all departments.',
                            },
                        ].map((feature) => (
                            <div
                                key={feature.title}
                                className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
                            >
                                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
                                    <feature.icon className="h-5 w-5 text-primary" />
                                </div>
                                <h3 className="mb-2 font-semibold text-white">
                                    {feature.title}
                                </h3>
                                <p className="text-sm leading-relaxed text-white/50">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Stats ── */}
                <section className="border-t border-white/10 px-6 py-16 lg:px-16">
                    <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                        {[
                            { label: 'Evidence Records', value: 'Immutable' },
                            { label: 'Hash Algorithm', value: 'SHA-256' },
                            {
                                label: 'Blockchain Network',
                                value: 'Private EVM',
                            },
                            { label: 'Audit Coverage', value: '100%' },
                        ].map((stat) => (
                            <div key={stat.label} className="text-center">
                                <p className="text-2xl font-bold text-primary lg:text-3xl">
                                    {stat.value}
                                </p>
                                <p className="mt-1 text-sm text-white/50">
                                    {stat.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Footer ── */}
                <footer className="border-t border-white/10 px-6 py-8 text-center text-xs text-white/30 lg:px-16">
                    <p>
                        © {new Date().getFullYear()} National Digital Forensic
                        Agency — Blockchain Evidence Protection System
                    </p>
                    <p className="mt-1">
                        All evidence access is monitored and logged for security
                        compliance.
                    </p>
                </footer>
            </div>
        </>
    );
}

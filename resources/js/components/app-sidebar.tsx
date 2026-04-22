import { Link } from '@inertiajs/react';
import {
    BlocksIcon,
    Clock10Icon,
    FileBadge,
    FolderArchive,
    LayoutGrid,
    SearchCheckIcon,
    Shield,
    Users2,
} from 'lucide-react';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Evidence Vault',
        href: '/evidence-vault',
        icon: FolderArchive,
    },
    {
        title: 'Upload Evidence',
        href: '/evidence-vault/create',
        icon: FolderArchive,
    },
    {
        title: 'Verify Evidence',
        href: '/evidence-verify',
        icon: SearchCheckIcon,
    },
    {
        title: 'Blockchain Ledger',
        href: '/blockchain',
        icon: BlocksIcon,
    },
    {
        title: 'Audit Trail',
        href: '/audit-trail',
        icon: Clock10Icon,
    },
    {
        title: 'Chain of Custody',
        href: '/chain-of-custody',
        icon: FileBadge,
    },
    {
        title: 'System Users',
        href: '/system-users',
        icon: Users2,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'User Management',
        href: '/users',
        icon: Users2,
    },
    {
        title: 'Access Control',
        href: '/access-control',
        icon: Shield,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

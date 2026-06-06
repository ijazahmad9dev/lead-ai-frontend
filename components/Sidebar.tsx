"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Button } from "./ui/button";
import darkLogo from "../public/LeadAI-Logo-dark.png";
import UserMenu from "./UserMenu";
import { useState, useEffect } from "react";

export default function Sidebar({
  isSidebarOpen,
  setIsSidebarOpen,
}: {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (value: boolean) => void;
}) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const Links = [
    {
      href: "/dashboard",
      label: "Dashboard",
      visible: true,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path d="M13 21V11H21V21H13ZM3 13V3H11V13H3ZM9 11V5H5V11H9ZM3 21V15H11V21H3ZM5 19H9V17H5V19ZM15 19H19V13H15V19ZM13 3H21V9H13V3ZM15 5V7H19V5H15Z" />
        </svg>
      ),
    },
    {
      href: "/chat",
      label: "AI Chat",
      visible: true,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path d="M6.45455 19L2 22.5V4C2 3.44772 2.44772 3 3 3H21C21.5523 3 22 3.44772 22 4V18C22 18.5523 21.5523 19 21 19H6.45455ZM5.76282 17H20V5H4V18.3851L5.76282 17ZM11 10H13V12H11V10ZM7 10H9V12H7V10ZM15 10H17V12H15V10Z" />
        </svg>
      ),
    },
    {
      href: "/prompts/system-prompts",
      label: "System Prompts",
      visible: true,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path d="M20 22H4C3.44772 22 3 21.5523 3 21V3C3 2.44772 3.44772 2 4 2H20C20.5523 2 21 2.44772 21 3V21C21 21.5523 20.5523 22 20 22ZM19 20V4H5V20H19ZM7 6H11V10H7V6ZM7 12H17V14H7V12ZM7 16H17V18H7V16ZM13 7H17V9H13V7Z" />
        </svg>
      ),
    },
    {
      href: "/prompts/generator",
      label: "Prompt Generator",
      visible: true,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path d="M15.2459 8.59984L15.9529 7.89289L15.2459 7.18595C14.1242 6.06419 13.5624 5.50308 13.0604 5.31654C12.3753 5.06498 11.6247 5.06498 10.9396 5.31654C10.4376 5.50308 9.87578 6.06419 8.7541 7.18595L8.04716 7.89289L8.7541 8.59984C9.87578 9.72159 10.4376 10.2827 10.9396 10.4692C11.6247 10.7208 12.3753 10.7208 13.0604 10.4692C13.5624 10.2827 14.1242 9.72159 15.2459 8.59984ZM15.4002 15.2541L16.1071 15.9611L16.8141 15.2541C17.9358 14.1324 18.4969 13.5706 18.6835 13.0686C18.935 12.3835 18.935 11.6328 18.6835 10.9477C18.4969 10.4457 17.9358 9.88391 16.8141 8.76215L16.1071 8.05521L15.4002 8.76215C14.2784 9.88391 13.7173 10.4457 13.5308 10.9477C13.2792 11.6328 13.2792 12.3835 13.5308 13.0686C13.7173 13.5706 14.2784 14.1324 15.4002 15.2541ZM8.59984 15.2459L7.89289 15.9529L7.18595 15.2459C6.06419 14.1242 5.50308 13.5624 5.31654 13.0604C5.06498 12.3753 5.06498 11.6247 5.31654 10.9396C5.50308 10.4376 6.06419 9.87578 7.18595 8.7541L7.89289 8.04716L8.59984 8.7541C9.72159 9.87578 10.2827 10.4376 10.4692 10.9396C10.7208 11.6247 10.7208 12.3753 10.4692 13.0604C10.2827 13.5624 9.72159 14.1242 8.59984 15.2459ZM8.76215 16.8141L8.05521 16.1071L8.76215 15.4002C9.88391 14.2784 10.4457 13.7173 10.9477 13.5308C11.6328 13.2792 12.3835 13.2792 13.0686 13.5308C13.5706 13.7173 14.1324 14.2784 15.2541 15.4002L15.9611 16.1071L15.2541 16.8141C14.1324 17.9358 13.5706 18.4969 13.0686 18.6835C12.3835 18.935 11.6328 18.935 10.9477 18.6835C10.4457 18.4969 9.88391 17.9358 8.76215 16.8141ZM12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20Z" />
        </svg>
      ),
    },
    {
      href: "/admin/feedback-analytics",
      label: "Feedback Analytics",
      visible: session?.user.role === "admin",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path d="M5 3V19H21V21H3V3H5ZM20.2929 6.29289L21.7071 7.70711L16 13.4142L13 10.415L8.70711 14.7071L7.29289 13.2929L13 7.58579L16 10.585L20.2929 6.29289Z" />
        </svg>
      ),
    },
    {
      href: "/admin/users",
      label: "Manage Users",
      visible: session?.user.role === "admin",
      icon: (
        <svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            fillRule="evenodd"
            d="M8 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-2 9a4 4 0 0 0-4 4v1a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1a4 4 0 0 0-4-4H6Zm7.25-2.095c.478-.86.75-1.85.75-2.905a5.973 5.973 0 0 0-.75-2.906 4 4 0 1 1 0 5.811ZM15.466 20c.34-.588.535-1.271.535-2v-1a5.978 5.978 0 0 0-1.528-4H18a4 4 0 0 1 4 4v1a2 2 0 0 1-2 2h-4.535Z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      href: "/admin/usage",
      label: "Usage Analytics",
      visible: session?.user.role === "admin",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path d="M3 13V11H21V13H3ZM3 6V4H21V6H3ZM3 20V18H21V20H3Z" />
        </svg>
      ),
    },
    {
      href: "/knowledge-base",
      label: "Personal Database",
      visible: true,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path d="M5 12.5C5 12.8134 5.46101 13.3584 6.53047 13.8931C7.91405 14.5849 9.87677 15 12 15C14.1232 15 16.0859 14.5849 17.4695 13.8931C18.539 13.3584 19 12.8134 19 12.5V10.3287C17.35 11.3482 14.8273 12 12 12C9.17273 12 6.64996 11.3482 5 10.3287V12.5ZM19 15.3287C17.35 16.3482 14.8273 17 12 17C9.17273 17 6.64996 16.3482 5 15.3287V17.5C5 17.8134 5.46101 18.3584 6.53047 18.8931C7.91405 19.5849 9.87677 20 12 20C14.1232 20 16.0859 19.5849 17.4695 18.8931C18.539 18.3584 19 17.8134 19 17.5V15.3287ZM3 17.5V7.5C3 5.01472 7.02944 3 12 3C16.9706 3 21 5.01472 21 7.5V17.5C21 19.9853 16.9706 22 12 22C7.02944 22 3 19.9853 3 17.5ZM12 10C14.1232 10 16.0859 9.58492 17.4695 8.89313C18.539 8.3584 19 7.81342 19 7.5C19 7.18658 18.539 6.6416 17.4695 6.10687C16.0859 5.41508 14.1232 5 12 5C9.87677 5 7.91405 5.41508 6.53047 6.10687C5.46101 6.6416 5 7.18658 5 7.5C5 7.81342 5.46101 8.3584 6.53047 8.89313C7.91405 9.58492 9.87677 10 12 10Z" />
        </svg>
      ),
    },
  ];

  const doSignOut = async () => {
    localStorage.removeItem("lastConversationId");
    await signOut({ callbackUrl: "/" });
  };

  return (
    <>
      {/* Mobile Hamburger Button */}
      <button
        onClick={() => setIsMobileMenuOpen(true)}
        className="lg:hidden fixed top-4 right-4 z-40 p-2 bg-nav-background text-white rounded-lg border border-gray-200 dark:border-zinc-800"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-6 h-6"
        >
          <path d="M3 4H21V6H3V4ZM3 11H21V13H3V11ZM3 18H21V20H3V18Z" />
        </svg>
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Desktop */}
      <aside
        className={`hidden lg:flex fixed left-0 top-0 h-screen bg-nav-background border-r border-gray-200 dark:border-zinc-800 flex-col transition-all duration-300 ease-in-out z-30 ${isSidebarOpen ? "w-[250px]" : "w-[100px]"
          }`}
      >
        <div className="w-full h-full flex flex-col">
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-zinc-800">
            {isSidebarOpen ? (
              <>
                <Image
                  src={darkLogo}
                  alt="Lead AI Logo"
                  width={120}
                  height={40}
                  priority
                />
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="absolute top-6 right-4 p-1.5 hover:bg-white/10 rounded transition-colors text-white"
                  title="Close sidebar"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path d="M10.8284 12.0007L15.7782 16.9504L14.364 18.3646L8 12.0007L14.364 5.63672L15.7782 7.05093L10.8284 12.0007Z" />
                  </svg>
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 hover:bg-white/10 rounded transition-colors text-white mx-auto"
                title="Expand sidebar"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-5 h-5"
                >
                  <path d="M13.1717 12.0007L8.22192 7.05093L9.63614 5.63672L16.0001 12.0007L9.63614 18.3646L8.22192 16.9504L13.1717 12.0007Z" />
                </svg>
              </button>
            )}
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {Links.map(
              (link, idx) =>
                link.visible && (
                  <Link
                    key={idx}
                    href={link.href}
                    className={`flex items-center ${isSidebarOpen
                      ? "px-4 py-2 gap-3"
                      : "px-2 py-2 justify-center"
                      } rounded-lg text-sm transition-colors ${pathname === link.href
                        ? "bg-primary-500 text-white font-semibold"
                        : "text-white hover:bg-white/10"
                      }`}
                    title={!isSidebarOpen ? link.label : undefined}
                  >
                    {link.icon}
                    {isSidebarOpen && <span>{link.label}</span>}
                  </Link>
                ),
            )}
          </nav>

          {session?.user && (
            <div className="px-4 py-4 border-t border-white/10">
              <UserMenu
                user={session.user}
                onSignOut={doSignOut}
                isCollapsed={!isSidebarOpen}
              />
            </div>
          )}
        </div>
      </aside>

      {/* Sidebar - Mobile */}
      <aside
        className={`lg:hidden fixed right-0 top-0 h-screen w-[250px] bg-nav-background border-l border-gray-200 dark:border-zinc-800 flex flex-col transition-transform duration-300 ease-in-out z-50 ${isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-zinc-800">
          <Image
            src={darkLogo}
            alt="Lead AI Logo"
            width={120}
            height={40}
            priority
          />
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1.5 hover:bg-white/10 rounded transition-colors text-white"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-5 h-5"
            >
              <path d="M12.0007 10.5865L16.9504 5.63672L18.3646 7.05093L13.4149 12.0007L18.3646 16.9504L16.9504 18.3646L12.0007 13.4149L7.05093 18.3646L5.63672 16.9504L10.5865 12.0007L5.63672 7.05093L7.05093 5.63672L12.0007 10.5865Z" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {Links.map(
            (link, idx) =>
              link.visible && (
                <Link
                  key={idx}
                  href={link.href}
                  className={`flex items-center px-4 py-2 gap-3 rounded-lg text-sm transition-colors ${pathname === link.href
                    ? "bg-primary-500 text-white font-semibold"
                    : "text-white hover:bg-white/10"
                    }`}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </Link>
              ),
          )}
        </nav>

        {session?.user && (
          <div className="px-4 py-4 border-t border-white/10">
            <UserMenu user={session.user} onSignOut={doSignOut} />
          </div>
        )}
      </aside>
    </>
  );
}

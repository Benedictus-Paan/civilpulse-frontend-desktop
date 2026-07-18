"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "@/hooks/useAuth";
import {
  GridIcon,
  CalenderIcon,
  ChevronDownIcon,
  UserCircleIcon,
  ListIcon,
  BoxCubeIcon,
  PlugInIcon,
  HorizontaLDots,
  PieChartIcon,
} from "../icons/index";

// Import modals
import CreateMemberModal from "@/components/user/CreateMemberModal";
import CreateWorkerModal from "@/components/user/CreateWorkerModal";
import CreateAdminModal from "@/components/user/CreateAdminModal";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path: string;
};

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { isLoggedIn, isAdmin, isSuperAdmin, isWorker, isMember } = useAuth();
  const pathname = usePathname();

  // Modal states
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [isWorkerModalOpen, setIsWorkerModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  const isActive = useCallback((path: string) => path === pathname, [pathname]);

  // Guest menu (belum login)
  const guestMenuItems: NavItem[] = [
    { icon: <GridIcon />, name: "Home", path: "/" },
    { icon: <ListIcon />, name: "My Reports", path: "/my-reports" },
    { icon: <ListIcon />, name: "My Comments", path: "/my-comments" },
    { icon: <UserCircleIcon />, name: "Sign In", path: "/signin" },
    { icon: <UserCircleIcon />, name: "Sign Up", path: "/signup" },
  ];

  // Member menu (role = member)
  const memberMenuItems: NavItem[] = [
    { icon: <GridIcon />, name: "Home", path: "/" },
    { icon: <ListIcon />, name: "My Reports", path: "/my-reports" },
    { icon: <ListIcon />, name: "My Comments", path: "/my-comments" },
    { icon: <UserCircleIcon />, name: "Profile", path: "/profile" },
  ];

  // Worker menu (role = worker)
  const workerMenuItems: NavItem[] = [
    { icon: <GridIcon />, name: "Home", path: "/" },
    { icon: <CalenderIcon />, name: "My Tasks", path: "/my-task" },
    { icon: <ListIcon />, name: "My Comments", path: "/my-comments" },
    { icon: <UserCircleIcon />, name: "Profile", path: "/profile" },
  ];

  // Admin & Superadmin menu
  const adminMenuItems: NavItem[] = [
    { icon: <PieChartIcon />, name: "Dashboard", path: "/dashboard" },
  ];

  // Submenu items untuk User Management (Admin & Superadmin)
  const userManagementSubItems = [
    { name: "All Users", path: "/usermgmt" },
    { name: "Create Member", path: "#", isModal: true, modalType: "member" },
    { name: "Create Worker", path: "#", isModal: true, modalType: "worker" },
  ];

  // Superadmin Create admin previlage 
  if (isSuperAdmin()) {
    userManagementSubItems.push({ 
      name: "Create Admin", 
      path: "#", 
      isModal: true, 
      modalType: "admin" 
    });
  }

  // Submenu items untuk Category Management
  const categoryManagementSubItems = [
    { name: "All Categories", path: "/admin/categories" },
    { name: "Add Category", path: "/admin/categories/create" },
  ];

  const [openSubmenu, setOpenSubmenu] = useState<{ key: string } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Modal handlers
  const handleModalClick = (modalType: string) => {
    if (modalType === "member") setIsMemberModalOpen(true);
    if (modalType === "worker") setIsWorkerModalOpen(true);
    if (modalType === "admin") setIsAdminModalOpen(true);
  };

  // Auto-open submenu jika path saat ini cocok dengan sub-item
  useEffect(() => {
    const allSubItems = [
      ...userManagementSubItems.map(item => item.path),
      ...categoryManagementSubItems.map(item => item.path),
    ];
    
    if (allSubItems.includes(pathname)) {
      if (pathname.startsWith("/admin/users") || pathname === "/usermgmt") {
        setOpenSubmenu({ key: "user-management" });
      } else if (pathname.startsWith("/admin/categories")) {
        setOpenSubmenu({ key: "category-management" });
      }
    } else {
      setOpenSubmenu(null);
    }
  }, [pathname]);

  useEffect(() => {
    if (openSubmenu) {
      const key = openSubmenu.key;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prev) => ({
          ...prev,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (key: string) => {
    setOpenSubmenu((prev) => (prev?.key === key ? null : { key }));
  };

  // Render menu items berdasarkan role
  const renderMenu = () => {
    if (!isLoggedIn) {
      // GUEST
      return (
        <ul className="flex flex-col gap-4">
          {guestMenuItems.map((item) => (
            <li key={item.name}>
              <Link
                href={item.path}
                className={`menu-item group ${
                  isActive(item.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span className={isActive(item.path) ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
                  {item.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{item.name}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      );
    }

    if (isMember()) {
      // MEMBER
      return (
        <ul className="flex flex-col gap-4">
          {memberMenuItems.map((item) => (
            <li key={item.name}>
              <Link
                href={item.path}
                className={`menu-item group ${
                  isActive(item.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span className={isActive(item.path) ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
                  {item.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{item.name}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      );
    }

    if (isWorker()) {
      // WORKER
      return (
        <ul className="flex flex-col gap-4">
          {workerMenuItems.map((item) => (
            <li key={item.name}>
              <Link
                href={item.path}
                className={`menu-item group ${
                  isActive(item.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span className={isActive(item.path) ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
                  {item.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{item.name}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      );
    }

    if (isAdmin() || isSuperAdmin()) {
      // ADMIN & SUPERADMIN
      return (
        <ul className="flex flex-col gap-4">
          {/* Loop Menu Dasar Admin */}
          {adminMenuItems.map((item) => (
            <li key={item.name}>
              <Link
                href={item.path}
                className={`menu-item group ${
                  isActive(item.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span className={isActive(item.path) ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
                  {item.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{item.name}</span>
                )}
              </Link>
            </li>
          ))}

          {/* User Management (Dropdown) */}
          <li>
            <button
              onClick={() => handleSubmenuToggle("user-management")}
              className={`menu-item group cursor-pointer ${
                openSubmenu?.key === "user-management" ? "menu-item-active" : "menu-item-inactive"
              } ${!isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"}`}
            >
              <span className={openSubmenu?.key === "user-management" ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
                <UserCircleIcon />
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <>
                  <span className="menu-item-text">User Management</span>
                  <ChevronDownIcon
                    className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                      openSubmenu?.key === "user-management" ? "rotate-180 text-brand-500" : ""
                    }`}
                  />
                </>
              )}
            </button>
            {(isExpanded || isHovered || isMobileOpen) && (
              <div
                ref={(el) => { subMenuRefs.current["user-management"] = el; }}
                className="overflow-hidden transition-all duration-300"
                style={{
                  height: openSubmenu?.key === "user-management" ? `${subMenuHeight["user-management"]}px` : "0px",
                }}
              >
                <ul className="mt-2 space-y-1 ml-9">
                  {userManagementSubItems.map((subItem) => (
                    <li key={subItem.name}>
                      {subItem.isModal ? (
                        <button
                          onClick={() => handleModalClick(subItem.modalType)}
                          className="w-full px-3 py-2 text-sm text-gray-700 rounded-lg hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 text-left transition-colors"
                        >
                          {subItem.name}
                        </button>
                      ) : (
                        <Link
                          href={subItem.path}
                          className={`block px-3 py-2 text-sm text-gray-700 rounded-lg hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors ${
                            isActive(subItem.path) ? "bg-gray-100 dark:bg-gray-800 text-brand-500" : ""
                          }`}
                        >
                          {subItem.name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>

          {/* Category Management (Dropdown) */}
          <li>
            <button
              onClick={() => handleSubmenuToggle("category-management")}
              className={`menu-item group cursor-pointer ${
                openSubmenu?.key === "category-management" ? "menu-item-active" : "menu-item-inactive"
              } ${!isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"}`}
            >
              <span className={openSubmenu?.key === "category-management" ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
                <BoxCubeIcon />
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <>
                  <span className="menu-item-text">Category Management</span>
                  <ChevronDownIcon
                    className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                      openSubmenu?.key === "category-management" ? "rotate-180 text-brand-500" : ""
                    }`}
                  />
                </>
              )}
            </button>
            {(isExpanded || isHovered || isMobileOpen) && (
              <div
                ref={(el) => { subMenuRefs.current["category-management"] = el; }}
                className="overflow-hidden transition-all duration-300"
                style={{
                  height: openSubmenu?.key === "category-management" ? `${subMenuHeight["category-management"]}px` : "0px",
                }}
              >
                <ul className="mt-2 space-y-1 ml-9">
                  {categoryManagementSubItems.map((subItem) => (
                    <li key={subItem.name}>
                      <Link
                        href={subItem.path}
                        className={`block px-3 py-2 text-sm text-gray-700 rounded-lg hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors ${
                          isActive(subItem.path) ? "bg-gray-100 dark:bg-gray-800 text-brand-500" : ""
                        }`}
                      >
                        {subItem.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>

          {/* Profile (Selalu di akhir) */}
          <li>
            <Link
              href="/profile"
              className={`menu-item group ${
                isActive("/profile") ? "menu-item-active" : "menu-item-inactive"
              }`}
            >
              <span className={isActive("/profile") ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
                <UserCircleIcon />
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">Profile</span>
              )}
            </Link>
          </li>
        </ul>
      );
    }

    return null;
  };

  return (
    <>
      <aside
        className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
          ${isExpanded || isMobileOpen ? "w-[290px]" : isHovered ? "w-[290px]" : "w-[90px]"}
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0`}
        onMouseEnter={() => !isExpanded && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}>
          <Link href="/">
            {isExpanded || isHovered || isMobileOpen ? (
              <>
                <Image className="dark:hidden" src="/images/logo/logo.svg" alt="Logo" width={150} height={40} />
                <Image className="hidden dark:block" src="/images/logo/logo-dark.svg" alt="Logo" width={150} height={40} />
              </>
            ) : (
              <Image src="/images/logo/logo-icon.svg" alt="Logo" width={32} height={32} />
            )}
          </Link>
        </div>

        <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
          <nav className="mb-6">
            <div className="flex flex-col gap-4">
              <div>
                <h2 className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}>
                  {isExpanded || isHovered || isMobileOpen ? "Menu" : <HorizontaLDots />}
                </h2>
                {renderMenu()}
              </div>
            </div>
          </nav>
        </div>
      </aside>

      {/* Modals */}
      <CreateMemberModal
        isOpen={isMemberModalOpen}
        onClose={() => setIsMemberModalOpen(false)}
        onSuccess={() => {
          console.log("Member created successfully");
        }}
      />

      <CreateWorkerModal
        isOpen={isWorkerModalOpen}
        onClose={() => setIsWorkerModalOpen(false)}
        onSuccess={() => {
          console.log("Worker created successfully");
        }}
      />

      <CreateAdminModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onSuccess={() => {
          console.log("Admin created successfully");
        }}
      />
    </>
  );
};

export default AppSidebar;
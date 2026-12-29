"use client";

import clsx from "clsx";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Home,
  Moon,
  Sun,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import VerifiedBadge from "@/components/ui/VerifiedBadge";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { isAdminRole } from "@/utils/roles";

import { HomeSearch } from "./HomeSearch";
import {
  auctionLinks,
  encyclopediaLinks,
  type MarketLink,
} from "./marketLinks";
import styles from "./ThreeTierNav.module.css";

function isCurrentPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationItem({
  href,
  label,
  pathname,
  prefetch,
}: {
  href: string;
  label: string;
  pathname: string;
  prefetch?: boolean;
}) {
  const isActive = isCurrentPath(pathname, href);

  return (
    <Link
      href={href}
      prefetch={prefetch}
      className={styles.item}
      aria-current={isActive ? "page" : undefined}
    >
      {label}
    </Link>
  );
}

function NavigationDropdown({
  label,
  links,
  pathname,
}: {
  label: string;
  links: MarketLink[];
  pathname: string;
}) {
  const isActive = links.some(({ href }) => isCurrentPath(pathname, href));
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-current={isActive || undefined}
          className={styles.item}
        >
          {label}
          <ChevronDown
            aria-hidden="true"
            className={clsx(
              "h-3.5 w-3.5 transition-transform duration-150",
              isOpen && "rotate-180",
            )}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="center"
        sideOffset={8}
        collisionPadding={16}
        aria-label={`${label} 메뉴`}
        className="w-44 overflow-hidden rounded-xl border-zinc-200 bg-white p-1.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
      >
        <div role="group" aria-label={`${label} 메뉴`}>
          {links.map(({ href, label: itemLabel, icon: Icon }) => {
            const isItemActive = isCurrentPath(pathname, href);

            return (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className={clsx(
                  "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                  isItemActive
                    ? "bg-teal-50 font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-200"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800",
                )}
                aria-current={isItemActive ? "page" : undefined}
              >
                <Icon aria-hidden="true" size={17} className="mr-2.5" />
                {itemLabel}
              </Link>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default function ThreeTierNav() {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuth();
  const isAdminUser = isAdminRole(user?.role);
  const { isDarkMode, toggleTheme } = useTheme();
  const navigation = useRef<HTMLElement>(null);
  const scrollButton = useRef<HTMLButtonElement>(null);
  const [more, setMore] = useState<"start" | "end" | null>(null);
  const hasOverflow = more !== null;

  useEffect(() => {
    const menu = navigation.current;
    if (!menu) return;
    const measure = () => {
      const overflow = menu.scrollWidth - menu.clientWidth;
      if (overflow <= (scrollButton.current?.offsetWidth ?? 0)) {
        setMore(null);
      } else {
        setMore(menu.scrollLeft >= overflow - 1 ? "start" : "end");
      }
    };
    const revealCurrent = () => {
      measure();
      if (hasOverflow && menu.scrollWidth > menu.clientWidth) {
        menu
          .querySelector<HTMLElement>("[aria-current]")
          ?.scrollIntoView?.({ block: "nearest", inline: "center" });
      }
    };
    revealCurrent();
    menu.addEventListener("scroll", measure);
    window.addEventListener("resize", revealCurrent);
    return () => {
      menu.removeEventListener("scroll", measure);
      window.removeEventListener("resize", revealCurrent);
    };
  }, [pathname, hasOverflow]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div
        className={clsx(
          "mx-auto grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-4 md:px-6 xl:grid-cols-[auto_auto_minmax(200px,1fr)_auto] xl:gap-x-3",
          isAdminUser ? "max-w-7xl" : "max-w-[1168px]",
        )}
      >
        <Link
          href="/"
          aria-label="MEMONOGI"
          className="flex h-11 items-center justify-self-start gap-1.5 rounded text-[18px] font-black tracking-[-0.035em] text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-[22px] xl:after:ml-3 xl:after:h-5 xl:after:w-px xl:after:bg-zinc-200 dark:text-white dark:xl:after:bg-zinc-700"
        >
          <Image
            src="/images/icons/icon-96x96.png"
            width={36}
            height={36}
            alt=""
            className="size-8 sm:size-9 dark:mix-blend-screen dark:invert"
            unoptimized
          />
          <span className={isAdminUser ? "max-[380px]:sr-only" : undefined}>
            MEMONOGI
          </span>
        </Link>

        <nav
          ref={navigation}
          aria-label="주요 메뉴"
          className={clsx(
            styles.menu,
            "col-span-2 row-start-3 flex h-12 min-w-0 items-center justify-between overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-t border-zinc-100 dark:border-zinc-800 xl:overflow-visible xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:h-16 xl:justify-start xl:border-0",
          )}
        >
          <Link
            href="/"
            aria-label="메인"
            aria-current={pathname === "/" ? "page" : undefined}
            className={styles.item}
          >
            <Home aria-hidden="true" size={20} strokeWidth={2.4} />
          </Link>
          <NavigationItem
            href="/community"
            label="커뮤니티"
            pathname={pathname}
          />
          <NavigationItem
            href="/hero-auctions"
            label="광고 경매"
            pathname={pathname}
          />
          <NavigationItem
            href="/guilds"
            label="길드"
            pathname={pathname}
            prefetch={false}
          />
          <NavigationItem href="/outfits" label="의장" pathname={pathname} />
          <NavigationDropdown
            key={`${pathname}-auction`}
            label="경매장"
            links={auctionLinks}
            pathname={pathname}
          />
          <NavigationItem
            href="/horn-bugle"
            label="뿔피리"
            pathname={pathname}
          />
          <NavigationDropdown
            key={`${pathname}-encyclopedia`}
            label="도감"
            links={encyclopediaLinks}
            pathname={pathname}
          />
          {more && (
            <button
              ref={scrollButton}
              type="button"
              className={styles.scrollButton}
              aria-label={more === "end" ? "뒤쪽 메뉴 보기" : "앞쪽 메뉴 보기"}
              onClick={() => {
                const menu = navigation.current;
                if (menu)
                  menu.scrollLeft = more === "end" ? menu.scrollWidth : 0;
              }}
            >
              {more === "end" ? (
                <ChevronRight size={18} aria-hidden="true" />
              ) : (
                <ChevronLeft size={18} aria-hidden="true" />
              )}
            </button>
          )}
        </nav>

        <div className="col-span-2 row-start-2 flex h-14 min-w-0 items-center xl:col-span-1 xl:col-start-3 xl:row-start-1 xl:h-16">
          <HomeSearch location="navigation" className="w-full" />
        </div>

        <div className="col-start-2 row-start-1 ml-auto flex h-16 shrink-0 items-center gap-1.5 xl:col-start-4">
          <button
            type="button"
            className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-zinc-200 dark:hover:bg-zinc-800"
            aria-label={isDarkMode ? "라이트 모드로 전환" : "다크 모드로 전환"}
            onClick={toggleTheme}
          >
            {isDarkMode ? (
              <Sun aria-hidden="true" className="size-5" />
            ) : (
              <Moon aria-hidden="true" className="size-5" />
            )}
          </button>

          {isAdminUser ? (
            <Link
              href="/admin"
              aria-current={
                isCurrentPath(pathname, "/admin") ? "page" : undefined
              }
              className="inline-flex h-11 items-center rounded-xl border border-primary/30 px-3 text-xs font-semibold text-primary transition-colors hover:bg-[var(--color-ds-primary-50)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              관리자
            </Link>
          ) : null}

          {isAuthenticated ? (
            <Link
              href="/mypage"
              className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-1.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-zinc-200 dark:hover:bg-zinc-800"
              aria-label="마이페이지"
            >
              <User
                aria-hidden="true"
                className={clsx("size-5", user?.nickname && "lg:hidden")}
              />
              <span className="hidden max-w-[72px] truncate lg:inline">
                {user?.nickname}
              </span>
              {user?.verified === true ? <VerifiedBadge size="sm" /> : null}
            </Link>
          ) : (
            <Link
              href="/sign-in"
              prefetch={false}
              className="inline-flex h-11 items-center rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-[var(--color-ds-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

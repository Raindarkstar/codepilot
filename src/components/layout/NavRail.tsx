"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Message02Icon,
  PlusSignIcon,
  GridIcon,
  Settings02Icon,
  Moon02Icon,
  Sun02Icon,
  ChartLineData02Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useI18n, type TranslationKey } from "@/lib/i18n";

interface NavRailProps {
  chatListOpen: boolean;
  onToggleChatList: () => void;
}

const navItems: { href: string; labelKey: TranslationKey; icon: IconSvgElement }[] = [
  { href: "/chat", labelKey: "nav.chats", icon: Message02Icon },
  { href: "/dashboard", labelKey: "nav.dashboard", icon: ChartLineData02Icon },
  { href: "/extensions", labelKey: "nav.extensions", icon: GridIcon },
  { href: "/settings", labelKey: "nav.settings", icon: Settings02Icon },
];

export function NavRail({ chatListOpen, onToggleChatList }: NavRailProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, t } = useI18n();
  const [mounted, setMounted] = useState(false);
  const isChatRoute = pathname === "/chat" || pathname.startsWith("/chat/");

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <aside className="flex w-14 shrink-0 flex-col items-center bg-sidebar pb-3 pt-10">
      {/* New Chat */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="mb-2 h-9 w-9"
          >
            <Link href="/chat">
              <HugeiconsIcon icon={PlusSignIcon} className="h-4 w-4" />
              <span className="sr-only">{t("nav.newChat")}</span>
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right">{t("nav.newChat")}</TooltipContent>
      </Tooltip>

      {/* Divider */}
      <div className="mx-auto mb-2 h-px w-6 bg-border/50" />

      {/* Nav icons */}
      <nav className="flex flex-1 flex-col items-center gap-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/chat"
              ? pathname === "/chat" || pathname.startsWith("/chat/")
              : item.href === "/extensions"
                ? pathname.startsWith("/extensions")
                : pathname === item.href || pathname.startsWith(item.href + "?");

          return (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>
                {item.href === "/chat" ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-9 w-9",
                      isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
                    )}
                    onClick={() => {
                      if (!isChatRoute) {
                        router.push("/chat");
                        onToggleChatList();
                      } else {
                        onToggleChatList();
                      }
                    }}
                  >
                    <HugeiconsIcon icon={item.icon} className="h-4 w-4" />
                    <span className="sr-only">{t(item.labelKey)}</span>
                  </Button>
                ) : (
                  <Button
                    asChild
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-9 w-9",
                      isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
                    )}
                  >
                    <Link href={item.href}>
                      <HugeiconsIcon icon={item.icon} className="h-4 w-4" />
                      <span className="sr-only">{t(item.labelKey)}</span>
                    </Link>
                  </Button>
                )}
              </TooltipTrigger>
              <TooltipContent side="right">{t(item.labelKey)}</TooltipContent>
            </Tooltip>
          );
        })}
      </nav>

      {/* Bottom: language + theme */}
      <div className="mt-auto flex flex-col items-center gap-2">
        {/* Language toggle */}
        {mounted && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLocale(locale === "en" ? "zh" : "en")}
                className="h-8 w-8 text-xs font-medium"
              >
                {t("nav.language")}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {locale === "en" ? "切换中文" : "Switch to English"}
            </TooltipContent>
          </Tooltip>
        )}

        {/* Theme toggle */}
        {mounted && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="h-8 w-8"
              >
                {theme === "dark" ? (
                  <HugeiconsIcon icon={Sun02Icon} className="h-4 w-4" />
                ) : (
                  <HugeiconsIcon icon={Moon02Icon} className="h-4 w-4" />
                )}
                <span className="sr-only">{t("nav.toggleTheme")}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {theme === "dark" ? t("nav.lightMode") : t("nav.darkMode")}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </aside>
  );
}

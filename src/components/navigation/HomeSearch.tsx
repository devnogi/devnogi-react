"use client";

import clsx from "clsx";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { useUnifiedRecentSearches } from "@/hooks/useUnifiedRecentSearches";
import { useUnifiedSearch } from "@/hooks/useUnifiedSearch";
import { UnifiedSearchItem } from "@/types/unified-search";

import styles from "./HomeSearch.module.css";

type SearchState = {
  value: string;
  setValue: (value: string) => void;
  active: string | null;
  setActive: (id: string | null) => void;
  selected: number;
  setSelected: (index: number) => void;
  items: UnifiedSearchItem[];
  loading: boolean;
  error: boolean;
  partial: boolean;
  submit: (item?: UnifiedSearchItem) => void;
  clearRecent: () => void;
  refreshRecent: () => void;
};

const HomeSearchContext = createContext<SearchState | null>(null);

const MENU_ROUTES: Record<string, string> = {
  HOME: "/",
  COMMUNITY: "/community",
  AUCTION: "/auction-realtime",
  AUCTION_HISTORY: "/auction-history",
  AUCTION_REALTIME: "/auction-realtime",
  STATISTICS: "/statistics",
  HORN_BUGLE: "/horn-bugle",
  CODEX: "/item-info",
  ITEM_INFO: "/item-info",
  MYPAGE: "/mypage",
  SIGN_IN: "/sign-in",
};

export function HomeSearchProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const [selected, setSelected] = useState(-1);
  const {
    recentSearches,
    addRecentSearch,
    clearAllRecentSearches,
    refreshRecentSearches,
  } = useUnifiedRecentSearches();
  const search = useUnifiedSearch(value);
  const hasQuery = value.trim().length > 0;
  const items = hasQuery ? search.data : recentSearches;

  const submit = (chosen?: UnifiedSearchItem) => {
    if (
      hasQuery &&
      (search.isLoading || search.isDebouncing || search.isError)
    ) {
      return;
    }
    const item = chosen ?? items[0];
    if (!item) return;
    addRecentSearch(item);
    setValue(item.label);
    setActive(null);
    setSelected(-1);

    if (item.type === "USER") {
      if (item.userId) router.push(`/profile/${item.userId}`);
      return;
    }
    if (item.type === "MENU") {
      const route = MENU_ROUTES[item.targetKey];
      if (route) router.push(route);
      return;
    }
    const params = new URLSearchParams({ item_name: item.targetKey });
    router.push(`/auction-realtime?${params.toString()}`);
  };

  return (
    <HomeSearchContext.Provider
      value={{
        value,
        setValue,
        active,
        setActive,
        selected,
        setSelected,
        items,
        loading: hasQuery && (search.isLoading || search.isDebouncing),
        error: hasQuery && search.isError,
        partial: hasQuery && search.partialFailures.length > 0,
        submit,
        clearRecent: clearAllRecentSearches,
        refreshRecent: refreshRecentSearches,
      }}
    >
      {children}
    </HomeSearchContext.Provider>
  );
}

export function HomeSearch({
  location,
  className = "",
}: {
  location: "navigation" | "hero";
  className?: string;
}) {
  const state = useContext(HomeSearchContext);
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const keyboardSelection = useRef(false);
  useEffect(() => {
    if (
      state?.active === id &&
      state.selected >= 0 &&
      keyboardSelection.current
    ) {
      optionRefs.current[state.selected]?.scrollIntoView?.({
        block: "nearest",
      });
      keyboardSelection.current = false;
    }
  }, [id, state?.active, state?.selected]);
  if (!state) throw new Error("HomeSearch requires HomeSearchProvider");
  const {
    value,
    setValue,
    active,
    setActive,
    selected,
    setSelected,
    items,
    loading,
    error,
    partial,
    submit,
    clearRecent,
    refreshRecent,
  } = state;
  const open = active === id && (value.trim().length > 0 || items.length > 0);
  const hasOptions = open && !loading && !error && items.length > 0;
  const listId = `${id}-list`;
  const label = location === "hero" ? "메인 통합 검색" : "상단 통합 검색";
  return (
    <form
      className={`relative ${className}`}
      role="search"
      aria-label={label}
      onSubmit={(event) => {
        event.preventDefault();
        if (!value.trim() && (!open || selected < 0)) {
          inputRef.current?.focus();
          setActive(id);
          return;
        }
        submit(open && selected >= 0 ? items[selected] : undefined);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setActive(null);
          setSelected(-1);
        }
      }}
    >
      {location === "hero" && (
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-foreground"
        />
      )}
      <input
        ref={inputRef}
        type="search"
        aria-label={label}
        role="combobox"
        aria-expanded={hasOptions}
        aria-controls={hasOptions ? listId : undefined}
        aria-activedescendant={
          hasOptions && selected >= 0 ? `${id}-option-${selected}` : undefined
        }
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="유저명, 아이템명, 메뉴를 입력하세요"
        value={value}
        onChange={(event) => {
          setActive(id);
          setValue(event.target.value);
          setSelected(-1);
        }}
        onClick={() => setActive(id)}
        onFocus={() => {
          setActive(id);
          setSelected(-1);
          refreshRecent();
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "ArrowDown") {
            event.preventDefault();
            keyboardSelection.current = true;
            setActive(id);
            setSelected(Math.min(selected + 1, items.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            keyboardSelection.current = true;
            setSelected(Math.max(selected - 1, -1));
          } else if (event.key === "Escape") {
            event.preventDefault();
            setActive(null);
            setSelected(-1);
          }
        }}
        className={clsx(
          styles.input,
          "w-full border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          location === "hero"
            ? "h-[52px] rounded-lg border-border bg-[var(--color-ds-card)] pl-12 pr-28 text-sm text-[var(--color-ds-text)] placeholder:text-muted-foreground md:h-14 md:text-[15px]"
            : "h-10 rounded-[10px] border-zinc-200 bg-zinc-100 pl-11 text-base text-zinc-950 placeholder:text-sm placeholder:text-zinc-600 focus:border-teal-700 focus:bg-white focus-visible:outline-teal-700 md:text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-400 dark:focus:border-teal-300 dark:focus-visible:outline-teal-300",
          location === "navigation" && (value ? "pr-11" : "pr-2"),
        )}
      />
      {value && (
        <button
          type="button"
          aria-label={`${label} 입력 지우기`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            setValue("");
            setSelected(-1);
            setActive(id);
            inputRef.current?.focus();
          }}
          className={clsx(
            styles.control,
            location === "hero" ? "right-16" : "right-0",
          )}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      <button
        type="submit"
        aria-label={`${label} 실행`}
        className={clsx(
          styles.control,
          location === "hero" ? "right-2 px-3 text-sm font-semibold" : "left-0",
        )}
      >
        {location === "hero" ? "검색" : <Search size={18} aria-hidden="true" />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-[min(16rem,50dvh)] overflow-y-auto overscroll-contain rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
          {!value.trim() && (
            <div className="flex items-center justify-between border-b border-zinc-100 px-4 text-xs text-muted-foreground dark:border-zinc-800">
              <span>최근 검색어</span>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                className="min-h-11 cursor-pointer hover:underline"
                onClick={() => {
                  inputRef.current?.focus();
                  clearRecent();
                }}
              >
                전체삭제
              </button>
            </div>
          )}
          {loading && value.trim() ? (
            <div
              className="px-4 py-3 text-sm text-muted-foreground"
              role="status"
              aria-live="polite"
            >
              로딩 중...
            </div>
          ) : error ? (
            <div
              className="px-4 py-3 text-sm text-red-700 dark:text-red-300"
              role="status"
              aria-live="polite"
            >
              검색 결과를 불러오지 못했습니다
            </div>
          ) : items.length === 0 ? (
            <div
              className="px-4 py-3 text-sm text-muted-foreground"
              role="status"
              aria-live="polite"
            >
              검색 결과가 없습니다
            </div>
          ) : (
            <ul
              id={listId}
              role="listbox"
              aria-label={value.trim() ? "통합 검색 자동완성" : "최근 검색어"}
            >
              {items.map((item, index) => (
                <li
                  id={`${id}-option-${index}`}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  key={`${item.type}-${item.targetKey}`}
                  role="option"
                  aria-selected={selected === index}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => submit(item)}
                  onMouseEnter={() => {
                    keyboardSelection.current = false;
                    setSelected(index);
                  }}
                  className="cursor-pointer px-4 py-3 text-sm text-zinc-900 aria-selected:bg-teal-50 aria-selected:font-semibold aria-selected:text-teal-800 dark:text-zinc-100 dark:aria-selected:bg-teal-950 dark:aria-selected:text-teal-100"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 wrap-anywhere">{item.label}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {item.type === "ITEM"
                        ? "아이템"
                        : item.type === "MENU"
                          ? "메뉴"
                          : "사용자"}
                    </span>
                  </div>
                  {item.type === "USER" && item.serverName && (
                    <div className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                      {item.serverName} 서버
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          {partial && !loading && !error && (
            <div
              className="border-t border-gray-100 px-4 py-2 text-xs text-amber-700 dark:border-navy-600 dark:text-amber-300"
              role="status"
              aria-live="polite"
            >
              일부 검색 결과를 불러오지 못했습니다.
            </div>
          )}
        </div>
      )}
    </form>
  );
}

import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { HomeSearchProvider } from "./HomeSearch";
import ThreeTierNav from "./ThreeTierNav";

jest.mock("next/link", () => {
  const Link = jest.requireActual("next/link").default;
  return function ObservedLink(
    props: React.ComponentProps<typeof import("next/link").default>,
  ) {
    return <Link {...props} data-prefetch={String(props.prefetch ?? "auto")} />;
  };
});

let pathname = "/";
const toggleTheme = jest.fn();
const push = jest.fn();
let mockAuthState: {
  isAuthenticated: boolean;
  isLoading?: boolean;
  user: {
    nickname: string;
    role: string;
    verified: boolean;
  } | null;
} = { isAuthenticated: false, user: null };

jest.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push }),
}));
jest.mock("@/hooks/useUnifiedSearch", () => ({
  useUnifiedSearch: () => ({
    data: [{ type: "MENU", label: "도감", targetKey: "CODEX" }],
    partialFailures: [],
    isDebouncing: false,
    isLoading: false,
    isError: false,
  }),
}));
jest.mock("@/contexts/AuthContext", () => ({
  useAuth: () => mockAuthState,
}));
jest.mock("@/contexts/ThemeContext", () => ({
  useTheme: () => ({ isDarkMode: false, toggleTheme }),
}));

beforeEach(() => {
  pathname = "/";
  mockAuthState = { isAuthenticated: false, user: null };
  toggleTheme.mockClear();
  push.mockClear();
  localStorage.clear();
});

it("길드와 로그인 진입점만 자동 프리패치를 끄고 나머지 메뉴 기본값을 유지한다", () => {
  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });
  expect(screen.getByRole("link", { name: "길드" })).toHaveAttribute(
    "data-prefetch",
    "false",
  );
  expect(screen.getByRole("link", { name: "로그인" })).toHaveAttribute(
    "data-prefetch",
    "false",
  );
  expect(screen.getByRole("link", { name: "커뮤니티" })).toHaveAttribute(
    "data-prefetch",
    "auto",
  );
  expect(screen.getByRole("link", { name: "의장" })).toHaveAttribute(
    "data-prefetch",
    "auto",
  );
  fireEvent.click(screen.getByRole("button", { name: "도감" }));
  expect(screen.getByRole("link", { name: "아이템 도감" })).toHaveAttribute(
    "data-prefetch",
    "auto",
  );
});

it("주요 메뉴와 별도 영역에 상단 검색폼을 한 번만 제공한다", () => {
  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });

  const navigation = screen.getByRole("navigation", { name: "주요 메뉴" });
  expect(
    within(navigation).getByRole("link", { name: "메인" }),
  ).toHaveAttribute("href", "/");
  expect(
    within(navigation).getByRole("link", { name: "커뮤니티" }),
  ).toHaveAttribute("href", "/community");
  expect(
    within(navigation).getByRole("button", { name: "경매장" }),
  ).toBeInTheDocument();
  expect(
    within(navigation).getByRole("link", { name: "뿔피리" }),
  ).toHaveAttribute("href", "/horn-bugle");
  expect(
    within(navigation).getByRole("button", { name: "도감" }),
  ).toBeInTheDocument();
  const search = screen.getByRole("search", { name: "상단 통합 검색" });
  expect(screen.getAllByRole("search")).toHaveLength(1);
  expect(navigation).not.toContainElement(search);
  expect(screen.getByRole("banner")).toContainElement(search);
});

it.each(["/", "/auction-realtime", "/community"])(
  "%s에서도 상단 통합 검색 결과를 선택해 이동한다",
  async (path) => {
    pathname = path;
    const user = userEvent.setup();
    render(<ThreeTierNav />, { wrapper: HomeSearchProvider });
    await user.type(
      screen.getByRole("combobox", { name: "상단 통합 검색" }),
      "도감",
    );
    await user.keyboard("{ArrowDown}{Enter}");
    expect(push).toHaveBeenCalledWith("/item-info");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  },
);

it("경매장과 도감 드롭다운 링크를 제공한다", () => {
  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });

  fireEvent.click(screen.getByRole("button", { name: "경매장" }));

  const auctionMenu = screen.getByRole("group", { name: "경매장 메뉴" });
  expect(
    within(auctionMenu).getByRole("link", { name: "거래 내역" }),
  ).toHaveAttribute("href", "/auction-history");
  expect(
    within(auctionMenu).getByRole("link", { name: "실시간 거래" }),
  ).toHaveAttribute("href", "/auction-realtime");
  expect(
    within(auctionMenu).getByRole("link", { name: "시세 정보" }),
  ).toHaveAttribute("href", "/statistics");

  fireEvent.click(screen.getByRole("button", { name: "도감" }));
  const encyclopediaMenu = screen.getByRole("group", { name: "도감 메뉴" });
  expect(
    within(encyclopediaMenu).getByRole("link", { name: "아이템 도감" }),
  ).toHaveAttribute("href", "/item-info");
});

it("테마 전환과 로그인 진입점을 오른쪽에 제공한다", () => {
  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });

  fireEvent.click(screen.getByRole("button", { name: "다크 모드로 전환" }));
  expect(toggleTheme).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("link", { name: "로그인" })).toHaveAttribute(
    "href",
    "/sign-in",
  );
});

it.each(["ADMIN", "SUPER_ADMIN"])(
  "%s 로그인 사용자에게 관리자 버튼을 제공한다",
  (role) => {
    mockAuthState = {
      isAuthenticated: true,
      user: { nickname: "관리자", role, verified: false },
    };

    render(<ThreeTierNav />, { wrapper: HomeSearchProvider });

    expect(screen.getByRole("link", { name: "관리자" })).toHaveAttribute(
      "href",
      "/admin",
    );
  },
);

it("일반 로그인 사용자에게 관리자 버튼을 노출하지 않는다", () => {
  mockAuthState = {
    isAuthenticated: true,
    user: { nickname: "사용자", role: "USER", verified: false },
  };

  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });

  expect(
    screen.queryByRole("link", { name: "관리자" }),
  ).not.toBeInTheDocument();
});

it("하위 경로에서도 상위 드롭다운 메뉴를 활성 상태로 표시한다", () => {
  pathname = "/auction-realtime";
  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });
  expect(screen.getByRole("button", { name: "경매장" })).toHaveAttribute(
    "aria-current",
    "true",
  );
  fireEvent.click(screen.getByRole("button", { name: "경매장" }));

  expect(screen.getByRole("link", { name: "실시간 거래" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

it("드롭다운을 열고 Escape로 닫으면 트리거로 포커스를 돌린다", async () => {
  const user = userEvent.setup();
  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });
  const trigger = screen.getByRole("button", { name: "경매장" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  await user.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  await user.keyboard("{Escape}");
  await waitFor(() =>
    expect(trigger).toHaveAttribute("aria-expanded", "false"),
  );
  await waitFor(() => expect(trigger).toHaveFocus());
  expect(
    screen.queryByRole("group", { name: "경매장 메뉴" }),
  ).not.toBeInTheDocument();
});

it("바깥 영역을 누르면 드롭다운을 닫는다", async () => {
  const user = userEvent.setup();
  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });
  const trigger = screen.getByRole("button", { name: "경매장" });
  await user.click(trigger);
  await user.click(document.body);
  await waitFor(() =>
    expect(trigger).toHaveAttribute("aria-expanded", "false"),
  );
});

it("의장 메뉴를 커뮤니티와 경매장 사이에 표시하고 하위 경로를 활성화한다", () => {
  pathname = "/outfits/123";
  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });
  const nav = screen.getByRole("navigation", { name: "주요 메뉴" });
  const link = within(nav).getByRole("link", { name: "의장" });
  expect(link).toHaveAttribute("href", "/outfits");
  expect(link).toHaveAttribute("aria-current", "page");
  expect(nav.textContent).toMatch(/커뮤니티광고 경매길드의장경매장/);
  expect(within(nav).getByRole("link", { name: "길드" })).toHaveAttribute(
    "href",
    "/guilds",
  );
});

it("비로그인 및 인증 로딩 중에도 광고 경매 메뉴를 표시한다", () => {
  const { rerender } = render(<ThreeTierNav />, {
    wrapper: HomeSearchProvider,
  });
  expect(screen.queryByRole("link", { name: "광고 경매" })).toBeInTheDocument();
  mockAuthState = {
    isAuthenticated: true,
    isLoading: true,
    user: { nickname: "회원", role: "USER", verified: false },
  };
  rerender(<ThreeTierNav />);
  expect(screen.queryByRole("link", { name: "광고 경매" })).toBeInTheDocument();
  mockAuthState = { ...mockAuthState, isLoading: false };
  rerender(<ThreeTierNav />);
  expect(screen.getByRole("link", { name: "광고 경매" })).toHaveAttribute(
    "href",
    "/hero-auctions",
  );
});

it("메뉴가 잘릴 때 처음과 끝을 오가는 버튼을 제공한다", () => {
  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });
  const nav = screen.getByRole("navigation", { name: "주요 메뉴" });
  Object.defineProperties(nav, {
    scrollWidth: { value: 520 },
    clientWidth: { value: 320, configurable: true },
  });
  fireEvent.scroll(nav);
  fireEvent.click(screen.getByRole("button", { name: "뒤쪽 메뉴 보기" }));
  expect(nav.scrollLeft).toBeGreaterThan(0);
  fireEvent.scroll(nav);
  fireEvent.click(screen.getByRole("button", { name: "앞쪽 메뉴 보기" }));
  expect(nav.scrollLeft).toBe(0);
  Object.defineProperty(nav, "clientWidth", { value: 520 });
  fireEvent.scroll(nav);
  expect(
    screen.queryByRole("button", { name: /쪽 메뉴 보기/ }),
  ).not.toBeInTheDocument();
});

it("모바일 메뉴는 가로 스크롤하며 드롭다운은 헤더 밖 Portal에 표시한다", async () => {
  const user = userEvent.setup();
  render(<ThreeTierNav />, { wrapper: HomeSearchProvider });
  const navigation = screen.getByRole("navigation", { name: "주요 메뉴" });
  expect(navigation).toHaveClass("overflow-x-auto", "xl:overflow-visible");
  await user.click(screen.getByRole("button", { name: "도감" }));
  const menu = await screen.findByRole("group", { name: "도감 메뉴" });
  expect(navigation).not.toContainElement(menu);
  expect(menu.closest("header")).toBeNull();
  expect(
    within(menu).getByRole("link", { name: "아이템 도감" }),
  ).toHaveAttribute("href", "/item-info");
});

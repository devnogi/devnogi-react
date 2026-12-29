import Link from "next/link";
const footerLinks = [
  { label: "이용약관", href: "/terms" },
  { label: "개인정보처리방침", href: "/privacy" },
  { label: "문의", href: "/contact" },
];
export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto flex max-w-[1168px] flex-col items-center gap-1 px-4 py-6 text-center md:px-6 lg:flex-row lg:gap-6 lg:text-left">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-base font-black tracking-[-0.035em] text-zinc-900 dark:text-zinc-100"
        >
          MEMONOGI
        </Link>
        <p className="max-w-2xl text-xs leading-5 text-zinc-600 break-keep dark:text-zinc-300">
          메모노기는 공식 사이트가 아닙니다. 경매장 정보는 NEXON Open API를
          기반으로 제공합니다.
          <br />
          게임 내 실제 정보와 차이가 있을 수 있으므로 거래 전에는 게임에서 다시
          확인해 주세요.
        </p>
        <div className="flex shrink-0 flex-wrap justify-center gap-4 lg:ml-auto">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 min-w-11 items-center justify-center text-[13px] font-medium text-zinc-700 hover:underline dark:text-zinc-200"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";

import HomeRankingCards from "@/app/(main)/home/HomeRankingCards";
import {
  auctionLinks,
  encyclopediaLinks,
} from "@/components/navigation/marketLinks";

import HomeHeroCarousel from "./HomeHeroCarousel";
import styles from "./HomeLanding.module.css";

const shortcuts = [...auctionLinks, ...encyclopediaLinks];

export default function HomeLanding() {
  return (
    <div className={`${styles.home} visual-polish`}>
      <h1 className="sr-only">메모노기 커뮤니티와 거래 정보</h1>
      <div className={styles.intro}>
        <section className={styles.hero} aria-label="메인 광고">
          <HomeHeroCarousel />
        </section>
        <nav className={styles.shortcuts} aria-label="빠른 메뉴">
          <div className={styles.meadow} />
          <h2>빠른 메뉴</h2>
          <div className={styles.links}>
            {shortcuts.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} prefetch={false}>
                <Icon aria-hidden="true" size={22} />
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
      <div role="region" aria-label="홈 콘텐츠">
        <HomeRankingCards />
      </div>
    </div>
  );
}

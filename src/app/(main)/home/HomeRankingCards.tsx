"use client";

import {
  HomePopularPosts,
  HornBugleCard,
  MonthLargestCard,
  PopularRankingCard,
} from "@/components/page/home";

export default function HomeRankingCards() {
  return (
    <div className="grid grid-cols-1 items-stretch gap-[var(--home-gap)] lg:grid-cols-2">
      <HomePopularPosts />
      <HornBugleCard />
      <MonthLargestCard />
      <PopularRankingCard />
    </div>
  );
}

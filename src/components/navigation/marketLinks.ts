import {
  ArrowRightLeft,
  BookOpen,
  ChartColumnIncreasing,
  Coins,
} from "lucide-react";

export const auctionLinks = [
  { href: "/auction-history", label: "거래 내역", icon: Coins },
  { href: "/auction-realtime", label: "실시간 거래", icon: ArrowRightLeft },
  { href: "/statistics", label: "시세 정보", icon: ChartColumnIncreasing },
];

export const encyclopediaLinks = [
  { href: "/item-info", label: "아이템 도감", icon: BookOpen },
];

export type MarketLink = (typeof auctionLinks)[number];

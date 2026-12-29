"use client";

import { ChevronRight, Megaphone } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import DataFetchError from "@/components/commons/DataFetchError";
import {
  hornMessage,
  hornServerColor,
} from "@/components/page/horn-bugle/presentation";
import { useLatestHornBugle } from "@/hooks/useLatestHornBugle";

import styles from "./HomeCards.module.css";
import RankingCardSkeleton from "./RankingCardSkeleton";

const koreanTimeFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function formatTime(dateString: string, now: number) {
  // The horn mapper adds nine hours before serializing its Instant with Z.
  const sentAt = Date.parse(dateString.replace(/Z$/, "+09:00"));
  if (!Number.isFinite(sentAt)) return "";
  const minutes = Math.floor((now - sentAt) / 60_000);
  return minutes < 1 ? "방금 전" : `${minutes}분 전`;
}

export default function HornBugleCard() {
  const { data, isLoading, error, isFetching, dataUpdatedAt, refetch } =
    useLatestHornBugle();
  const retry = () => {
    void refetch({ cancelRefetch: false });
  };
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);
  const lastChecked =
    dataUpdatedAt > 0
      ? koreanTimeFormatter.format(new Date(dataUpdatedAt))
      : null;

  return (
    <div className={`${styles.card} h-full`}>
      <div className={styles.heading}>
        <h2
          className={styles.title}
          title={lastChecked ? `마지막 조회시각 ${lastChecked}` : undefined}
        >
          <Megaphone aria-hidden="true" />
          거대한 뿔피리
        </h2>
        <Link
          href="/horn-bugle"
          aria-label="거대한 뿔피리 더보기"
          className={styles.more}
        >
          더보기 <ChevronRight size={15} aria-hidden="true" />
        </Link>
      </div>
      {data !== undefined && error && (
        <DataFetchError
          compact
          message="최신 정보를 확인하지 못했습니다. 기존 메시지를 표시합니다."
          onRetry={retry}
          isRetrying={isFetching}
          className="mb-3"
        />
      )}
      {isLoading ? (
        <RankingCardSkeleton rows={7} compact />
      ) : error && data === undefined ? (
        <DataFetchError
          compact
          message="데이터를 불러올 수 없습니다"
          onRetry={retry}
          isRetrying={isFetching}
        />
      ) : !data || data.length === 0 ? (
        <div className="py-8 text-center text-sm text-gray-600 dark:text-gray-300">
          뿔피리 내역이 없습니다
        </div>
      ) : (
        <ul>
          {data.slice(0, 7).map((item) => (
            <li key={item.id} className={styles.hornRow}>
              <span
                className={`${styles.server} ${hornServerColor(item.serverName)}`}
              >
                {item.serverName}
              </span>
              <div className={styles.hornMeta}>
                <span className="min-w-0 flex-1 truncate text-foreground font-semibold text-sm">
                  {item.characterName}
                </span>
                <time
                  className="shrink-0 tabular-nums"
                  dateTime={item.dateSend.replace(/Z$/, "+09:00")}
                >
                  {formatTime(item.dateSend, now)}
                </time>
              </div>
              <p className={styles.hornText}>{hornMessage(item)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

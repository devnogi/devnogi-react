import Link from "next/link";

import styles from "./HomeCards.module.css";
type RankingRowProps = {
  rank: number;
  name: string;
  category: string;
  value: string;
  detail: string;
  href: string;
};
export default function RankingRow({
  rank,
  name,
  category,
  value,
  detail,
  href,
}: RankingRowProps) {
  return (
    <li className={styles.row}>
      <span className={styles.rank}>{rank}</span>
      <div className="min-w-0">
        <Link href={href} prefetch={false} className={styles.name}>
          {name}
        </Link>
        <p className={styles.meta}>{category}</p>
      </div>
      <div className={styles.values}>
        <p className={styles.value}>{value}</p>
        <p className={styles.meta}>{detail}</p>
      </div>
    </li>
  );
}

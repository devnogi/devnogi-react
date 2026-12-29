import type { HornBugleItem } from "@/types/horn-bugle";

const serverColors: Record<string, string> = {
  류트: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300",
  만돌린:
    "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
  하프: "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300",
  울프: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300",
};

export function hornServerColor(server: string) {
  return (
    serverColors[server] ??
    "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
  );
}

export function hornMessage({ characterName, message }: HornBugleItem) {
  const prefix = `${characterName} : `;
  return message.startsWith(prefix) ? message.slice(prefix.length) : message;
}

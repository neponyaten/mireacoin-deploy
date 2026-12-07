import type {
  AppUser,
  AttendanceStatus,
  LeaderboardGroup,
  LeaderboardStudent,
  LedgerItem,
} from "@/lib/types/domain";

export { coinCatalog, marketCatalog, vfxCatalog } from "@/lib/market/catalog";

type InternalUser = AppUser & { password: string };

function attendance(status: AttendanceStatus): AttendanceStatus {
  return status;
}

export const usersSeed: InternalUser[] = [
  {
    id: "u-student-1",
    studentId: "MIR-230011",
    email: "ivan.ivanov@example.com",
    displayName: "Иван Иванов",
    firstName: "Иван",
    lastName: "Иванов",
    fullName: "Иван Иванов",
    bio: "Люблю оптимизировать дедлайны так же, как и портфель монет.",
    group: "ИКБО-01-23",
    role: "STUDENT",
    balance: 540,
    coins: 540,
    attendanceStatus: attendance("ACTIVE"),
    avatarUrl: "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=ivan",
    hideInventory: false,
    showInventory: true,
    showGroup: true,
    showTelegram: true,
    showVk: false,
    showMax: false,
    telegramUrl: "https://t.me/ivan_mirea",
    vkUrl: "",
    maxUrl: "",
    referralCode: "MIREA-IVAN-23",
    ownedCoinIds: ["coin-common", "coin-rare"],
    ownedVfxIds: ["vfx-blue-energy", "vfx-plasma-core"],
    activeCoinId: "coin-rare",
    activeVfxId: "vfx-blue-energy",
    activeVfxBySlot: {
      NICKNAME: "vfx-plasma-core",
      COIN: "vfx-blue-energy",
      LEADERBOARD: "vfx-blue-energy",
    },
    providerMode: "LKS",
    lastSeenAt: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    password: "123456",
  },
  {
    id: "u-leader-1",
    studentId: "MIR-230077",
    email: "maria.petrova@example.com",
    displayName: "Мария Петрова",
    firstName: "Мария",
    lastName: "Петрова",
    fullName: "Мария Петрова",
    bio: "Собираю сильную команду и держу топ по балансу группы.",
    group: "ИКБО-01-23",
    role: "LEADER",
    balance: 1260,
    coins: 1260,
    attendanceStatus: attendance("ACTIVE"),
    avatarUrl: "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=maria",
    hideInventory: false,
    showInventory: true,
    showGroup: true,
    showTelegram: true,
    showVk: true,
    showMax: true,
    telegramUrl: "https://t.me/maria_mirea",
    vkUrl: "https://vk.com/maria.mirea",
    maxUrl: "https://max.ru/maria",
    referralCode: "MIREA-LEADER-77",
    ownedCoinIds: ["coin-common", "coin-rare", "coin-epic"],
    ownedVfxIds: ["vfx-blue-energy", "vfx-electric-arc", "vfx-galaxy-core"],
    activeCoinId: "coin-epic",
    activeVfxId: "vfx-electric-arc",
    activeVfxBySlot: {
      NICKNAME: "vfx-galaxy-core",
      COIN: "vfx-electric-arc",
      LEADERBOARD: "vfx-blue-energy",
    },
    providerMode: "ATTENDANCE",
    lastSeenAt: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
    password: "123456",
  },
  {
    id: "u-student-2",
    studentId: "MIR-230054",
    email: "alex.smirnov@example.com",
    displayName: "Алексей Смирнов",
    firstName: "Алексей",
    lastName: "Смирнов",
    fullName: "Алексей Смирнов",
    bio: "Коллекционер редких эффектов и фанат автоматизации.",
    group: "ИКБО-02-23",
    role: "STUDENT",
    balance: 870,
    coins: 870,
    attendanceStatus: attendance("LATE"),
    avatarUrl: "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=alex",
    hideInventory: true,
    showInventory: false,
    showGroup: false,
    showTelegram: false,
    showVk: false,
    showMax: false,
    telegramUrl: "https://t.me/alex_mirea",
    vkUrl: "https://vk.com/alex.mirea",
    maxUrl: "",
    referralCode: "MIREA-ALEX-54",
    ownedCoinIds: ["coin-common", "coin-legendary"],
    ownedVfxIds: ["vfx-blue-energy", "vfx-nebula-particles", "vfx-gold-fire"],
    activeCoinId: "coin-legendary",
    activeVfxId: "vfx-nebula-particles",
    activeVfxBySlot: {
      NICKNAME: "vfx-gold-fire",
      COIN: "vfx-nebula-particles",
      LEADERBOARD: "vfx-blue-energy",
    },
    providerMode: "LKS",
    lastSeenAt: new Date(Date.now() - 1000 * 60 * 16).toISOString(),
    password: "123456",
  },
];

export const ledgerSeed: Record<string, LedgerItem[]> = {
  "u-student-1": [
    {
      id: "led-1",
      type: "ATTENDANCE",
      title: "Посещение пары по матанализу",
      amount: 40,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    },
    {
      id: "led-2",
      type: "PURCHASE",
      title: "Покупка VFX Orbit Rings",
      amount: -130,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    },
  ],
  "u-leader-1": [
    {
      id: "led-3",
      type: "BONUS",
      title: "Бонус за модерацию группы",
      amount: 120,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    },
  ],
};

export function publicUser(user: InternalUser): AppUser {
  const { password: _password, ...publicData } = user;
  return publicData;
}

export function defaultLeaderboard(users: AppUser[]): {
  students: LeaderboardStudent[];
  groups: LeaderboardGroup[];
} {
  const students = [...users]
    .sort((a, b) => b.balance - a.balance)
    .map((user, index) => ({
      rank: index + 1,
      id: user.id,
      fullName: user.fullName,
      displayName: user.displayName,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl,
      group: user.group,
      balance: user.balance,
      activeCoinId: user.activeCoinId,
      nicknameVfxId: user.activeVfxBySlot.NICKNAME,
      leaderboardVfxId: user.activeVfxBySlot.LEADERBOARD,
    }));

  const groupMap = users.reduce<Record<string, number>>((acc, user) => {
    acc[user.group] = (acc[user.group] ?? 0) + user.balance;
    return acc;
  }, {});

  const groups = Object.entries(groupMap)
    .sort((a, b) => b[1] - a[1])
    .map(([group, totalBalance], index) => ({
      rank: index + 1,
      group,
      totalBalance,
    }));

  return { students, groups };
}

export type MockInternalUser = InternalUser;

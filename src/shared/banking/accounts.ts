type Account = {
  id: string;
  balance: number;
  currency: string;
};
const accounts: Account[] = [
  { id: "ACC-001", balance: 1500, currency: "BRL" },
  { id: "ACC-002", balance: 3200, currency: "BRL" },
  { id: "ACC-003", balance: 850, currency: "USD" },
];

const filterUserAccounts = (accounts: Account[], userId: string) => {
  const userAccounts = usersAccounts.flatMap((ua) =>
    ua.id === userId ? ua.authorizedAccounts : [],
  );
  return accounts.filter((account) => userAccounts.includes(account.id));
};

const usersAccounts = [
  {
    id: "USER-001",
    authorizedAccounts: ["ACC-001", "ACC-002"],
  },
  {
    id: "USER-002",
    authorizedAccounts: ["ACC-003"],
  },
  {
    id: "USER-003",
    authorizedAccounts: [],
  },
];

export const getBalance = ({
  accountId,
  userId,
}: {
  accountId: string;
  userId: string;
}): Account => {
  const selectedAccount = filterUserAccounts(accounts, userId).find(
    (account) => account.id === accountId,
  );
  if (!selectedAccount) {
    throw new Error("Account not found or unavailable to the current user.");
  }
  return selectedAccount;
};

export const listAccounts = (userId: string): Omit<Account, "balance">[] => {
  return filterUserAccounts(accounts, userId).map(
    ({ balance, ...account }) => account,
  );
};

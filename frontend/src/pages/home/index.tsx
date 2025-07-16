import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatCentsToMAD } from "@/lib/money";
import { Menu, Plus, Send, Wallet } from "lucide-react";
import { Link } from "react-router-dom";

const Home = () => {
  const user = {
    id: "10",
    name: "Mouad Khanouch",
    email: "mouadmouadkhanouch@gmail.com",
    imgUrl:
      "https://avatars.githubusercontent.com/u/125469605?s=400&u=24d2c42468509cddcf8efc1c5cf172eb3826e6dc&v=4",
    wallet: {
      balance: 8750000,
    },
    beneficiaries: [
      {
        id: "20",
        name: "Marcia Wallace",
        imgUrl: "https://avatars.githubusercontent.com/u/125904818?v=4",
      },
      {
        id: "21",
        name: "Thomas Whitaker",
        imgUrl: "https://avatars.githubusercontent.com/u/79245174?v=4",
      },
      {
        id: "22",
        name: "William Harris",
        imgUrl: "https://avatars.githubusercontent.com/u/114681364?v=4",
      },
      {
        id: "23",
        name: "Alex Martin",
        imgUrl: "https://avatars.githubusercontent.com/u/64100550?v=4",
      },
    ],
  };

  const operations = [
    {
      label: "Send",
      link: "/send",
      icon: Send,
    },
    {
      label: "Add",
      link: "/add-beneficiary",
      icon: Plus,
    },
    {
      label: "Top up",
      link: "/top-up",
      icon: Wallet,
    },
    {
      label: "Other",
      link: "#",
      icon: Menu,
    },
  ];

  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  const fiveHoursAgo = new Date(Date.now() - 5 * 60 * 60 * 1000);
  const onDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const latestTransactions = [
    {
      id: "20",
      amount: 50000,
      direction: "credit", // credit debit
      type: "top_up", // top_up send receive refund
      createdAt: twoHoursAgo,
      transferId: null,
    },
    {
      id: "21",
      amount: 100000,
      direction: "debit", // credit debit
      type: "send", // top_up send receive refund
      createdAt: fiveHoursAgo,
      transferId: "30",
      transfer: {
        sender: {
          name: "Mouad khanouch",
          imgUrl:
            "https://avatars.githubusercontent.com/u/125469605?s=400&u=24d2c42468509cddcf8efc1c5cf172eb3826e6dc&v=4",
        },
        receiver: {
          name: "Marcia Wallace",
          imgUrl: "https://avatars.githubusercontent.com/u/125904818?v=4",
        },
      },
    },
    {
      id: "22",
      amount: 600000,
      direction: "credit", // credit debit
      type: "receive", // top_up send receive refund
      createdAt: onDayAgo,
      transferId: "31",
      transfer: {
        sender: {
          name: "Thomas Whitaker",
          imgUrl: "https://avatars.githubusercontent.com/u/79245174?v=4",
        },
        receiver: {
          name: "Mouad khanouch",
          imgUrl:
            "https://avatars.githubusercontent.com/u/125469605?s=400&u=24d2c42468509cddcf8efc1c5cf172eb3826e6dc&v=4",
        },
      },
    },
  ];

  return (
    <div className="flex max-w-3xl flex-col gap-2 mx-auto w-full md:max-w-5xl px-6 py-8">
      {/* Avatar & Name */}
      <div className="flex items-center gap-3">
        <Avatar className="size-12 rounded-full">
          <AvatarImage src={user?.imgUrl} />

          <AvatarFallback className="rounded-full border border-gray-500">
            {user?.name?.split(" ")?.[0]?.charAt(0)}
            {user?.name?.split(" ")?.[1]?.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <div className="h-full">
          <p className="text-muted-foreground text-sm mb-1">Welcome back,</p>
          <p className="text-xl font-bold">{user?.name}!</p>
        </div>
      </div>
      {/* Balance & operations */}
      <section className="flex mt-4 flex-col gap-2 items-center px-8 py-10 bg-gray-100/50 dark:bg-zinc-900/20 rounded-3xl drop-shadow-sm">
        <p className="text-muted-foreground/80">My balance</p>
        <p className="text-3xl  font-bold">
          {formatCentsToMAD(user?.wallet?.balance)}
        </p>

        <div className="flex mt-8 justify-center items-center gap-7">
          {operations.map((operation) => {
            const Icon = operation.icon;
            return (
              <div className="flex items-center flex-col" key={operation.link}>
                <Link
                  to={operation.link}
                  className="size-14 flex justify-center items-center rounded-full bg-primary"
                >
                  <Icon stroke="#fff" />
                </Link>
                <p className="mt-2 text-sm font-medium">{operation.label}</p>
              </div>
            );
          })}
        </div>
      </section>
      {/* Quick Send */}
      <section className="mt-6">
        <h4 className="text-lg font-bold">Quick Send</h4>
        <div className="mt-5 flex items-center sm:gap-2 overflow-auto no-scrollbar">
          {user?.beneficiaries?.length > 0 ? (
            user.beneficiaries.map((beneficiary) => (
              <div
                key={beneficiary?.id}
                className="flex items-center flex-col gap-2 w-20 overflow-hidden shrink-0"
              >
                <Avatar className="size-12 sm:size-16 rounded-full">
                  <AvatarImage src={beneficiary?.imgUrl} />

                  <AvatarFallback className="rounded-full border border-gray-500">
                    {beneficiary?.name?.split(" ")?.[0]?.charAt(0)}
                    {beneficiary?.name?.split(" ")?.[1]?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <p className="truncate max-w-full text-xs sm:text-sm">
                  {beneficiary?.name}
                </p>
              </div>
            ))
          ) : (
            <div className="text-center text-muted-foreground py-6 w-full">
              <p className="text-sm">No beneficiaries added yet.</p>
              <p className="text-xs mt-2">
                Add a beneficiary to send money quickly.
              </p>
            </div>
          )}
        </div>
      </section>
      {/* Latest Transactions */}
      <section className="mt-6">
        <h4 className="text-lg font-bold">Latest Transactions</h4>
        <div className="mt-5 flex flex-col gap-5 drop-shadow-sm">
          {latestTransactions.length > 0 ? (
            latestTransactions.map((tx) => {
              const [txUserAvatar, txUserName] =
                tx.type === "top_up"
                  ? [user?.imgUrl, user?.name]
                  : tx.direction === "debit"
                  ? [tx.transfer?.receiver?.imgUrl, tx.transfer?.receiver?.name]
                  : [tx.transfer?.sender?.imgUrl, tx.transfer?.sender?.name];
              return (
                <div
                  key={tx.id}
                  className="flex flex-col-reverse sm:flex-row justify-between gap-1 sm:gap-0 sm:items-center p-4 border rounded-3xl"
                >
                  <div className="flex gap-2 sm:gap-4 items-center">
                    <Avatar className="sm:size-16 rounded-full">
                      <AvatarImage src={txUserAvatar} />

                      <AvatarFallback className="rounded-full border border-gray-500">
                        {txUserName?.split(" ")?.[0]?.charAt(0)}
                        {txUserName?.split(" ")?.[1]?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="sm:space-y-2">
                      <p className="truncate max-sm:text-sm">
                        {tx.type === "top_up"
                          ? "Wallet Top-up"
                          : `Transfer ${
                              tx.direction === "credit" ? "From" : "To"
                            } ${txUserName}`}
                      </p>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {tx.createdAt?.toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`sm:text-lg shrink-0 ${
                      tx.direction === "credit"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-500"
                    }`}
                  >{`${
                    tx.direction === "credit" ? "+" : "-"
                  } ${formatCentsToMAD(tx.amount)}`}</p>
                </div>
              );
            })
          ) : (
            <div className="text-center text-muted-foreground py-6">
              <p className="text-sm">No recent transactions yet.</p>
              <p className="text-xs mt-2">
                Your latest activity will appear here.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;

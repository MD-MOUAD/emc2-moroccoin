import { useState } from "react";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserWallet, sendMoney } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { Loader } from "lucide-react";
import { formatCentsToMAD } from "@/lib/money";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const SendMoneySchema = z.object({
  amount: z
    .number({
      required_error: "Amount is required",
      invalid_type_error: "Amount must be a number",
    })
    .min(10, "Minimum is 10 MAD")
    .refine((val) => Number.isInteger(val * 100), {
      message: "Max two decimal places allowed",
    }),
  receiverId: z.string().min(1, "Please select a beneficiary"),
});

const SendMoneyPage = () => {
  const [amount, setAmount] = useState<number | "">("");
  const [receiverId, setReceiverId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: walletData, isLoading } = useQuery({
    queryKey: ["wallet"],
    queryFn: getUserWallet,
  });

  const { mutate: sendMoneyMutation, isPending } = useMutation({
    mutationFn: sendMoney,
    onSuccess: () => {
      toast({ title: "Money sent successfully" });
      setAmount("");
      setReceiverId("");
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
    onError: () => {
      toast({
        title: "Failed to send money",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const validate = () => {
    try {
      SendMoneySchema.parse({ amount, receiverId });
      setError(null);
      return true;
    } catch (e) {
      if (e instanceof z.ZodError) {
        setError(e.errors[0]?.message || "Validation error");
      }
      return false;
    }
  };

  const handleConfirm = () => {
    if (!validate()) {
      return;
    }

    sendMoneyMutation({
      receiverId,
      amount: amount as number,
    });
  };

  if (isLoading || !walletData?.data?.wallet) {
    return (
      <div className="w-full flex justify-center py-20">
        <Loader className="animate-spin" />
      </div>
    );
  }

  const wallet = walletData.data.wallet;
  const beneficiaries = wallet.beneficiaries || [];

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Send Money</h1>

      <div className="flex items-center justify-between bg-muted rounded-xl px-6 py-4 mb-6 shadow-sm">
        <p className="text-muted-foreground text-sm">Current Balance</p>
        <span className="text-2xl font-bold text-emerald-500">
          {formatCentsToMAD(wallet.balance)}
        </span>
      </div>

      <form onSubmit={handleConfirm}>
        <Label htmlFor="amount" className="mb-2 block text-sm">
          Amount in MAD
        </Label>
        <Input
          type="number"
          step={0.01}
          min={10}
          id="amount"
          value={amount === "" ? "" : amount}
          onChange={(e) => {
            const val = e.target.value;
            if (val === "") {
              setAmount("");
            } else {
              setAmount(Number(val));
            }
            setError(null);
          }}
          className="rounded-md border px-10 text-xl h-16"
          placeholder="Enter amount"
          required
        />
        {error && <p className="text-red-500 mt-1">{error}</p>}

        <Label htmlFor="beneficiary" className="mt-5 mb-2 block text-sm">
          Select Beneficiary
        </Label>
        {beneficiaries.length === 0 ? (
          <div className="mb-4 text-yellow-700 bg-yellow-100 p-3 rounded-md">
            You have no beneficiaries.{" "}
            <Link to="/add-beneficiary" className="underline">
              Add one
            </Link>{" "}
            to send money.
          </div>
        ) : (
          <select
            id="beneficiary"
            value={receiverId}
            onChange={(e) => setReceiverId(e.target.value)}
            className="w-full border rounded-md px-4 py-3 mb-2"
            required
          >
            <option value="">-- Select --</option>
            {beneficiaries.map((b) => (
              <option key={b.id} value={b.id}>
                <div className="border rounded-xl p-4 w-full mt-4 flex items-center gap-4 shadow-sm bg-white dark:bg-zinc-900">
                  <Avatar className="size-12">
                    <AvatarImage src={b.imgUrl as string} />
                    <AvatarFallback>
                      {b.name?.split(" ")?.[0]?.charAt(0)}
                      {b.name?.split(" ")?.[1]?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">{b.name}</p>
                    <p className="text-sm text-muted-foreground">{b.email}</p>
                  </div>
                </div>
              </option>
            ))}
          </select>
        )}

        {error && <p className="text-red-500 mb-2">{error}</p>}

        <div className="flex justify-between mt-4 gap-2">
          <Button
            type="submit"
            disabled={isPending || beneficiaries.length === 0}
          >
            {isPending ? <Loader className="animate-spin" /> : "Confirm & Send"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default SendMoneyPage;

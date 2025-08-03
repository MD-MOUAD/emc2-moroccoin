import React, { useState } from "react";
import { z } from "zod";
import { getUserWallet, walletTopup } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { formatCentsToMAD } from "@/lib/money";

const TopUpSchema = z.object({
  amount: z
    .number({
      required_error: "Amount is required",
      invalid_type_error: "Amount must be a number",
    })
    .min(10, "Amount must be at least 10")
    .max(1_000_000, "Amount is too large")
    .refine((val) => Number.isInteger(val * 100), {
      message: "Amount must have at most two decimal places",
    }),
});

const PaymentSchema = z.object({
  cardNumber: z
    .string()
    .min(16, "Card number must be 16 digits")
    .max(16, "Card number must be 16 digits"),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/, "Expiry must be MM/YY"),
  cvv: z.string().min(3, "CVV must be 3 digits").max(3, "CVV must be 3 digits"),
});

const WalletTopupPage = () => {
  const [amount, setAmount] = useState<number | "">(10);
  const [amountError, setAmountError] = useState<string | null>(null);

  // Payment form state
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Step control: 1=amount, 2=payment form, 3=confirmation
  const [step, setStep] = useState(1);

  const { data: walletData, isLoading } = useQuery({
    queryKey: ["wallet"],
    queryFn: getUserWallet,
  });

  const { mutate, isPending } = useMutation({
    mutationFn: walletTopup,
  });

  // Validate amount
  const validateAmount = (value: number | "") => {
    try {
      TopUpSchema.parse({ amount: value === "" ? NaN : value });
      setAmountError(null);
      return true;
    } catch (e) {
      if (e instanceof z.ZodError) {
        setAmountError(e.errors[0]?.message ?? "Invalid amount");
      }
      return false;
    }
  };

  // Validate payment form
  const validatePayment = () => {
    try {
      PaymentSchema.parse({ cardNumber, expiry, cvv });
      setPaymentError(null);
      return true;
    } catch (e) {
      if (e instanceof z.ZodError) {
        setPaymentError(e.errors[0]?.message ?? "Invalid payment info");
      }
      return false;
    }
  };

  // Amount input handlers
  const onAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "") {
      setAmount("");
      setAmountError("Amount is required");
    } else {
      const num = Number(val);
      setAmount(num);
      validateAmount(num);
    }
  };

  const isPaymentFormValid = () => {
    try {
      PaymentSchema.parse({ cardNumber, expiry, cvv });
      return true;
    } catch {
      return false;
    }
  };

  // Payment input handlers
  const onCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 16);
    setCardNumber(val);
    // Validate live
    try {
      PaymentSchema.parse({ cardNumber: val, expiry, cvv });
      setPaymentError(null);
    } catch (e) {
      if (e instanceof z.ZodError) {
        setPaymentError(e.errors[0]?.message ?? "Invalid payment info");
      }
    }
  };

  const onExpiryMMChange = (mm: string) => {
    const clean = mm.replace(/\D/g, "").slice(0, 2);
    setExpiry((prev) => `${clean}/${prev.split("/")[1] || ""}`);
    validatePayment();
  };

  const onExpiryYYChange = (yy: string) => {
    const clean = yy.replace(/\D/g, "").slice(0, 2);
    setExpiry((prev) => `${prev.split("/")[0] || ""}/${clean}`);
    validatePayment();
  };

  const onCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 3);
    setCvv(val);
    try {
      PaymentSchema.parse({ cardNumber, expiry, cvv: val });
      setPaymentError(null);
    } catch (e) {
      if (e instanceof z.ZodError) {
        setPaymentError(e.errors[0]?.message ?? "Invalid payment info");
      }
    }
  };
  // Handle amount submit -> next step if valid
  const onAmountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAmount(amount)) return;
    setStep(2);
  };

  // Handle payment submit -> next step if valid
  const onPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePayment()) return;
    setStep(3);
  };
  const queryClient = useQueryClient();

  // Confirm payment and call mutate
  const onConfirm = () => {
    if (amount === "" || !validateAmount(amount)) {
      setStep(1);
      return;
    }
    mutate(
      { amount: amount as number },
      {
        onSuccess: () => {
          toast({
            title: "Top-up successful!",
            description: `Your wallet has been credited with ${amount} MAD.`,
          });
          setStep(1);
          setAmount(10);
          setCardNumber("");
          setExpiry("");
          setCvv("");

          queryClient.invalidateQueries({ queryKey: ["wallet"] });
        },
        onError: () => {
          toast({
            title: "Top-up failed",
            description: "Something went wrong. Please try again later.",
            variant: "destructive",
          });
        },
      }
    );
  };

  if (isLoading || !walletData || !walletData) {
    return (
      <div className="w-full flex justify-center py-20">
        <Loader className="animate-spin" />
      </div>
    );
  }

  const { wallet } = walletData.data;

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center dark:text-white">
        Wallet Top-Up
      </h1>
      <p className="text-center text-muted-foreground mb-8 max-w-md mx-auto">
        Add funds to your wallet securely using your card. The minimum top-up
        amount is 10 MAD.
      </p>

      <div className="flex items-center justify-between bg-muted rounded-xl px-6 py-4 mb-6 shadow-sm">
        <p className="text-muted-foreground text-sm">Current Balance</p>
        <span className="text-2xl font-bold text-emerald-500">
          {formatCentsToMAD(wallet.balance)}
        </span>
      </div>
      {step === 1 && (
        <form onSubmit={onAmountSubmit}>
          <label
            htmlFor="amount"
            className="dark:text-[#f1f7feb5] text-sm mb-2 block"
          >
            Amount in MAD
          </label>
          <Input
            id="amount"
            type="number"
            min={10}
            step={0.01}
            value={amount === "" ? "" : amount}
            onChange={onAmountChange}
            placeholder="Enter amount in MAD"
            className="rounded-md border px-10 text-xl h-16"
            required
            disabled={isPending}
          />
          {amountError && <p className="text-red-500 mt-1">{amountError}</p>}

          <Button
            className="w-full text-[15px] h-[40px] text-white font-semibold mt-4"
            disabled={!!amountError || amount === ""}
            type="submit"
          >
            Next
          </Button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={onPaymentSubmit}>
          <h2 className="text-2xl mb-4">
            Enter Payment Details to Top Up{" "}
            <span className="text-primary">{amount} MAD</span>
          </h2>

          <div className="relative mb-2">
            <Input
              placeholder="Card Number"
              value={cardNumber}
              onChange={onCardNumberChange}
              maxLength={16}
              className="rounded-md border px-4 py-3 pr-20 text-lg"
              disabled={isPending}
              required
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
              <img src="/visa.svg" alt="Visa" className="w-10" />
              <img src="/mastercard.svg" alt="MasterCard" className="w-10" />
            </div>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <Input
              placeholder="MM"
              value={expiry.split("/")[0] || ""}
              onChange={(e) => onExpiryMMChange(e.target.value)}
              className="w-20 rounded-md border px-4 py-3 text-lg text-center"
              disabled={isPending}
              required
            />
            <span className="text-lg font-medium">/</span>
            <Input
              placeholder="YY"
              value={expiry.split("/")[1] || ""}
              onChange={(e) => onExpiryYYChange(e.target.value)}
              className="w-20 rounded-md border px-4 py-3 text-lg text-center"
              disabled={isPending}
              required
            />
          </div>
          <Input
            placeholder="CVV"
            value={cvv}
            onChange={onCvvChange}
            maxLength={3}
            className="w-28 rounded-md border px-4 py-3 mb-2 text-lg"
            disabled={isPending}
            required
          />
          {paymentError && <p className="text-red-500 mb-2">{paymentError}</p>}

          <div className="flex justify-between gap-2">
            <Button
              variant="outline"
              onClick={() => setStep(1)}
              disabled={isPending}
              type="button"
            >
              Back
            </Button>
            <Button
              type="submit"
              disabled={!isPaymentFormValid()}
              className="text-white font-semibold"
            >
              Next
            </Button>
          </div>
        </form>
      )}

      {step === 3 && (
        <div className="p-6 border rounded-md bg-gray-50 dark:bg-gray-900">
          <h3 className="text-lg font-semibold mb-4">Confirm Your Top-up</h3>
          <p className="mb-6">
            Amount: <strong>{amount} MAD</strong>
          </p>
          <div className="flex justify-between gap-2">
            <Button
              variant="outline"
              onClick={() => setStep(2)}
              disabled={isPending}
              type="button"
            >
              Back
            </Button>
            <Button onClick={onConfirm} disabled={isPending}>
              {isPending ? <Loader className="animate-spin" /> : "Confirm"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletTopupPage;

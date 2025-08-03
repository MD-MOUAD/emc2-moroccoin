import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addBeneficiary } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import { UserX2Icon } from "lucide-react";
import { useFindUserByEmail } from "@/hooks/use-find-user-by-email";

const AddBeneficiaryPage = () => {
  const [email, setEmail] = useState("");
  const [searchEmail, setSearchEmail] = useState("");

  const queryClient = useQueryClient();

  const { data: user, isLoading } = useFindUserByEmail(searchEmail);

  const { mutate, isPending } = useMutation({
    mutationFn: addBeneficiary,
    onSuccess: () => {
      toast({ title: "Beneficiary added successfully." });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      setEmail("");
      setSearchEmail("");
    },
    onError: () => {
      toast({
        title: "Failed to add beneficiary",
        variant: "destructive",
      });
    },
  });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSearchEmail(email);
  };

  return (
    <div className="max-w-md mx-auto py-10 px-4">
      <h2 className="text-2xl font-bold mb-6 text-center">Add Beneficiary</h2>

      <form onSubmit={handleSearch} className="space-y-4">
        <Input
          type="email"
          placeholder="Enter beneficiary email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Button type="submit" disabled={!email || isLoading}>
          {isLoading ? "Searching..." : "Search"}
        </Button>
      </form>

      <div className="mt-8 min-h-40 flex items-center justify-center">
        {!searchEmail && (
          <div className="text-center text-muted-foreground">
            <p className="text-sm">
              Search for a user by email to add them as a beneficiary.
            </p>
          </div>
        )}

        {searchEmail && !user && !isLoading && (
          <div className="flex flex-col items-center gap-2 text-muted-foreground text-center">
            <UserX2Icon className="w-10 h-10" />
            <p className="font-medium text-sm">No user found</p>
            <p className="text-xs">
              Double-check the email address and try again.
            </p>
          </div>
        )}

        {user && (
          <div className="border rounded-xl p-4 w-full mt-4 flex items-center gap-4 shadow-sm bg-white dark:bg-zinc-900">
            <Avatar className="size-12">
              <AvatarImage src={user.imgUrl} />
              <AvatarFallback>
                {user.name?.split(" ")?.[0]?.charAt(0)}
                {user.name?.split(" ")?.[1]?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <Button
              onClick={() => mutate({ beneficiaryEmail: email })}
              disabled={isPending}
              className="text-sm"
            >
              {isPending ? "Adding..." : "Add"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddBeneficiaryPage;

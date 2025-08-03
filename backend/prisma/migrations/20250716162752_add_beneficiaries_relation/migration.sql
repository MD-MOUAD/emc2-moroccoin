-- CreateTable
CREATE TABLE "_WalletBeneficiaries" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_WalletBeneficiaries_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_WalletBeneficiaries_B_index" ON "_WalletBeneficiaries"("B");

-- AddForeignKey
ALTER TABLE "_WalletBeneficiaries" ADD CONSTRAINT "_WalletBeneficiaries_A_fkey" FOREIGN KEY ("A") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WalletBeneficiaries" ADD CONSTRAINT "_WalletBeneficiaries_B_fkey" FOREIGN KEY ("B") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

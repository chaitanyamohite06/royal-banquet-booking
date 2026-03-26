/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `Branch` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Branch_email_key" ON "Branch"("email");

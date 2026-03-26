/*
  Warnings:

  - A unique constraint covering the columns `[type]` on the table `Event` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Event_type_key" ON "Event"("type");

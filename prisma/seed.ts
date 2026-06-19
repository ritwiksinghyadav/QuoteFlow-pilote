import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Clean old data
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE "User" CASCADE;`);

  // 2. Create User
  const passwordHash = await bcrypt.hash("password123", 10);
  const user = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@company.com",
      password: passwordHash,
    },
  });

  console.log("Created admin user:", user.email);

  // 3. Create Business
  const business = await prisma.business.create({
    data: {
      name: "Acme Software Solutions",
      userId: user.id,
      email: "billing@acmesoftware.com",
      phone: "+91 98765 43210",
      address: "101, Infinite Loop, Tech Park",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      postalCode: "560001",
      taxId: "29AAAAA1111A1Z1",
      website: "https://acmesoftware.com",
      currency: "INR",
      invoicePrefix: "INV",
      quotationPrefix: "EST",
    },
  });

  console.log("Created business profile:", business.name);

  // 4. Create Client
  const client = await prisma.client.create({
    data: {
      name: "Global Tech Enterprises",
      businessId: business.id,
      email: "accounts@globaltech.com",
      phone: "+91 99887 76655",
      address: "Sector 5, Salt Lake City",
      city: "Kolkata",
      state: "West Bengal",
      country: "India",
      postalCode: "700091",
      taxId: "19BBBBB2222B2Z2",
    },
  });

  console.log("Created client profile:", client.name);

  // 5. Create Quotation (Estimate)
  const quotation = await prisma.document.create({
    data: {
      businessId: business.id,
      clientId: client.id,
      type: "QUOTATION",
      status: "DRAFT",
      number: "EST-2026-0001",
      title: "Cloud Infrastructure Setup",
      issueDate: new Date(),
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      currency: "INR",
      discountType: "PERCENTAGE",
      discountValue: 10, // 10%
      discountAmount: 15000,
      shipping: 2000,
      subtotal: 150000,
      taxAmount: 24300, // 18% of (150000 - 15000)
      total: 161300, // (135000 + 24300 + 2000)
      notes: "Please review the pricing estimate for deployment.",
      terms: "1. Quotation valid for 15 days.\n2. 50% advance payment required upon acceptance.",
      items: {
        create: [
          {
            position: 0,
            name: "DevOps Engineer Support",
            description: "Kubernetes configuration and CI/CD pipelines.",
            quantity: 50,
            unit: "hrs",
            unitPrice: 2000,
            total: 100000,
          },
          {
            position: 1,
            name: "Cloud Server Subscription",
            description: "Premium AWS nodes and backup instances.",
            quantity: 1,
            unit: "pcs",
            unitPrice: 50000,
            total: 50000,
          },
        ],
      },
      taxes: {
        create: [
          {
            name: "CGST",
            rate: 9,
            amount: 12150,
          },
          {
            name: "SGST",
            rate: 9,
            amount: 12150,
          },
        ],
      },
    },
  });

  console.log("Created quotation estimate:", quotation.number);

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

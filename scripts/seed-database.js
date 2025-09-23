const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // Create a demo user
  const user = await prisma.user.create({
    data: {
      id: 'demo-user-123',
      email: 'demo@hiresense.com',
      name: 'Demo User'
    }
  });

  console.log('✅ Created demo user:', user);

  // Initialize user progress
  await prisma.userProgress.create({
    data: {
      userId: user.id,
      totalSessions: 0,
      averageScore: 0,
      behavioralAvg: 0,
      technicalAvg: 0,
      situationalAvg: 0,
      generalAvg: 0,
      improvementAreas: JSON.stringify([]),
      strengths: JSON.stringify([])
    }
  });

  console.log('✅ Initialized user progress');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

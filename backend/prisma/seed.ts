import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PASSWORD = 'Password123!';

async function main() {
  await prisma.attempt.deleteMany();
  await prisma.controlString.deleteMany();
  await prisma.challenge.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(PASSWORD, 12);

  const [alice, bob] = await Promise.all([
    prisma.user.create({
      data: {
        username: 'alice',
        email: 'alice@example.com',
        passwordHash,
        avatarUrl: 'https://api.dicebear.com/9.x/shapes/svg?seed=alice'
      }
    }),
    prisma.user.create({
      data: {
        username: 'bob',
        email: 'bob@example.com',
        passwordHash,
        avatarUrl: 'https://api.dicebear.com/9.x/shapes/svg?seed=bob'
      }
    })
  ]);

  await prisma.challenge.create({
    data: {
      authorId: alice.id,
      title: 'Italian mobile number',
      description: 'Find a regex that accepts a simple Italian mobile phone number format.',
      secretPattern: '^3\\d{9}$',
      flags: '',
      positiveExample: '3331234567',
      negativeExample: '0811234567',
      controlStrings: {
        create: [
          { value: '3479876543', expectedMatch: true },
          { value: '3201112233', expectedMatch: true },
          { value: '3990000000', expectedMatch: true },
          { value: '1234567890', expectedMatch: false },
          { value: '333123456', expectedMatch: false },
          { value: '33312345678', expectedMatch: false }
        ]
      }
    }
  });

  await prisma.challenge.create({
    data: {
      authorId: bob.id,
      title: 'Lowercase slug',
      description: 'Accept lowercase URL slugs with optional hyphen-separated words.',
      secretPattern: '^[a-z]+(?:-[a-z]+)*$',
      flags: '',
      positiveExample: 'regex-riddle',
      negativeExample: 'Regex_Riddle',
      controlStrings: {
        create: [
          { value: 'webtech', expectedMatch: true },
          { value: 'full-stack-project', expectedMatch: true },
          { value: 'a-b-c', expectedMatch: true },
          { value: '-bad', expectedMatch: false },
          { value: 'bad-', expectedMatch: false },
          { value: 'two--hyphens', expectedMatch: false },
          { value: 'with123', expectedMatch: false }
        ]
      }
    }
  });

  console.log('Seed completed. Demo users:');
  console.log(`- alice@example.com / ${PASSWORD}`);
  console.log(`- bob@example.com / ${PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
